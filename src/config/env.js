const path = require('path');
const dotenv = require('dotenv');

const env = process.env.NODE_ENV || 'development';
const envFile = env === 'test' ? '.env.test' : '.env';

dotenv.config({ path: path.resolve(process.cwd(), envFile) });

typeof process.env.JWT_SECRET === 'undefined' && (process.env.JWT_SECRET = 'dev-secret');

module.exports = {
  env,
  isDevelopment: env === 'development',
  isTest: env === 'test',
  isProduction: env === 'production',
  port: parseInt(process.env.PORT, 10) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  logLevel: process.env.LOG_LEVEL || (env === 'production' ? 'warn' : 'debug'),
};
