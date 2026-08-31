import { redis, ensureRedisConnected } from '../utils/redis';
import { logger } from '../utils/logger';

export class CacheService {
  async getOrFetch<T>(key: string, ttlInSeconds: number, fetcher: () => Promise<T>): Promise<T> {
    const isConnected = await ensureRedisConnected();

    if (isConnected) {
      try {
        const cachedData = await redis.get(key);
        if (cachedData) {
          logger.info('Cache HIT', { key });
          return JSON.parse(cachedData) as T;
        }
      } catch (error: unknown) {
        const errMessage = error instanceof Error ? error.message : 'Unknown error';
        logger.error('Failed to read from Redis cache, falling back to fetcher', { key, error: errMessage });
      }
    }

    logger.info('Cache MISS, fetching fresh data', { key });
    const freshData = await fetcher();

    if (isConnected && freshData !== undefined && freshData !== null) {
      try {
        await redis.set(key, JSON.stringify(freshData), 'EX', ttlInSeconds);
      } catch (error: unknown) {
        const errMessage = error instanceof Error ? error.message : 'Unknown error';
        logger.error('Failed to write to Redis cache', { key, error: errMessage });
      }
    }

    return freshData;
  }

  async invalidateKeysByPattern(pattern: string): Promise<void> {
    const isConnected = await ensureRedisConnected();
    if (!isConnected) return;

    try {
      const keys = await redis.keys(pattern);
      if (keys.length > 0) {
        await redis.del(...keys);
        logger.info('Invalidated cache keys by pattern', { pattern, count: keys.length });
      }
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Failed to invalidate Redis cache pattern', { pattern, error: errMessage });
    }
  }

  async deleteKey(key: string): Promise<void> {
    const isConnected = await ensureRedisConnected();
    if (!isConnected) return;

    try {
      await redis.del(key);
      logger.info('Deleted cache key', { key });
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Failed to delete Redis cache key', { key, error: errMessage });
    }
  }
}

export const cacheService = new CacheService();
