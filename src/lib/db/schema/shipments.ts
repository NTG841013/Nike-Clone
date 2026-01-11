import { pgTable, uuid, timestamp, text, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { z } from 'zod';
import { orders } from './orders';

export const shipmentStatusEnum = pgEnum('shipment_status', [
    'pending',
    'processing',
    'shipped',
    'in_transit',
    'out_for_delivery',
    'delivered',
    'failed'
]);

export const shipments = pgTable('shipments', {
    id: uuid('id').primaryKey().defaultRandom(),
    orderId: uuid('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
    trackingNumber: text('tracking_number'),
    carrier: text('carrier'),
    status: shipmentStatusEnum('status').notNull().default('pending'),
    estimatedDelivery: timestamp('estimated_delivery'),
    actualDelivery: timestamp('actual_delivery'),
    notes: text('notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const shipmentUpdates = pgTable('shipment_updates', {
    id: uuid('id').primaryKey().defaultRandom(),
    shipmentId: uuid('shipment_id').references(() => shipments.id, { onDelete: 'cascade' }).notNull(),
    status: shipmentStatusEnum('status').notNull(),
    location: text('location'),
    description: text('description'),
    timestamp: timestamp('timestamp').notNull().defaultNow(),
});

export const shipmentsRelations = relations(shipments, ({ one, many }) => ({
    order: one(orders, {
        fields: [shipments.orderId],
        references: [orders.id],
    }),
    updates: many(shipmentUpdates),
}));

export const shipmentUpdatesRelations = relations(shipmentUpdates, ({ one }) => ({
    shipment: one(shipments, {
        fields: [shipmentUpdates.shipmentId],
        references: [shipments.id],
    }),
}));

export const insertShipmentSchema = z.object({
    orderId: z.string().uuid(),
    trackingNumber: z.string().optional().nullable(),
    carrier: z.string().optional().nullable(),
    status: z.enum(['pending', 'processing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered', 'failed']).optional(),
    estimatedDelivery: z.date().optional().nullable(),
    actualDelivery: z.date().optional().nullable(),
    notes: z.string().optional().nullable(),
});

export type InsertShipment = z.infer<typeof insertShipmentSchema>;
export type SelectShipment = typeof shipments.$inferSelect;
export type SelectShipmentUpdate = typeof shipmentUpdates.$inferSelect;