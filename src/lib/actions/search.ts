"use server";

import { db } from "@/lib/db";
import { products, productVariants, productImages, genders } from "@/lib/db/schema";
import { eq, ilike, or, sql, isNull, desc } from "drizzle-orm";

export async function searchProducts(query: string) {
    try {
        if (!query || query.trim().length < 2) {
            return [];
        }

        const searchTerm = `%${query.trim()}%`;

        // Search products by name or description
        const results = await db
            .select({
                id: products.id,
                name: products.name,
                description: products.description,
                genderId: products.genderId,
            })
            .from(products)
            .where(
                or(
                    ilike(products.name, searchTerm),
                    ilike(products.description, searchTerm)
                )
            )
            .where(eq(products.isPublished, true))
            .limit(10);

        // Enrich with price, image, and category
        const enrichedResults = await Promise.all(
            results.map(async (product) => {
                // Get min price
                const variants = await db
                    .select({
                        price: sql<number>`${productVariants.price}::numeric`,
                        salePrice: sql<number | null>`${productVariants.salePrice}::numeric`,
                    })
                    .from(productVariants)
                    .where(eq(productVariants.productId, product.id));

                const prices = variants.map((v) =>
                    v.salePrice ? v.salePrice : v.price
                );
                const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

                // Get primary image
                const image = await db
                    .select({ url: productImages.url })
                    .from(productImages)
                    .where(eq(productImages.productId, product.id))
                    .where(isNull(productImages.variantId))
                    .orderBy(productImages.isPrimary, productImages.sortOrder)
                    .limit(1);

                // Get gender label
                let category = "Shoes";
                if (product.genderId) {
                    const gender = await db
                        .select({ label: genders.label })
                        .from(genders)
                        .where(eq(genders.id, product.genderId))
                        .limit(1);

                    if (gender.length > 0) {
                        category = `${gender[0].label}'s Shoes`;
                    }
                }

                return {
                    id: product.id,
                    name: product.name,
                    imageUrl: image[0]?.url || null,
                    price: minPrice,
                    category,
                };
            })
        );

        return enrichedResults;
    } catch (error) {
        console.error("Error searching products:", error);
        return [];
    }
}

/**
 * Get trending products (most recently created or best sellers)
 * For now, we'll use recently created products
 */
export async function getTrendingProducts() {
    try {
        const trending = await db
            .select({
                id: products.id,
                name: products.name,
                createdAt: products.createdAt,
            })
            .from(products)
            .where(eq(products.isPublished, true))
            .orderBy(desc(products.createdAt))
            .limit(6);

        // Enrich with price and image
        const enrichedTrending = await Promise.all(
            trending.map(async (product) => {
                // Get min price
                const variants = await db
                    .select({
                        price: sql<number>`${productVariants.price}::numeric`,
                        salePrice: sql<number | null>`${productVariants.salePrice}::numeric`,
                    })
                    .from(productVariants)
                    .where(eq(productVariants.productId, product.id));

                const prices = variants.map((v) =>
                    v.salePrice ? v.salePrice : v.price
                );
                const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

                // Get primary image
                const image = await db
                    .select({ url: productImages.url })
                    .from(productImages)
                    .where(eq(productImages.productId, product.id))
                    .where(isNull(productImages.variantId))
                    .orderBy(productImages.isPrimary, productImages.sortOrder)
                    .limit(1);

                return {
                    id: product.id,
                    name: product.name,
                    imageUrl: image[0]?.url || null,
                    price: minPrice,
                };
            })
        );

        return enrichedTrending;
    } catch (error) {
        console.error("Error fetching trending products:", error);
        return [];
    }
}