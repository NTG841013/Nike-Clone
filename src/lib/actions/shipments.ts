// lib/actions/shipments.ts
"use server";

import { db } from "@/lib/db";
import { shipments, shipmentUpdates } from "@/lib/db/schema/shipments";
import { orders } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export type ShipmentStatus =
    | "pending"
    | "processing"
    | "shipped"
    | "in_transit"
    | "out_for_delivery"
    | "delivered"
    | "failed";

export type ShipmentUpdate = {
    id: string;
    status: ShipmentStatus;
    location: string | null;
    description: string | null;
    timestamp: Date;
};

export type ShipmentWithUpdates = {
    id: string;
    orderId: string;
    trackingNumber: string | null;
    carrier: string | null;
    status: ShipmentStatus;
    estimatedDelivery: Date | null;
    actualDelivery: Date | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
    updates: ShipmentUpdate[];
};

export async function getOrderShipment(orderId: string): Promise<ShipmentWithUpdates | null> {
    try {
        // First check if shipment exists
        let shipment = await db.query.shipments.findFirst({
            where: eq(shipments.orderId, orderId),
            with: {
                updates: {
                    orderBy: desc(shipmentUpdates.timestamp),
                },
            },
        });

        // If no shipment exists, create one based on order status
        if (!shipment) {
            const order = await db.query.orders.findFirst({
                where: eq(orders.id, orderId),
            });

            if (!order) return null;

            // Create shipment if order is shipped or delivered
            if (order.status === "shipped" || order.status === "delivered") {
                const newShipment = await db
                    .insert(shipments)
                    .values({
                        orderId,
                        status: order.status === "delivered" ? "delivered" : "shipped",
                        trackingNumber: `TRK-${orderId.substring(0, 8).toUpperCase()}`,
                        carrier: "Standard Shipping",
                        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                    })
                    .returning();

                // Create initial update
                await db.insert(shipmentUpdates).values({
                    shipmentId: newShipment[0].id,
                    status: newShipment[0].status as ShipmentStatus,
                    description: `Order ${order.status}`,
                    timestamp: order.createdAt,
                });

                // Fetch the complete shipment with updates
                shipment = await db.query.shipments.findFirst({
                    where: eq(shipments.id, newShipment[0].id),
                    with: {
                        updates: {
                            orderBy: desc(shipmentUpdates.timestamp),
                        },
                    },
                });
            }
        }

        if (!shipment) return null;

        return {
            id: shipment.id,
            orderId: shipment.orderId,
            trackingNumber: shipment.trackingNumber,
            carrier: shipment.carrier,
            status: shipment.status as ShipmentStatus,
            estimatedDelivery: shipment.estimatedDelivery,
            actualDelivery: shipment.actualDelivery,
            notes: shipment.notes,
            createdAt: shipment.createdAt,
            updatedAt: shipment.updatedAt,
            updates: shipment.updates.map(u => ({
                id: u.id,
                status: u.status as ShipmentStatus,
                location: u.location,
                description: u.description,
                timestamp: u.timestamp,
            })),
        };
    } catch (error) {
        console.error("Error fetching shipment:", error);
        return null;
    }
}

export async function createShipment(
    orderId: string,
    data: {
        trackingNumber?: string;
        carrier?: string;
        estimatedDelivery?: Date;
    }
): Promise<{ success: boolean; message?: string; shipmentId?: string }> {
    try {
        // Check if shipment already exists
        const existing = await db.query.shipments.findFirst({
            where: eq(shipments.orderId, orderId),
        });

        if (existing) {
            return { success: false, message: "Shipment already exists" };
        }

        const newShipment = await db
            .insert(shipments)
            .values({
                orderId,
                trackingNumber: data.trackingNumber || `TRK-${orderId.substring(0, 8).toUpperCase()}`,
                carrier: data.carrier || "Standard Shipping",
                estimatedDelivery: data.estimatedDelivery,
                status: 'processing',
            })
            .returning();

        // Create initial update
        await db.insert(shipmentUpdates).values({
            shipmentId: newShipment[0].id,
            status: 'processing',
            description: "Shipment created",
        });

        return { success: true, shipmentId: newShipment[0].id };
    } catch (error) {
        console.error("Error creating shipment:", error);
        return { success: false, message: "Failed to create shipment" };
    }
}

export async function updateShipmentStatus(
    shipmentId: string,
    status: ShipmentStatus,
    location?: string,
    description?: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Update shipment status
        await db
            .update(shipments)
            .set({
                status: status,
                updatedAt: new Date(),
                actualDelivery: status === "delivered" ? new Date() : undefined,
            })
            .where(eq(shipments.id, shipmentId));

        // Add update record
        await db.insert(shipmentUpdates).values({
            shipmentId,
            status: status,
            location,
            description,
        });

        return { success: true };
    } catch (error) {
        console.error("Error updating shipment:", error);
        return { success: false, message: "Failed to update shipment" };
    }
}