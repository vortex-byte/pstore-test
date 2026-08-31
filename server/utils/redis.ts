import Redis from 'ioredis';
import { logger } from './logger';

const host = process.env.REDIS_HOST || '127.0.0.1';
const port = Number(process.env.REDIS_PORT) || 6379;
const password = process.env.REDIS_PASSWORD || undefined;

export const redis = new Redis({
  host,
  port,
  password: password || undefined,
  lazyConnect: true,
  maxRetriesPerRequest: 3,
});

redis.on('connect', () => {
  logger.info('Connected to Redis server successfully', { host, port });
});

redis.on('error', (err) => {
  logger.error('Redis connection error', { error: err.message });
});

export async function ensureRedisConnected(): Promise<boolean> {
  if (redis.status === 'ready') return true;
  try {
    await redis.connect();
    return true;
  } catch (error: unknown) {
    const errMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error('Failed to connect to Redis', { error: errMessage });
    return false;
  }
}
