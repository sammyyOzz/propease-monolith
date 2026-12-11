import type { Request as ExpressRequest, Response as ExpressResponse, NextFunction } from 'express';
import cacheService from '../services/cache.service';
import logger from '../utils/logger';

const MUTATING_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

/**
 * GET routes that change data (so they are never cached; their services
 * invalidate the cache themselves when they actually write).
 */
const UNCACHEABLE_GETS = [
  /\/v1\/conversations\/(?!unread-count$)[^/]+$/, // opening a thread marks it read
  /\/v1\/payments\/verify\//, // verifying applies the payment
];

/**
 * Caches successful GET responses per viewer for `ttlSeconds`, and clears the
 * cache after any successful change. The response to a change is held until
 * the cache is cleared, so a read sent right after it can't get stale data.
 * If Redis is unavailable, requests go through uncached.
 */
export const responseCache =
  (ttlSeconds: number) => async (req: ExpressRequest, res: ExpressResponse, next: NextFunction) => {
    if (MUTATING_METHODS.includes(req.method)) {
      const send = res.send.bind(res);
      res.send = (body?: unknown) => {
        if (res.statusCode >= 400) return send(body);
        cacheService.invalidateAll().finally(() => send(body));
        return res;
      };
      return next();
    }

    const path = req.originalUrl.split('?')[0];
    if (req.method !== 'GET' || UNCACHEABLE_GETS.some((pattern) => pattern.test(path))) {
      return next();
    }

    try {
      const key = await cacheService.keyFor(req.originalUrl, req.headers.authorization);
      const cached = await cacheService.get(key);

      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        return res.status(200).json(cached);
      }

      res.setHeader('X-Cache', 'MISS');
      const json = res.json.bind(res);
      res.json = (body: unknown) => {
        if (res.statusCode === 200) {
          cacheService
            .set(key, body, ttlSeconds)
            .catch((error) => logger.error('Cache write failed', error));
        }
        return json(body);
      };
    } catch (error) {
      logger.error('Cache read failed; serving uncached', error);
    }

    return next();
  };
