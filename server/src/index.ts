import app from './app';
import { env, port } from './config/config';
import { connectDB } from './config/database';
import { connectRedis } from './config/redis';
import logger from './utils/logger';
import cacheService from './services/cache.service';
import http from 'http';

const server = http.createServer(app);

async function startServer() {
  try {
    await connectDB();

    await connectRedis();

    // New code may answer differently, so never serve responses cached by an older version
    await cacheService.invalidateAll();

    server.listen(port, (): void => {
      logger.info(`[${env}] Listening to port ${port}`);
    });

    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received: closing HTTP server');
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
