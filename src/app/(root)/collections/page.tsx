// src/app/(root)/collections/page.tsx
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { collections, productCollections, products, productImages } from "@/lib/db/schema";
import { eq, isNull, count } from "drizzle-orm";

async function getCollections() {
    const allCollections = await db
        .select({
            id: collections.id,
            name: collections.name,
            slug: collections.slug,
            createdAt: collections.createdAt,
        })
        .from(collections)
        .orderBy(collections.createdAt);

    // Get product count and first image for each collection
    const enrichedCollections = await Promise.all(
        allCollections.map(async (collection) => {
            // Get product count
            const productCount = await db
                .select({ count: count() })
                .from(productCollections)
                .where(eq(productCollections.collectionId, collection.id));

            // Get first product image
            const firstProduct = await db
                .select({
                    productId: products.id,
                })
                .from(productCollections)
                .innerJoin(products, eq(products.id, productCollections.productId))
                .where(eq(productCollections.collectionId, collection.id))
                .limit(1);

            let imageUrl = "/shoes/shoe-1.jpg"; // Default fallback

            if (firstProduct.length > 0) {
                const image = await db
                    .select({ url: productImages.url })
                    .from(productImages)
                    .where(
                        eq(productImages.productId, firstProduct[0].productId)
                    )
                    .orderBy(productImages.isPrimary, productImages.sortOrder)
                    .limit(1);

                if (image.length > 0) {
                    imageUrl = image[0].url;
                }
            }

            return {
                ...collection,
                productCount: productCount[0]?.count || 0,
                imageUrl,
            };
        })
    );

    return enrichedCollections;
}

export default async function CollectionsPage() {
    const collections = await getCollections();

    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            {/* Hero Section */}
            <section className="mb-12 text-center">
                <h1 className="mb-4 text-heading-1 text-dark-900">Collections</h1>
                <p className="mx-auto max-w-2xl text-lead text-dark-700">
                    Discover our curated collections featuring the latest styles and timeless classics
                </p>
            </section>

            {/* Collections Grid */}
            <section className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {collections.map((collection) => (
                    <Link
                        key={collection.id}
                        href={`/collections/${collection.slug}`}
                        className="group relative overflow-hidden rounded-xl bg-light-100 ring-1 ring-light-300 transition-all hover:ring-dark-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-dark-500]"
                    >
                        {/* Collection Image */}
                        <div className="relative aspect-[4/3] overflow-hidden bg-light-200">
                            <Image
                                src={collection.imageUrl}
                                alt={collection.name}
                                fill
                                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 via-dark-900/40 to-transparent" />

                            {/* Collection Info Overlay - Fixed positioning */}
                            <div className="absolute inset-x-0 bottom-0 p-6 text-light-100">
                                <h2 className="mb-2 text-2xl font-bold leading-tight sm:text-3xl">
                                    {collection.name}
                                </h2>
                                <p className="text-sm sm:text-base">
                                    {collection.productCount} {collection.productCount === 1 ? "Product" : "Products"}
                                </p>
                            </div>
                        </div>

                        {/* Hover Effect - Separate layer */}
                        <div className="absolute inset-0 flex items-center justify-center bg-dark-900/0 opacity-0 transition-all duration-300 group-hover:bg-dark-900/10 group-hover:opacity-100">
                            <span className="translate-y-4 rounded-full bg-light-100 px-6 py-3 text-body-medium text-dark-900 shadow-lg transition-all duration-300 group-hover:translate-y-0">
                                View Collection →
                            </span>
                        </div>
                    </Link>
                ))}
            </section>

            {/* Empty State */}
            {collections.length === 0 && (
                <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                    <p className="text-lead text-dark-700">No collections available yet</p>
                    <p className="mt-2 text-body text-dark-700">
                        Check back soon for our latest curated collections
                    </p>
                    <Link
                        href="/products"
                        className="mt-6 inline-block rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90"
                    >
                        Browse All Products
                    </Link>
                </div>
            )}

            {/* Featured Section */}
            {collections.length > 0 && (
                <section className="mt-16 rounded-xl bg-dark-900 p-8 text-light-100 md:p-12">
                    <div className="mx-auto max-w-3xl text-center">
                        <h2 className="mb-4 text-heading-2">Stay Updated</h2>
                        <p className="mb-6 text-lead text-light-300">
                            Be the first to know about new collections and exclusive releases
                        </p>
                        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex-1 rounded-full border border-light-300 bg-light-100 px-6 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-light-100/20 sm:max-w-sm"
                            />
                            <button className="rounded-full bg-light-100 px-8 py-3 text-body-medium text-dark-900 transition hover:bg-light-200">
                                Subscribe
                            </button>
                        </div>
                    </div>
                </section>
            )}
        </main>
    );
}