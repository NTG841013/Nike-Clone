// src/lib/db/schema/refunds.ts
import { pgTable, uuid, timestamp, text, numeric, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { z } from 'zod';
import { orders } from './orders';
import { users } from './user';

export const refundStatusEnum = pgEnum('refund_status', [
    'pending',
    'approved',
    'rejected',
    'processing',
    'completed'
]);

export const refundReasonEnum = pgEnum('refund_reason', [
    'defective',
    'wrong_item',
    'not_as_described',
    'changed_mind',
    'other'
]);

export const refunds = pgTable('refunds', {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    amount: numeric('amount', { precision: 10, scale: 2 }).notNull(),
    reason: refundReasonEnum('reason').notNull(),
    description: text('description'),
    status: refundStatusEnum('status').notNull().default('pending'),
    processedAt: timestamp('processed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const refundsRelations = relations(refunds, ({ one }) => ({
    order: one(orders, {
        fields: [refunds.orderId],
        references: [orders.id],
    }),
    user: one(users, {
        fields: [refunds.userId],
        references: [users.id],
    }),
}));

export const insertRefundSchema = z.object({
    orderId: z.string().uuid(),
    userId: z.string().uuid().optional().nullable(),
    amount: z.number(),
    reason: z.enum(['defective', 'wrong_item', 'not_as_described', 'changed_mind', 'other']),
    description: z.string().optional().nullable(),
    status: z.enum(['pending', 'approved', 'rejected', 'processing', 'completed']).optional(),
});

export type InsertRefund = z.infer<typeof insertRefundSchema>;
export type SelectRefund = typeof refunds.$inferSelect;