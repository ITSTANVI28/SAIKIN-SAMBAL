import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App.js';

describe('Sainik Sambal End-to-End User Journeys', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('guides a user from asking a welfare question to viewing official sources', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline unit test'));

    render(<App />);

    const input = screen.getByLabelText(/Your welfare question/i);
    await user.type(input, 'How to apply for PMSS scholarship?');
    await user.click(screen.getByRole('button', { name: /Get Guidance/i }));

    expect(await screen.findByText(/Answer Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified Official Sources/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Kendriya Sainik Board \(KSB\) — PMSS Portal/i }),
    ).toHaveAttribute('href', 'https://ksb.gov.in/pmss.htm');
  });

  it('blocks OPSEC queries on the client before submitting to backend', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');

    render(<App />);
    const input = screen.getByLabelText(/Your welfare question/i);
    await user.type(input, 'Where is my regiment battalion deployed?');
    await user.click(screen.getByRole('button', { name: /Get Guidance/i }));

    expect(await screen.findByText(/Safety Guardrail Triggered/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('supports multilingual switching to Hindi', async () => {
    const user = userEvent.setup();
    render(<App />);

    const langSelect = screen.getByLabelText(/Language/i);
    await user.selectOptions(langSelect, 'hi');

    expect(screen.getByRole('heading', { level: 1, name: 'सैनिक संबल' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /कल्याण योजनाएँ/i })).toBeInTheDocument();
  });

  it('filters schemes, opens detail modal, runs eligibility check, and tracks document checklist progress', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: /Welfare Schemes/i }));
    const searchBox = await screen.findByLabelText(/Search schemes by keyword/i);
    await user.type(searchBox, 'ECHS');

    expect(
      screen.getByRole('heading', { name: /Ex-Servicemen Contributory Health Scheme/i }),
    ).toBeInTheDocument();
    const detailButtons = screen.getAllByRole('button', { name: /View Eligibility & Steps/i });
    await user.click(detailButtons[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Eligibility Check/i }));
    await user.click(await screen.findByRole('button', { name: /Find Eligible Schemes/i }));
    expect(
      await screen.findByRole('heading', { name: /Recommended Schemes for Your Profile/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Document Guides/i }));
    const checkboxes = await screen.findAllByRole('checkbox');
    await user.click(checkboxes[0]);
    expect(checkboxes[0]).toBeChecked();
  });
});
