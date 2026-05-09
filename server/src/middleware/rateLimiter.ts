import { Request, Response, NextFunction } from 'express';
import { redis } from '../lib/redis';

// Sliding Window Rate Limiter
export const apiRateLimit = (limit: number, windowSec: number) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const ip =
      req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
    const key = `rate-limit:api:${ip}`;
    const now = Date.now();
    const windowStart = now - windowSec * 1000;

    try {
      const multi = redis.multi();
      multi.zremrangebyscore(key, 0, windowStart);
      multi.zrange(key, 0, -1);
      multi.zadd(key, now, `${now}-${Math.random()}`);
      multi.expire(key, windowSec);

      const results = await multi.exec();
      const requestCount = (results?.[1]?.[1] as string[]).length || 0;

      if (requestCount > limit) {
        res.set('Retry-After', `${windowSec}`);
        res.status(429).json({ message: 'Too Many Requests' });
        return;
      }

      next();
    } catch (err) {
      console.error('Rate limit error:', err);
      next();
    }
  };
};

// Exponential Backoff Rate Limiter for Login
export const loginBruteForceProtection = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const ip =
    req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const key = `rate-limit:login:${ip}`;

  const attempts = await redis.incr(key);

  if (attempts === 1) {
    await redis.expire(key, 60);
  }

  if (attempts > 5) {
    const backoffMinutes = Math.pow(2, attempts - 5);
    await redis.expire(key, backoffMinutes * 60);
    res.status(429).json({
      message: `Too many login attempts. Try again in ${backoffMinutes} minutes.`
    });
    return;
  }

  next();
};
