import crypto from 'crypto';
import { redis, ensureRedisConnected } from '../utils/redis';
import { logger } from '../utils/logger';
import type { CheckoutResult } from '../types/api';

const LOCK_TTL_SECONDS = 30; // Safety timeout for locks
const RESULT_TTL_SECONDS = 86400; // 24 hours result caching

export type IdempotencyState = 'LOCKED' | 'COMPLETED' | 'NEW';

export class IdempotencyService {
  generateFallbackKey(buyerEmail: string, productId: number, quantity: number, paymentMethod: string): string {
    const windowMinute = Math.floor(Date.now() / 10000); // 10s sliding window fallback
    const raw = `${buyerEmail}:${productId}:${quantity}:${paymentMethod}:${windowMinute}`;
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  async checkOrAcquireLock(key: string): Promise<{ state: IdempotencyState; cachedResult?: CheckoutResult }> {
    const isConnected = await ensureRedisConnected();
    if (!isConnected) {
      return { state: 'NEW' };
    }

    const lockKey = `idempotency:lock:${key}`;
    const resultKey = `idempotency:result:${key}`;

    try {
      // 1. Check if result already cached
      const cached = await redis.get(resultKey);
      if (cached) {
        logger.info('Idempotency result cache HIT', { key });
        return { state: 'COMPLETED', cachedResult: JSON.parse(cached) as CheckoutResult };
      }

      // 2. Try to acquire 30s distributed lock
      const acquired = await redis.set(lockKey, 'PROCESSING', 'EX', LOCK_TTL_SECONDS, 'NX');
      if (!acquired) {
        logger.warn('Idempotency lock currently held by another in-flight request', { key });
        return { state: 'LOCKED' };
      }

      logger.info('Acquired idempotency lock', { key });
      return { state: 'NEW' };
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Error during idempotency lock check', { key, error: errMessage });
      return { state: 'NEW' };
    }
  }

  async saveResult(key: string, result: CheckoutResult): Promise<void> {
    const isConnected = await ensureRedisConnected();
    if (!isConnected) return;

    const lockKey = `idempotency:lock:${key}`;
    const resultKey = `idempotency:result:${key}`;

    try {
      await redis.set(resultKey, JSON.stringify(result), 'EX', RESULT_TTL_SECONDS);
      await redis.del(lockKey);
      logger.info('Saved idempotency result and released lock', { key });
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Failed to save idempotency result', { key, error: errMessage });
    }
  }

  async releaseLock(key: string): Promise<void> {
    const isConnected = await ensureRedisConnected();
    if (!isConnected) return;

    const lockKey = `idempotency:lock:${key}`;
    try {
      await redis.del(lockKey);
      logger.info('Released idempotency lock on failure', { key });
    } catch (error: unknown) {
      const errMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error('Failed to release idempotency lock', { key, error: errMessage });
    }
  }
}

export const idempotencyService = new IdempotencyService();
