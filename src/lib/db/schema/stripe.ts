// src/lib/db/schema/stripe.ts
import { pgTable, uuid, text, timestamp, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { z } from 'zod';
import { users } from './user';

// Store Stripe customer information
export const stripeCustomers = pgTable('stripe_customers', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull().unique(),
    stripeCustomerId: text('stripe_customer_id').notNull().unique(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Store Stripe payment methods (cards) - NEVER store full card details
// Stripe stores the actual card data securely, we only store references
export const stripePaymentMethods = pgTable('stripe_payment_methods', {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
    stripePaymentMethodId: text('stripe_payment_method_id').notNull().unique(),

    // Safe to store - these are display fields only
    brand: text('brand').notNull(), // 'visa', 'mastercard', etc.
    last4: text('last4').notNull(), // Last 4 digits
    expMonth: text('exp_month').notNull(),
    expYear: text('exp_year').notNull(),

    // Metadata
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const stripeCustomersRelations = relations(stripeCustomers, ({ one, many }) => ({
    user: one(users, {
        fields: [stripeCustomers.userId],
        references: [users.id],
    }),
}));

export const stripePaymentMethodsRelations = relations(stripePaymentMethods, ({ one }) => ({
    user: one(users, {
        fields: [stripePaymentMethods.userId],
        references: [users.id],
    }),
}));

// Zod schemas
export const insertStripeCustomerSchema = z.object({
    userId: z.string().uuid(),
    stripeCustomerId: z.string(),
});

export const insertStripePaymentMethodSchema = z.object({
    userId: z.string().uuid(),
    stripePaymentMethodId: z.string(),
    brand: z.string(),
    last4: z.string().length(4),
    expMonth: z.string(),
    expYear: z.string(),
    isDefault: z.boolean().optional(),
});

export type InsertStripeCustomer = z.infer<typeof insertStripeCustomerSchema>;
export type SelectStripeCustomer = typeof stripeCustomers.$inferSelect;
export type InsertStripePaymentMethod = z.infer<typeof insertStripePaymentMethodSchema>;
export type SelectStripePaymentMethod = typeof stripePaymentMethods.$inferSelect;