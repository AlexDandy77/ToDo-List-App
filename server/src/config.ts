import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || '*',
  jwt: {
    accessSecret: process.env.ACCESS_TOKEN_SECRET || 'dev_access_secret',
    refreshSecret: process.env.REFRESH_TOKEN_SECRET || 'dev_refresh_secret',
    accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
    refreshTtl: process.env.REFRESH_TOKEN_TTL || '7d',
  },
  cookie: {
    secure: (process.env.COOKIE_SECURE || 'false') === 'true',
    domain: process.env.COOKIE_DOMAIN || 'localhost',
  },
};
