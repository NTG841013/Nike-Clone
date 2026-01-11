"use server";

import { db } from "@/lib/db";
import { reviews, orderItems, orders } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function canReviewOrder(orderId: string, userId: string): Promise<boolean> {
    try {
        const order = await db.query.orders.findFirst({
            where: and(
                eq(orders.id, orderId),
                eq(orders.userId, userId)
            ),
        });

        if (!order) return false;

        // Can only review delivered orders
        return order.status === "delivered";
    } catch (error) {
        console.error("Error checking review eligibility:", error);
        return false;
    }
}

export async function hasReviewedProduct(
    userId: string,
    productId: string
): Promise<boolean> {
    try {
        const existingReview = await db.query.reviews.findFirst({
            where: and(
                eq(reviews.userId, userId),
                eq(reviews.productId, productId)
            ),
        });

        return !!existingReview;
    } catch (error) {
        console.error("Error checking existing review:", error);
        return false;
    }
}

export async function createReview(
    orderId: string,
    productId: string,
    userId: string,
    rating: number,
    comment?: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Verify user can review this order
        const canReview = await canReviewOrder(orderId, userId);
        if (!canReview) {
            return { success: false, message: "You can only review delivered orders" };
        }

        // Check if already reviewed
        const alreadyReviewed = await hasReviewedProduct(userId, productId);
        if (alreadyReviewed) {
            return { success: false, message: "You have already reviewed this product" };
        }

        // Validate rating
        if (rating < 1 || rating > 5) {
            return { success: false, message: "Rating must be between 1 and 5" };
        }

        // Create review
        await db.insert(reviews).values({
            productId,
            userId,
            rating,
            comment,
        });

        revalidatePath(`/products/${productId}`);
        revalidatePath("/account");

        return { success: true };
    } catch (error) {
        console.error("Error creating review:", error);
        return { success: false, message: "Failed to create review" };
    }
}