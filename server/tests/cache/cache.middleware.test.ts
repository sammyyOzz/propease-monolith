import express from 'express';
import request from 'supertest';
import cacheService from '../../src/services/cache.service';
import { responseCache } from '../../src/middleware/cache.middleware';

jest.mock('../../src/services/cache.service', () => ({
  __esModule: true,
  default: {
    keyFor: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    invalidateAll: jest.fn(),
  },
}));

const cache = cacheService as jest.Mocked<typeof cacheService>;

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(responseCache(60));
  app.get('/v1/items', (req, res) => res.json({ items: [1, 2] }));
  app.get('/v1/missing', (req, res) => res.status(404).json({ message: 'nope' }));
  app.get('/v1/conversations/abc', (req, res) => res.json({ opened: true }));
  app.post('/v1/items', (req, res) => res.status(201).json({ created: true }));
  app.post('/v1/bad', (req, res) => res.status(400).json({ message: 'bad' }));
  return app;
};

describe('responseCache middleware', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    cache.keyFor.mockResolvedValue('key');
    cache.set.mockResolvedValue(undefined);
    cache.invalidateAll.mockResolvedValue(undefined);
  });

  it('serves a cached GET without calling the handler', async () => {
    cache.get.mockResolvedValue({ items: ['cached'] });

    const res = await request(buildApp()).get('/v1/items');

    expect(res.headers['x-cache']).toBe('HIT');
    expect(res.body).toEqual({ items: ['cached'] });
  });

  it('stores a successful GET on a miss, keyed per viewer', async () => {
    cache.get.mockResolvedValue(null);

    const res = await request(buildApp()).get('/v1/items?page=2').set('Authorization', 'Bearer t1');

    expect(res.headers['x-cache']).toBe('MISS');
    expect(cache.keyFor).toHaveBeenCalledWith('/v1/items?page=2', 'Bearer t1');
    expect(cache.set).toHaveBeenCalledWith('key', { items: [1, 2] }, 60);
  });

  it('does not store error responses', async () => {
    cache.get.mockResolvedValue(null);

    await request(buildApp()).get('/v1/missing');

    expect(cache.set).not.toHaveBeenCalled();
  });

  it('never caches GETs that change data', async () => {
    const res = await request(buildApp()).get('/v1/conversations/abc');

    expect(res.body).toEqual({ opened: true });
    expect(cache.keyFor).not.toHaveBeenCalled();
  });

  it('serves the request uncached when Redis fails', async () => {
    cache.keyFor.mockRejectedValue(new Error('redis down'));

    const res = await request(buildApp()).get('/v1/items');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [1, 2] });
  });

  it('clears the cache before answering a successful change', async () => {
    const order: string[] = [];
    cache.invalidateAll.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      order.push('invalidated');
    });

    const res = await request(buildApp()).post('/v1/items').send({});
    order.push('response received');

    expect(res.status).toBe(201);
    expect(order).toEqual(['invalidated', 'response received']);
  });

  it('leaves the cache alone when a change fails', async () => {
    const res = await request(buildApp()).post('/v1/bad').send({});

    expect(res.status).toBe(400);
    expect(cache.invalidateAll).not.toHaveBeenCalled();
  });
});
