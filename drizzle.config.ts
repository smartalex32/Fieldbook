import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: ['./server/db/schema/auth.ts', './server/db/schema/app.ts'],
  out: './server/db/migrations',
  strict: true,
});
