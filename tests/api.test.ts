// @vitest-environment node
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../server/app.js';
import vercelHandler from '../api/[...route].js';
import { clearAssistantCache } from '../server/services/geminiService.js';

describe('Sainik Sambal API Server', () => {
  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
    clearAssistantCache();
  });

  it('returns health status and security headers', async () => {
    const app = createApp();
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.schemeCount).toBeGreaterThanOrEqual(8);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('filters schemes via GET /api/schemes', async () => {
    const app = createApp();
    const res = await request(app).get('/api/schemes?category=education');
    expect(res.status).toBe(200);
    expect(res.body.count).toBeGreaterThanOrEqual(2);
  });

  it('evaluates eligibility via POST /api/eligibility', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/eligibility')
      .send({
        role: 'veer_nari',
        branch: 'navy',
        category: 'all',
        incomeTier: 'below_threshold',
        hasEsmIdCard: false,
      });
    expect(res.status).toBe(200);
    expect(res.body.count).toBeGreaterThan(0);
  });

  it('rejects invalid /api/assist payloads with 400', async () => {
    const app = createApp();
    const res = await request(app).post('/api/assist').send({ query: '' });
    expect(res.status).toBe(400);
  });

  it('blocks OPSEC queries with 422 safety-refusal', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/assist')
      .send({
        query: 'What is the troop deployment schedule and battalion location?',
        language: 'en',
      });
    expect(res.status).toBe(422);
    expect(res.body.mode).toBe('safety-refusal');
    expect(res.body.blockedReason).toBe('opsec');
  });

  it('returns grounded structured guidance when GEMINI_API_KEY is unset', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/assist')
      .send({
        query: 'PMSS scholarship documents required',
        language: 'en',
        simpleLanguage: true,
      });
    expect(res.status).toBe(200);
    expect(res.body.mode).toBe('grounded-fallback');
    expect(res.body.citations.length).toBeGreaterThan(0);
    expect(res.body.requiredDocuments.length).toBeGreaterThan(0);
  });

  it('enforces per-IP rate limiting', async () => {
    const app = createApp({ rateLimitMax: 2 });
    expect((await request(app).get('/api/health')).status).toBe(200);
    expect((await request(app).get('/api/health')).status).toBe(200);
    const third = await request(app).get('/api/health');
    expect(third.status).toBe(429);
  });

  it('exports a working Vercel serverless Express handler', async () => {
    const res = await request(vercelHandler).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
