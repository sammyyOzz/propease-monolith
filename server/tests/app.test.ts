import request from 'supertest';
import app from '../src/app';

describe('app', () => {
  it('GET /health responds ok', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('unknown routes return a JSON 404', async () => {
    const response = await request(app).get('/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ success: false, message: 'Route not found' });
  });
});
