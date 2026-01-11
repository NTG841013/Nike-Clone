// src/lib/db/schema/admin.ts
import { pgTable, uuid, timestamp, pgEnum, text, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { users } from './user';
import { z } from 'zod';

export const userRoleEnum = pgEnum('user_role', ['customer', 'admin', 'super_admin']);

export const userRoles = pgTable('user_roles', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
    role: userRoleEnum('role').notNull().default('customer'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const userRolesRelations = relations(userRoles, ({ one }) => ({
    user: one(users, {
        fields: [userRoles.userId],
        references: [users.id],
    }),
}));

// Activity log for admin actions
export const adminActivityLog = pgTable('admin_activity_log', {
    id: uuid('id').primaryKey().defaultRandom(),
    adminId: uuid('admin_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: uuid('entity_id'),
    metadata: jsonb('metadata'),
    ipAddress: text('ip_address'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertUserRoleSchema = z.object({
    userId: z.string().uuid(),
    role: z.enum(['customer', 'admin', 'super_admin']),
});

export type InsertUserRole = z.infer<typeof insertUserRoleSchema>;
export type SelectUserRole = typeof userRoles.$inferSelect;