import { db } from '@/db';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin as adminPlugin } from 'better-auth/plugins';
import { nextCookies } from 'better-auth/next-js';
import { v7 as uuidv7 } from 'uuid';
import { ac, roles } from '@/lib/permissions';
import * as schema from '@/db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    usePlural: true,
    schema
  }),
  emailAndPassword: {
    enabled: true
  },
  plugins: [
    adminPlugin({
      ac,
      roles,
      defaultRole: 'user',
      adminRoles: ['admin']
    }),
    nextCookies()
  ],
  advanced: {
    database: {
      generateId: () => uuidv7(),
      joins: false
    }
  }
});

export type Auth = typeof auth;
