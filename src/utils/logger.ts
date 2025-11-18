import winston from 'winston';
import * as fs from 'fs';
import * as path from 'path';
import config from '../config/config';

const botConfig = config.get();

// Create logs directory if it doesn't exist
const logsDir = path.dirname(botConfig.logFile);
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    if (stack) {
      return `${timestamp} [${level.toUpperCase()}]: ${message}\n${stack}`;
    }
    return `${timestamp} [${level.toUpperCase()}]: ${message}`;
  })
);

const transports: winston.transport[] = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      logFormat
    ),
  }),
];

if (botConfig.enableLogging) {
  transports.push(
    new winston.transports.File({
      filename: botConfig.logFile,
      format: logFormat,
    })
  );
}

const logger = winston.createLogger({
  level: botConfig.logLevel,
  format: logFormat,
  transports,
});

export default logger;
