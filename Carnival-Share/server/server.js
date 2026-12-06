import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import AppError from './utils/AppError.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

const normalizeOrigin = (value) =>
  value
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .replace(/\/+$/, '');

const configuredOrigins = new Set(
  [
    ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : []),
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
    ...(process.env.NODE_ENV !== 'production'
      ? ['http://localhost:5173', 'http://localhost:3000']
      : []),
  ]
    .map(normalizeOrigin)
    .filter(Boolean)
);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const VERCEL_CARNIVAL_ORIGIN_RE = /^https:\/\/carnival(?:-[a-z0-9-]+)*\.vercel\.app$/i;

app.use(
  cors((req, callback) => {
    const requestOrigin = req.header('Origin');
    if (!requestOrigin) {
      return callback(null, { origin: true, credentials: true });
    }

    const normalizedOrigin = normalizeOrigin(requestOrigin);
    const forwardedHost = req.header('x-forwarded-host') || req.header('host');
    const forwardedProto = (req.header('x-forwarded-proto') || req.protocol || 'https')
      .split(',')[0]
      .trim();
    const sameHostOrigin = forwardedHost
      ? normalizeOrigin(`${forwardedProto}://${forwardedHost}`)
      : '';

    if (
      configuredOrigins.has(normalizedOrigin) ||
      VERCEL_CARNIVAL_ORIGIN_RE.test(normalizedOrigin) ||
      (sameHostOrigin && normalizedOrigin === sameHostOrigin)
    ) {
      return callback(null, { origin: true, credentials: true });
    }

    return callback(
      new AppError(`CORS policy: Origin ${requestOrigin} is not allowed`, 403)
    );
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    service: 'Carnival Storefront API',
    health: '/api/health',
  });
});

// Ensure MongoDB is connected on cold-start serverless invocations
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API running',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);

app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    console.error('Startup error: JWT_SECRET is not configured in environment variables');
    process.exit(1);
  }

  await connectDB({ exitOnFailure: true });
  const port = process.env.PORT || 5000;
  const server = app.listen(port, () => {
    console.log(
      `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${port}`
    );
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}; closing HTTP server gracefully...`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

const currentFilePath = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFilePath) {
  startServer();
}

export default app;
