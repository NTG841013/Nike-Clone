// src/components/ProductSection.tsx
import React from "react";
import { Card } from "@/components";
import { db } from "@/lib/db";
import { products, productVariants, productImages } from "@/lib/db/schema";
import { eq, isNull, sql } from "drizzle-orm";

async function getFeaturedProducts() {
    // Get products with their variants and images
    const featuredProducts = await db
        .select({
            id: products.id,
            name: products.name,
            description: products.description,
            createdAt: products.createdAt,
        })
        .from(products)
        .where(eq(products.isPublished, true))
        .orderBy(products.createdAt)
        .limit(3);

    // Enrich with price and image data
    const enrichedProducts = await Promise.all(
        featuredProducts.map(async (product) => {
            // Get price range
            const variants = await db
                .select({
                    price: sql<number>`${productVariants.price}::numeric`,
                    salePrice: sql<number | null>`${productVariants.salePrice}::numeric`,
                })
                .from(productVariants)
                .where(eq(productVariants.productId, product.id));

            // Get primary image
            const image = await db
                .select({ url: productImages.url })
                .from(productImages)
                .where(eq(productImages.productId, product.id))
                .where(isNull(productImages.variantId))
                .orderBy(productImages.isPrimary, productImages.sortOrder)
                .limit(1);

            // Calculate price
            const prices = variants.map((v) =>
                v.salePrice ? v.salePrice : v.price
            );
            const minPrice = prices.length > 0 ? Math.min(...prices) : 0;

            // Get color count
            const colorCount = await db
                .select({ count: sql<number>`count(distinct ${productVariants.colorId})` })
                .from(productVariants)
                .where(eq(productVariants.productId, product.id));

            // Generate badge (you can customize this logic)
            let badge;
            if (Math.random() > 0.5) {
                badge = {
                    label: variants.some(v => v.salePrice) ? "Extra 20% off" : "Best Seller",
                    tone: variants.some(v => v.salePrice) ? "green" as const : "red" as const,
                };
            }

            return {
                id: product.id,
                name: product.name,
                category: "Men's Shoes", // You can get this from product.category relationship
                colors: Number(colorCount[0]?.count || 1),
                price: minPrice,
                image: image[0]?.url || "/shoes/shoe-1.jpg",
                badge,
            };
        })
    );

    return enrichedProducts;
}

export default async function ProductSection() {
    const featuredProducts = await getFeaturedProducts();

    return (
        <section className="py-16">
            <div className="mx-auto max-w-7xl">
                <h2 className="mb-8 text-lead font-medium text-dark-900">
                    Best of Air Max
                </h2>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featuredProducts.map((product) => (
                        <Card
                            key={product.id}
                            title={product.name}
                            subtitle={product.category}
                            meta={`${product.colors} Colour${product.colors > 1 ? 's' : ''}`}
                            imageSrc={product.image}
                            imageAlt={product.name}
                            price={product.price}
                            href={`/products/${product.id}`}
                            badge={product.badge}
                            className="transition-transform hover:scale-[1.02]"
                        />
                    ))}
                </div>

                {featuredProducts.length === 0 && (
                    <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                        <p className="text-lead text-dark-700">No featured products available</p>
                        <p className="mt-2 text-body text-dark-700">
                            Check back soon for our latest arrivals
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}