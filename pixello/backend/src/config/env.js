import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const developmentJwtSecret = 'pixello-development-only-access-secret-change-before-deploy';
const developmentRefreshSecret = 'pixello-development-only-refresh-secret-change-before-deploy';

if (nodeEnv === 'production') {
  const requiredSecrets = [
    ['JWT_SECRET', process.env.JWT_SECRET],
    ['JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET],
  ];
  const missingSecrets = requiredSecrets
    .filter(([, value]) => !value || value.length < 32)
    .map(([name]) => name);

  if (missingSecrets.length) {
    throw new Error(`Production requires strong secrets (at least 32 characters): ${missingSecrets.join(', ')}`);
  }

  if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different values.');
  }

  if (!process.env.CORS_ORIGIN || process.env.CORS_ORIGIN.trim() === '*' || !process.env.CORS_ORIGIN.trim()) {
    throw new Error('Production requires CORS_ORIGIN to contain the frontend origin(s), not *.');
  }
}

export const config = {
  port: process.env.PORT || 5000,
  jwtSecret: process.env.JWT_SECRET || developmentJwtSecret,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || developmentRefreshSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
  nodeEnv,
};

export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pixello',
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || 10,
};

export const isProduction = config.nodeEnv === 'production';