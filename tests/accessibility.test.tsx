import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { App } from '../src/App.js';

describe('WCAG 2.1 AA Accessibility Compliance', () => {
  it('passes axe accessibility audit on the initial AI Assistant view', async () => {
    const { container } = render(<App />);
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });

  it('passes axe accessibility audit across Welfare Schemes, Eligibility, and Document Guides', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await user.click(screen.getByRole('tab', { name: /Welfare Schemes/i }));
    await screen.findByRole('heading', { name: /Centralized Welfare Scheme Directory/i });
    expect((await axe(container)).violations).toHaveLength(0);

    await user.click(screen.getByRole('tab', { name: /Eligibility Check/i }));
    await screen.findByRole('heading', { name: /Non-PII Eligibility/i });
    expect((await axe(container)).violations).toHaveLength(0);

    await user.click(screen.getByRole('tab', { name: /Document Guides/i }));
    await screen.findByRole('heading', { name: /Step-by-Step Document/i });
    expect((await axe(container)).violations).toHaveLength(0);
  });

  it('provides skip-to-content link, semantic landmarks, and keyboard tab switching', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('link', { name: /Skip to main content/i })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();

    const assistantTab = screen.getByRole('tab', { name: /AI Assistant/i });
    assistantTab.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Welfare Schemes/i })).toHaveFocus();
  });

  it('toggles High Contrast mode and text size scaling', async () => {
    const user = userEvent.setup();
    render(<App />);

    const contrastBtn = screen.getByRole('button', { name: /High Contrast/i });
    await user.click(contrastBtn);
    expect(contrastBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.classList.contains('high-contrast')).toBe(true);

    const xlargeBtn = screen.getByRole('button', { name: 'A++' });
    await user.click(xlargeBtn);
    expect(xlargeBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.style.getPropertyValue('--font-scale')).toBe('1.25');
  });
});
