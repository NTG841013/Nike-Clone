"use server";

import { db } from "@/lib/db";
import { carts, cartItems, guests } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * Merges guest cart into user cart after authentication
 * This is called automatically by the auth system
 */
export async function mergeGuestCartToUser(
    guestId: string,
    userId: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Get guest cart
        const guestCart = await db
            .select()
            .from(carts)
            .where(eq(carts.guestId, guestId))
            .limit(1);

        if (!guestCart.length) {
            return { success: true, message: "No guest cart to merge" };
        }

        // Get or create user cart
        let userCart = await db
            .select()
            .from(carts)
            .where(eq(carts.userId, userId))
            .limit(1);

        if (!userCart.length) {
            const newCart = await db
                .insert(carts)
                .values({ userId })
                .returning();
            userCart = newCart;
        }

        // Get guest cart items
        const guestItems = await db
            .select()
            .from(cartItems)
            .where(eq(cartItems.cartId, guestCart[0].id));

        // Merge items into user cart
        for (const item of guestItems) {
            // Check if item already exists in user cart
            const existing = await db
                .select()
                .from(cartItems)
                .where(
                    and(
                        eq(cartItems.cartId, userCart[0].id),
                        eq(cartItems.productVariantId, item.productVariantId)
                    )
                )
                .limit(1);

            if (existing.length > 0) {
                // Update quantity
                await db
                    .update(cartItems)
                    .set({ quantity: existing[0].quantity + item.quantity })
                    .where(eq(cartItems.id, existing[0].id));
            } else {
                // Insert new item
                await db.insert(cartItems).values({
                    cartId: userCart[0].id,
                    productVariantId: item.productVariantId,
                    quantity: item.quantity,
                });
            }
        }

        // Delete guest cart and items
        await db.delete(cartItems).where(eq(cartItems.cartId, guestCart[0].id));
        await db.delete(carts).where(eq(carts.id, guestCart[0].id));

        // Delete guest session
        await db.delete(guests).where(eq(guests.id, guestId));

        return { success: true, message: "Cart merged successfully" };
    } catch (error) {
        console.error("Error merging carts:", error);
        return { success: false, message: "Failed to merge carts" };
    }
}