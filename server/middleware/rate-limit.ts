import { getHeader, setResponseHeaders, createError } from 'h3';
import { redis, ensureRedisConnected } from '../utils/redis';
import { logger } from '../utils/logger';

interface RateLimitConfig {
  limit: number;
  windowInSeconds: number;
}

function getRateLimitConfig(path: string): RateLimitConfig {
  if (path === '/api/admin/login') {
    return { limit: 5, windowInSeconds: 900 }; // 5 attempts per 15 minutes
  }
  if (path === '/api/checkout') {
    return { limit: 10, windowInSeconds: 60 }; // 10 checkouts per minute
  }
  return { limit: 60, windowInSeconds: 60 }; // 60 requests per minute for public APIs
}

export default defineEventHandler(async (event) => {
  const path = event.path;
  if (!path.startsWith('/api') || path.startsWith('/api/tripay/callback')) {
    return;
  }

  const isConnected = await ensureRedisConnected();
  if (!isConnected) return;

  const forwardedFor = getHeader(event, 'x-forwarded-for');
  const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';

  const config = getRateLimitConfig(path);
  const redisKey = `ratelimit:${ip}:${path}`;

  try {
    const currentCount = await redis.incr(redisKey);
    let ttl = await redis.ttl(redisKey);

    if (currentCount === 1 || ttl < 0) {
      await redis.expire(redisKey, config.windowInSeconds);
      ttl = config.windowInSeconds;
    }

    const remaining = Math.max(0, config.limit - currentCount);
    const resetTime = Math.ceil(Date.now() / 1000) + ttl;

    setResponseHeaders(event, {
      'X-RateLimit-Limit': String(config.limit),
      'X-RateLimit-Remaining': String(remaining),
      'X-RateLimit-Reset': String(resetTime),
    });

    if (currentCount > config.limit) {
      logger.warn('Rate limit exceeded', { ip, path, count: currentCount });
      throw createError({
        statusCode: 429,
        statusMessage: 'Terlalu banyak permintaan (Rate Limit Exceeded). Silakan coba lagi nanti.',
      });
    }
  } catch (error: unknown) {
    if ((error as { statusCode?: number }).statusCode === 429) {
      throw error;
    }
    const errMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Rate limiting error in Redis', { error: errMessage });
  }
});
