// src/app/(admin)/admin/products/[id]/page.tsx
import React from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { products, productVariants, productImages, brands, categories, genders, colors, sizes } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ProductEditForm from "@/components/admin/ProductEditForm";

async function getProductForEdit(productId: string) {
    try {
        // Get product with all relations
        const product = await db.query.products.findFirst({
            where: eq(products.id, productId),
            with: {
                brand: true,
                category: true,
                gender: true,
            },
        });

        if (!product) return null;

        // Get all variants with their color and size info
        const variants = await db.query.productVariants.findMany({
            where: eq(productVariants.productId, productId),
            with: {
                color: true,
                size: true,
            },
        });

        // Get all images
        const images = await db.query.productImages.findMany({
            where: eq(productImages.productId, productId),
            orderBy: (images, { asc }) => [asc(images.sortOrder)],
        });

        return {
            product,
            variants,
            images,
        };
    } catch (error) {
        console.error("Error fetching product:", error);
        return null;
    }
}

async function getFilterOptions() {
    const [allBrands, allCategories, allGenders, allColors, allSizes] = await Promise.all([
        db.select().from(brands),
        db.select().from(categories),
        db.select().from(genders),
        db.select().from(colors),
        db.select().from(sizes).orderBy(sizes.sortOrder),
    ]);

    return { allBrands, allCategories, allGenders, allColors, allSizes };
}

export default async function ProductEditPage({
                                                  params,
                                              }: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const [productData, filterOptions] = await Promise.all([
        getProductForEdit(id),
        getFilterOptions(),
    ]);

    if (!productData) {
        notFound();
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-heading-2 text-dark-900">Edit Product</h1>
                    <p className="text-body text-dark-700">
                        Update product details, variants, and images
                    </p>
                </div>
                <a
                    href="/admin/products"
                    className="rounded-full border border-light-300 px-6 py-3 text-body-medium text-dark-900 transition hover:border-dark-500"
                >
                    Back to Products
                </a>
            </div>

            <ProductEditForm
                product={productData.product}
                variants={productData.variants}
                images={productData.images}
                filterOptions={filterOptions}
            />
        </div>
    );
}