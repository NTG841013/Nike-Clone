import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components";
import { db } from "@/lib/db";
import { collections, productCollections, products, productVariants, productImages } from "@/lib/db/schema";
import { eq, isNull, sql } from "drizzle-orm";

async function getCollection(slug: string) {
    const collection = await db
        .select()
        .from(collections)
        .where(eq(collections.slug, slug))
        .limit(1);

    if (!collection.length) return null;

    // Get products in collection
    const collectionProducts = await db
        .select({
            productId: products.id,
            productName: products.name,
            categoryId: products.categoryId,
        })
        .from(productCollections)
        .innerJoin(products, eq(products.id, productCollections.productId))
        .where(eq(productCollections.collectionId, collection[0].id));

    // Enrich products with pricing and images
    const enrichedProducts = await Promise.all(
        collectionProducts.map(async (product) => {
            // Get price range
            const prices = await db
                .select({
                    price: sql<number>`${productVariants.price}::numeric`,
                    salePrice: sql<number | null>`${productVariants.salePrice}::numeric`,
                })
                .from(productVariants)
                .where(eq(productVariants.productId, product.productId));

            const allPrices = prices.map((p) =>
                p.salePrice ? p.salePrice : p.price
            );
            const minPrice = allPrices.length > 0 ? Math.min(...allPrices) : null;
            const maxPrice = allPrices.length > 0 ? Math.max(...allPrices) : null;

            // Get primary image
            const image = await db
                .select({ url: productImages.url })
                .from(productImages)
                .where(
                    eq(productImages.productId, product.productId)
                )
                .orderBy(productImages.isPrimary, productImages.sortOrder)
                .limit(1);

            return {
                id: product.productId,
                name: product.productName,
                minPrice,
                maxPrice,
                imageUrl: image[0]?.url || "/shoes/shoe-1.jpg",
            };
        })
    );

    return {
        ...collection[0],
        products: enrichedProducts,
    };
}

export default async function CollectionPage({
                                                 params,
                                             }: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const collection = await getCollection(slug);

    if (!collection) {
        notFound();
    }

    return (
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Breadcrumbs */}
            <nav className="py-4 text-caption text-dark-700">
                <Link href="/" className="hover:underline">
                    Home
                </Link>{" "}
                /{" "}
                <Link href="/collections" className="hover:underline">
                    Collections
                </Link>{" "}
                / <span className="text-dark-900">{collection.name}</span>
            </nav>

            {/* Collection Header */}
            <header className="mb-8 border-b border-light-300 pb-8">
                <h1 className="mb-2 text-heading-1 text-dark-900">{collection.name}</h1>
                <p className="text-lead text-dark-700">
                    {collection.products.length}{" "}
                    {collection.products.length === 1 ? "product" : "products"}
                </p>
            </header>

            {/* Products Grid */}
            {collection.products.length > 0 ? (
                <section className="grid grid-cols-1 gap-6 pb-12 sm:grid-cols-2 lg:grid-cols-3">
                    {collection.products.map((product) => {
                        const price =
                            product.minPrice !== null && product.maxPrice !== null && product.minPrice !== product.maxPrice
                                ? `$${product.minPrice.toFixed(2)} - $${product.maxPrice.toFixed(2)}`
                                : product.minPrice !== null
                                    ? product.minPrice
                                    : undefined;

                        return (
                            <Card
                                key={product.id}
                                title={product.name}
                                imageSrc={product.imageUrl}
                                price={price}
                                href={`/products/${product.id}`}
                            />
                        );
                    })}
                </section>
            ) : (
                <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                    <p className="text-lead text-dark-700">No products in this collection yet</p>
                    <p className="mt-2 text-body text-dark-700">
                        Check back soon for new arrivals
                    </p>
                    <Link
                        href="/collections"
                        className="mt-6 inline-block rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90"
                    >
                        View All Collections
                    </Link>
                </div>
            )}
        </main>
    );
}