// src/tests/integration/setup/loadEnv.ts
//
// This file is referenced in jest.config.integration.js under setupFilesAfterEnv.
// It runs inside each Jest worker process so that process.env has the
// test database URL and JWT secret before any test file imports your app.
//
// FORCING NODE_ENV='test' IS LOAD-BEARING — don't "clean it up":
//   - lib/redis.ts only creates a client when NODE_ENV=production, so 'test'
//     means no REDIS_URL is needed anywhere in this suite;
//   - both rate limiter middlewares next() early on development/test (or when
//     redis is undefined), so tests can't 429 themselves.
// It also overrides any NODE_ENV from CI or .env.test — intentionally.

import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.test' });
process.env.NODE_ENV = 'test';

if (!process.env.DATABASE_URL) {
  throw new Error('FATAL: DATABASE_URL not found during test setup!');
}

console.log('✅ Environment Loaded Successfully');
