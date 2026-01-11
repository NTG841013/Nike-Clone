// src/lib/db/schema/support.ts
import { pgTable, uuid, text, timestamp, pgEnum, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { z } from 'zod';
import { users } from './user';

export const ticketStatusEnum = pgEnum('ticket_status', [
    'open',
    'in_progress',
    'waiting_customer',
    'resolved',
    'closed'
]);

export const ticketPriorityEnum = pgEnum('ticket_priority', [
    'low',
    'medium',
    'high',
    'urgent'
]);

export const ticketCategoryEnum = pgEnum('ticket_category', [
    'order_issue',
    'product_question',
    'technical_support',
    'account_help',
    'returns_refunds',
    'other'
]);

export const supportTickets = pgTable('support_tickets', {
    id: uuid('id').primaryKey().defaultRandom(),
    ticketNumber: text('ticket_number').notNull().unique(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    subject: text('subject').notNull(),
    category: ticketCategoryEnum('category').notNull(),
    priority: ticketPriorityEnum('priority').notNull().default('medium'),
    status: ticketStatusEnum('status').notNull().default('open'),
    assignedToId: uuid('assigned_to_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    resolvedAt: timestamp('resolved_at'),
});

export const ticketMessages = pgTable('ticket_messages', {
    id: uuid('id').primaryKey().defaultRandom(),
    ticketId: uuid('ticket_id').references(() => supportTickets.id, { onDelete: 'cascade' }).notNull(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
    message: text('message').notNull(),
    isStaffReply: boolean('is_staff_reply').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const supportTicketsRelations = relations(supportTickets, ({ one, many }) => ({
    user: one(users, {
        fields: [supportTickets.userId],
        references: [users.id],
    }),
    assignedTo: one(users, {
        fields: [supportTickets.assignedToId],
        references: [users.id],
    }),
    messages: many(ticketMessages),
}));

export const ticketMessagesRelations = relations(ticketMessages, ({ one }) => ({
    ticket: one(supportTickets, {
        fields: [ticketMessages.ticketId],
        references: [supportTickets.id],
    }),
    user: one(users, {
        fields: [ticketMessages.userId],
        references: [users.id],
    }),
}));

// Email notifications schema
export const emailNotifications = pgTable('email_notifications', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    subject: text('subject').notNull(),
    body: text('body').notNull(),
    type: text('type').notNull(), // 'order_confirmation', 'shipping_update', 'support_reply', etc.
    sentAt: timestamp('sent_at'),
    failedAt: timestamp('failed_at'),
    error: text('error'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertTicketSchema = z.object({
    userId: z.string().uuid().optional().nullable(),
    subject: z.string().min(1),
    category: z.enum(['order_issue', 'product_question', 'technical_support', 'account_help', 'returns_refunds', 'other']),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    message: z.string().min(1),
});

export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type SelectTicket = typeof supportTickets.$inferSelect;
export type SelectTicketMessage = typeof ticketMessages.$inferSelect;