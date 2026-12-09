import fs from 'node:fs';
import path from 'node:path';
import compression from 'compression';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import { evaluateEligibility } from '../shared/eligibility.js';
import { searchWelfareSchemes } from '../shared/retrieval.js';
import { DOCUMENT_GUIDES, WELFARE_SCHEMES } from '../shared/schemesData.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { generateWelfareAssistance } from './services/geminiService.js';

const AssistRequestSchema = z.object({
  query: z.string().min(1).max(600),
  language: z.enum(['en', 'hi', 'mr', 'ta']).default('en'),
  role: z
    .enum(['all', 'serving_family', 'esm', 'veer_nari', 'dependent_child', 'dependent_parent'])
    .optional()
    .default('all'),
  simpleLanguage: z.boolean().optional().default(false),
});

const EligibilityRequestSchema = z.object({
  role: z.enum(['serving_family', 'esm', 'veer_nari', 'dependent_child', 'dependent_parent']),
  branch: z.enum(['all', 'army', 'navy', 'air_force']).default('all'),
  category: z
    .enum(['all', 'financial', 'education', 'healthcare', 'documentation', 'housing_legal', 'emergency'])
    .optional()
    .default('all'),
  incomeTier: z.enum(['all', 'below_threshold', 'standard']).default('all'),
  hasEsmIdCard: z.boolean().default(false),
});

const SchemesQuerySchema = z.object({
  q: z.string().max(200).optional(),
  category: z
    .enum(['all', 'financial', 'education', 'healthcare', 'documentation', 'housing_legal', 'emergency'])
    .optional(),
  role: z
    .enum(['all', 'serving_family', 'esm', 'veer_nari', 'dependent_child', 'dependent_parent'])
    .optional(),
  branch: z.enum(['all', 'army', 'navy', 'air_force']).optional(),
});

export interface AppOptions {
  readonly rateLimitMax?: number;
}

/**
 * Builds the Express application with strict security headers, validation, rate limiting,
 * and API routes for welfare discovery, eligibility checks, and Gemini AI assistance.
 */
export function createApp(options: AppOptions = {}): express.Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: null,
        },
      },
      crossOriginEmbedderPolicy: false,
    }),
  );

  app.use(compression());
  app.use(express.json({ limit: '16kb' }));

  const apiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: options.rateLimitMax ?? 60,
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'sainik-sambal',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      schemeCount: WELFARE_SCHEMES.length,
    });
  });

  app.get('/api/schemes', (req: Request, res: Response) => {
    const parsed = SchemesQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid query parameters.' });
      return;
    }

    const results = searchWelfareSchemes({
      query: parsed.data.q,
      category: parsed.data.category,
      role: parsed.data.role,
      branch: parsed.data.branch,
    });

    res.json({
      count: results.length,
      schemes: results,
      documentGuides: DOCUMENT_GUIDES,
    });
  });

  app.post('/api/eligibility', (req: Request, res: Response) => {
    const parsed = EligibilityRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid eligibility profile payload.' });
      return;
    }

    const matches = evaluateEligibility(parsed.data);
    res.json({
      count: matches.length,
      matches,
    });
  });

  app.post('/api/assist', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = AssistRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: 'Invalid request. Provide a query between 1 and 600 characters.',
        });
        return;
      }

      const result = await generateWelfareAssistance(parsed.data);
      const statusCode = result.mode === 'safety-refusal' ? 422 : 200;
      res.status(statusCode).json(result);
    } catch (error) {
      next(error);
    }
  });

  // Serve built client assets when running standalone (Vercel serves dist/ via CDN)
  if (!process.env.VERCEL) {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { maxAge: '1d' }));
      app.get('/{*splat}', (req: Request, res: Response, next: NextFunction) => {
        if (req.path.startsWith('/api/')) {
          next();
          return;
        }
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const isSyntaxError = err instanceof SyntaxError;
    if (isSyntaxError) {
      res.status(400).json({ error: 'Malformed JSON body.' });
      return;
    }
    res.status(500).json({ error: 'An internal server error occurred.' });
  });

  return app;
}
