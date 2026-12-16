import { boolean, index, pgTable, text } from 'drizzle-orm/pg-core';
import { timestamps, uuidPrimaryKey } from './columns';

export const projects = pgTable(
  'projects',
  {
    id: uuidPrimaryKey(),
    name: text('name').notNull(),
    description: text('description'),
    link: text('link').notNull(),
    image: text('image'),
    isActive: boolean('is_active').notNull().default(true),
    ...timestamps
  },
  t => [index('projects_idx').on(t.name), index('projects_active_idx').on(t.isActive)]
);
