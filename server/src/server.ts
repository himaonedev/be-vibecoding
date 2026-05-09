import express, { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import pinoHttp from 'pino-http';
import { logger } from './config/logger';
import { connectRedis } from './lib/redis';
import { userController } from './modules/users/user.controller';
import { blogRoutes } from './modules/blog/blog.routes';
import { apiRateLimit } from './middleware/rateLimiter';
import path from 'path';
import { mockAuth } from './middleware/auth';

const app = express();

// Global Middlewares
app.use(helmet());
app.use(
  cors({
    origin: 'http://localhost:3000',
    credentials: true
  })
);
app.use(express.json());
app.use(pinoHttp({ logger }));
app.use(apiRateLimit(100, 60)); // 100 requests per minute

// Authentication Mock (applies globally for demonstration, though typically route-specific)
app.use(mockAuth);

// Serve static uploads
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount Modules
app.use('/api/users', userController);
app.use('/api/blog', blogRoutes);

// Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(err);
  res.status(500).json({ message: 'Internal Server Error' });
});

// Start the server
const port = parseInt(process.env.PORT || '3000', 10);

const startServer = async () => {
  await connectRedis();
  app.listen(port, () => {
    console.log(`🚀 Server is running on http://localhost:${port}`);
  });
};

startServer().catch((err) => {
  console.error('💥 Fatal error during server startup:', err);
});
