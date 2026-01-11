// src/lib/actions/admin/products.ts
"use server";

import { db } from "@/lib/db";
import { products, productVariants, productImages } from "@/lib/db/schema";
import { eq, ilike, or, desc, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { logAdminActivity } from "./activity";
import { z } from "zod";

export type AdminProduct = {
    id: string;
    name: string;
    description: string;
    categoryId: string | null;
    brandId: string | null;
    genderId: string | null;
    isPublished: boolean;
    totalStock: number;
    minPrice: number;
    maxPrice: number;
    variantCount: number;
    imageUrl: string | null;
    createdAt: Date;
};

export async function getAdminProducts(
    search?: string,
    page: number = 1,
    limit: number = 20
): Promise<{ products: AdminProduct[]; totalCount: number }> {
    const offset = (page - 1) * limit;

    // Build where clause with better search
    let whereClause;
    if (search && search.trim()) {
        const searchPattern = `%${search.trim()}%`;
        whereClause = or(
            ilike(products.name, searchPattern),
            ilike(products.description, searchPattern),
            // Also search by SKU through variants
            sql`EXISTS (
                SELECT 1 FROM ${productVariants}
                WHERE ${productVariants.productId} = ${products.id}
                AND ${productVariants.sku} ILIKE ${searchPattern}
            )`
        );
    }

    // Get products
    const productsData = await db
        .select({
            id: products.id,
            name: products.name,
            description: products.description,
            categoryId: products.categoryId,
            brandId: products.brandId,
            genderId: products.genderId,
            isPublished: products.isPublished,
            createdAt: products.createdAt,
        })
        .from(products)
        .where(whereClause)
        .orderBy(desc(products.createdAt))
        .limit(limit)
        .offset(offset);

    // Rest of function remains the same...
    const enrichedProducts = await Promise.all(
        productsData.map(async (product) => {
            const variantData = await db
                .select({
                    totalStock: sql<number>`SUM(${productVariants.inStock})`,
                    variantCount: sql<number>`COUNT(*)`,
                    minPrice: sql<number>`MIN(CAST(${productVariants.price} AS NUMERIC))`,
                    maxPrice: sql<number>`MAX(CAST(${productVariants.price} AS NUMERIC))`,
                })
                .from(productVariants)
                .where(eq(productVariants.productId, product.id));

            const image = await db
                .select({ url: productImages.url })
                .from(productImages)
                .where(eq(productImages.productId, product.id))
                .orderBy(productImages.isPrimary, productImages.sortOrder)
                .limit(1);

            return {
                ...product,
                totalStock: Number(variantData[0]?.totalStock || 0),
                minPrice: Number(variantData[0]?.minPrice || 0),
                maxPrice: Number(variantData[0]?.maxPrice || 0),
                variantCount: Number(variantData[0]?.variantCount || 0),
                imageUrl: image[0]?.url || null,
            };
        })
    );

    const countResult = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(products)
        .where(whereClause);

    return {
        products: enrichedProducts,
        totalCount: Number(countResult[0]?.count || 0),
    };
}

const productSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().min(1, "Description is required"),
    categoryId: z.string().uuid().nullable(),
    brandId: z.string().uuid().nullable(),
    genderId: z.string().uuid().nullable(),
    isPublished: z.boolean(),
});

export async function createProduct(
    adminId: string,
    data: z.infer<typeof productSchema>
): Promise<{ success: boolean; productId?: string; message?: string }> {
    try {
        const validated = productSchema.parse(data);

        const newProduct = await db
            .insert(products)
            .values(validated)
            .returning();

        await logAdminActivity(
            adminId,
            "create_product",
            "product",
            newProduct[0].id,
            { name: validated.name }
        );

        revalidatePath("/admin/products");
        return { success: true, productId: newProduct[0].id };
    } catch (error) {
        console.error("Create product error:", error);
        return { success: false, message: "Failed to create product" };
    }
}

export async function updateProduct(
    adminId: string,
    productId: string,
    data: Partial<z.infer<typeof productSchema>>
): Promise<{ success: boolean; message?: string }> {
    try {
        await db
            .update(products)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(products.id, productId));

        await logAdminActivity(adminId, "update_product", "product", productId, data);

        revalidatePath("/admin/products");
        revalidatePath(`/products/${productId}`);
        return { success: true };
    } catch (error) {
        console.error("Update product error:", error);
        return { success: false, message: "Failed to update product" };
    }
}

export async function deleteProduct(
    adminId: string,
    productId: string
): Promise<{ success: boolean; message?: string }> {
    try {
        await db.delete(products).where(eq(products.id, productId));

        await logAdminActivity(adminId, "delete_product", "product", productId);

        revalidatePath("/admin/products");
        return { success: true };
    } catch (error) {
        console.error("Delete product error:", error);
        return { success: false, message: "Failed to delete product" };
    }
}

const variantSchema = z.object({
    sku: z.string().min(1, "SKU is required"),
    price: z.number().positive("Price must be positive"),
    salePrice: z.number().positive().nullable(),
    colorId: z.string().uuid("Color is required"),
    sizeId: z.string().uuid("Size is required"),
    inStock: z.number().int().nonnegative("Stock must be non-negative"),
    weight: z.number().positive().nullable(),
});

export async function createVariant(
    adminId: string,
    productId: string,
    data: z.infer<typeof variantSchema>
): Promise<{ success: boolean; variantId?: string; message?: string }> {
    try {
        const validated = variantSchema.parse(data);

        const newVariant = await db
            .insert(productVariants)
            .values({
                productId,
                sku: validated.sku,
                price: validated.price.toFixed(2),
                salePrice: validated.salePrice?.toFixed(2) || null,
                colorId: validated.colorId,
                sizeId: validated.sizeId,
                inStock: validated.inStock,
                weight: validated.weight,
            })
            .returning();

        await logAdminActivity(
            adminId,
            "create_variant",
            "variant",
            newVariant[0].id,
            { productId, sku: validated.sku }
        );

        revalidatePath("/admin/products");
        revalidatePath(`/products/${productId}`);
        return { success: true, variantId: newVariant[0].id };
    } catch (error) {
        console.error("Create variant error:", error);
        return { success: false, message: "Failed to create variant" };
    }
}

export async function updateVariantStock(
    adminId: string,
    variantId: string,
    newStock: number
): Promise<{ success: boolean; message?: string }> {
    try {
        await db
            .update(productVariants)
            .set({ inStock: newStock })
            .where(eq(productVariants.id, variantId));

        await logAdminActivity(
            adminId,
            "update_stock",
            "variant",
            variantId,
            { newStock }
        );

        revalidatePath("/admin/products");
        revalidatePath("/admin/inventory");
        return { success: true };
    } catch (error) {
        console.error("Update stock error:", error);
        return { success: false, message: "Failed to update stock" };
    }
}

export async function bulkUpdateStock(
    adminId: string,
    updates: { variantId: string; stock: number }[]
): Promise<{ success: boolean; message?: string }> {
    try {
        for (const update of updates) {
            await db
                .update(productVariants)
                .set({ inStock: update.stock })
                .where(eq(productVariants.id, update.variantId));
        }

        await logAdminActivity(
            adminId,
            "bulk_update_stock",
            "variant",
            null,
            { count: updates.length }
        );

        revalidatePath("/admin/inventory");
        return { success: true };
    } catch (error) {
        console.error("Bulk update error:", error);
        return { success: false, message: "Failed to bulk update stock" };
    }
}