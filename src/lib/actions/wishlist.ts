"use server";

import { db } from "@/lib/db";
import { wishlists, products, productVariants, productImages, colors } from "@/lib/db/schema";
import { eq, and, isNull, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type WishlistItem = {
    id: string;
    productId: string;
    productName: string;
    price: string;
    imageUrl: string | null;
    category: string | null;
    colorCount: number;
    badge?: {
        label: string;
        tone: "red" | "green" | "orange";
    };
};

export async function getUserWishlist(userId: string): Promise<WishlistItem[]> {
    try {
        const wishlistItems = await db
            .select({
                wishlistId: wishlists.id,
                productId: products.id,
                productName: products.name,
            })
            .from(wishlists)
            .innerJoin(products, eq(products.id, wishlists.productId))
            .where(eq(wishlists.userId, userId))
            .orderBy(wishlists.addedAt);

        // Enrich with additional product data
        const enrichedItems = await Promise.all(
            wishlistItems.map(async (item) => {
                // Get price range
                const variants = await db
                    .select({
                        price: productVariants.price,
                        salePrice: productVariants.salePrice,
                    })
                    .from(productVariants)
                    .where(eq(productVariants.productId, item.productId));

                const prices = variants.map((v) =>
                    v.salePrice ? Number(v.salePrice) : Number(v.price)
                );
                const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

                // Get primary image
                const image = await db
                    .select({ url: productImages.url })
                    .from(productImages)
                    .where(
                        and(
                            eq(productImages.productId, item.productId),
                            isNull(productImages.variantId)
                        )
                    )
                    .orderBy(productImages.isPrimary, productImages.sortOrder)
                    .limit(1);

                // Get color count
                const colorCount = await db
                    .select({ count: sql<number>`count(distinct ${productVariants.colorId})` })
                    .from(productVariants)
                    .where(eq(productVariants.productId, item.productId));

                // Generate random badge for demo (in production, this would come from product data)
                const badges = [
                    { label: "Extra 20% off", tone: "green" as const },
                    { label: "Best Seller", tone: "red" as const },
                    { label: "Extra 10% off", tone: "green" as const },
                ];
                const badge = Math.random() > 0.3 ? badges[Math.floor(Math.random() * badges.length)] : undefined;

                return {
                    id: item.wishlistId,
                    productId: item.productId,
                    productName: item.productName,
                    price: minPrice.toFixed(2),
                    imageUrl: image[0]?.url || null,
                    category: "Men's Shoes", // TODO: Get from product category
                    colorCount: Number(colorCount[0]?.count || 1),
                    badge,
                };
            })
        );

        return enrichedItems;
    } catch (error) {
        console.error("Error fetching wishlist:", error);
        return [];
    }
}

export async function addToWishlist(
    userId: string,
    productId: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Check if already in wishlist
        const existing = await db
            .select()
            .from(wishlists)
            .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
            .limit(1);

        if (existing.length > 0) {
            return { success: false, message: "Already in wishlist" };
        }

        await db.insert(wishlists).values({
            userId,
            productId,
        });

        revalidatePath("/account");
        return { success: true };
    } catch (error) {
        console.error("Error adding to wishlist:", error);
        return { success: false, message: "Failed to add to wishlist" };
    }
}

export async function removeFromWishlist(wishlistId: string): Promise<{ success: boolean; message?: string }> {
    try {
        await db.delete(wishlists).where(eq(wishlists.id, wishlistId));

        revalidatePath("/account");
        return { success: true };
    } catch (error) {
        console.error("Error removing from wishlist:", error);
        return { success: false, message: "Failed to remove from wishlist" };
    }
}

export async function isInWishlist(userId: string, productId: string): Promise<boolean> {
    try {
        const result = await db
            .select()
            .from(wishlists)
            .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
            .limit(1);

        return result.length > 0;
    } catch (error) {
        console.error("Error checking wishlist:", error);
        return false;
    }
}

export async function getWishlistId(userId: string, productId: string): Promise<string | null> {
    try {
        const result = await db
            .select({ id: wishlists.id })
            .from(wishlists)
            .where(and(eq(wishlists.userId, userId), eq(wishlists.productId, productId)))
            .limit(1);

        return result.length > 0 ? result[0].id : null;
    } catch (error) {
        console.error("Error getting wishlist ID:", error);
        return null;
    }
}