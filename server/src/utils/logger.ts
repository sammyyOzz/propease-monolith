import winston from 'winston';
import { env } from '../config/config';

const logger = winston.createLogger({
  level: env === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json(),
  ),
  // defaultMeta: { service: 'bank-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// In production, log JSON to the console so hosts like Render show it
logger.add(
  new winston.transports.Console(
    env === 'production'
      ? {}
      : { format: winston.format.combine(winston.format.colorize(), winston.format.simple()) },
  ),
);

export default logger;
