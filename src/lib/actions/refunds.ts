// lib/actions/refunds.ts
"use server";

import { db } from "@/lib/db";
import { refunds } from "@/lib/db/schema/refunds";
import { orders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type RefundReason =
    | "defective"
    | "wrong_item"
    | "not_as_described"
    | "changed_mind"
    | "other";

export type RefundStatus =
    | "pending"
    | "approved"
    | "rejected"
    | "processing"
    | "completed";

export type RefundDetails = {
    id: string;
    orderId: string;
    amount: string;
    reason: RefundReason;
    description: string | null;
    status: RefundStatus;
    processedAt: Date | null;
    createdAt: Date;
};

export async function requestRefund(
    orderId: string,
    userId: string | null = null,
    reason?: RefundReason,
    description?: string
): Promise<{ success: boolean; message?: string; refundId?: string }> {
    try {
        // Check if refund already exists
        const existingRefund = await db.query.refunds.findFirst({
            where: eq(refunds.orderId, orderId),
        });

        if (existingRefund) {
            // Return existing refund details
            return {
                success: true,
                refundId: existingRefund.id,
                message: "Refund request already exists"
            };
        }

        // If no reason provided, we're just checking for existing refund
        if (!reason) {
            return { success: false, message: "No refund request found" };
        }

        // Get order details
        const order = await db.query.orders.findFirst({
            where: eq(orders.id, orderId),
        });

        if (!order) {
            return { success: false, message: "Order not found" };
        }

        // Validate order status
        if (order.status !== "delivered") {
            return { success: false, message: "Can only request refund for delivered orders" };
        }

        // Format amount safely
        const formattedAmount = Number(order.totalAmount).toFixed(2);

        // Create refund
        const newRefund = await db
            .insert(refunds)
            .values({
                orderId,
                userId: userId || null,
                amount: formattedAmount,
                reason: reason,
                description: description || null,
                status: "pending",
            })
            .returning();

        revalidatePath("/account");
        return { success: true, refundId: newRefund[0].id };
    } catch (error) {
        console.error("Error requesting refund:", error);
        return { success: false, message: "Failed to request refund" };
    }
}

export async function getRefundDetails(orderId: string): Promise<RefundDetails | null> {
    try {
        const refund = await db.query.refunds.findFirst({
            where: eq(refunds.orderId, orderId),
        });

        if (!refund) return null;

        return {
            id: refund.id,
            orderId: refund.orderId,
            amount: refund.amount,
            reason: refund.reason as RefundReason,
            description: refund.description,
            status: refund.status as RefundStatus,
            processedAt: refund.processedAt,
            createdAt: refund.createdAt,
        };
    } catch (error) {
        console.error("Error fetching refund details:", error);
        return null;
    }
}