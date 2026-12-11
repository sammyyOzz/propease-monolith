import express from 'express';
import rateLimiter from '../middleware/rate-limiter.middleware';
import { responseCache } from '../middleware/cache.middleware';
import { CACHE_TTL } from '../config/constants';
import v1Routes from './v1';

const router = express.Router();

router.use(rateLimiter);
router.use(responseCache(CACHE_TTL.LIST_DATA));

router.use('/v1', v1Routes);

export default router;
