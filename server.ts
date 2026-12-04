import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

import { authRouter } from './server/routes/authRoutes.js';
import { customerRouter } from './server/routes/customerRoutes.js';
import { adminRouter } from './server/routes/adminRoutes.js';
import { getDatabase } from './server/db/database.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProd = process.env.NODE_ENV === 'production';

// Initialize the SQL Database on startup
try {
  getDatabase();
  console.log('[Database] SQL Customer Store initialized with WAL mode and foreign key enforcement.');
} catch (err) {
  console.error('[Database Error] Failed to initialize database:', err);
}

// 1. Trust proxy for secure cookie handling in Cloud Run / container iframe environments
app.set('trust proxy', 1);

// 2. Body parsing and Cookie handling
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'kuku_village_secure_cookie_secret_key_2026'));

// 3. Security headers middleware
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// 4. API Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'KuKu Village Full-Stack Customer Data System',
    environment: isProd ? 'production' : 'development'
  });
});

app.use('/api/auth', authRouter);
app.use('/api/customer', customerRouter);
app.use('/api/system', adminRouter);

// 5. Frontend Integration: Vite middlewares in dev, static files in production
if (!isProd) {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }
}

// 6. Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Unhandled Server Error]', err);
  res.status(500).json({
    success: false,
    error: isProd ? 'Internal server error' : err.message || 'Server error'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] KuKu Village Backend running on http://0.0.0.0:${PORT}`);
});
