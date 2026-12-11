import crypto from 'crypto';
import redisService from './redis.service';
import logger from '../utils/logger';

const VERSION_KEY = 'api-cache:version';

/**
 * API response cache in Redis. Keys include a global version number:
 * bumping it (after any change to data) makes every older entry unreachable,
 * and those entries then expire on their own TTL. Coarse, but it can never
 * serve data from before a write.
 */
class CacheService {
  /** Cache key for one viewer's GET. Each login token gets its own entries. */
  async keyFor(url: string, authorization?: string) {
    const version = (await redisService.get<number>(VERSION_KEY)) ?? 0;
    const viewer = authorization
      ? crypto.createHash('sha256').update(authorization).digest('hex').slice(0, 32)
      : 'public';
    return `api-cache:${version}:${viewer}:${url}`;
  }

  async get(key: string) {
    return redisService.get(key);
  }

  async set(key: string, body: unknown, ttlSeconds: number) {
    await redisService.set(key, body, ttlSeconds);
  }

  /** Make every cached response stale. Never throws: a cache problem must not fail the request. */
  async invalidateAll() {
    try {
      await redisService.increment(VERSION_KEY);
    } catch (error) {
      logger.error('Cache invalidation failed', error);
    }
  }
}

export const cacheService = new CacheService();
export default cacheService;
