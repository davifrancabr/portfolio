import { config } from 'dotenv';
import { defineConfig } from 'drizzle-kit';

config({ path: ['.env'] });
config();

export default defineConfig({
  out: './migration',
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  strict: true,
  verbose: true,
  dbCredentials: {
    url: process.env.DATABASE_URL ?? ''
  }
});
