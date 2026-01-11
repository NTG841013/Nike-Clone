// src/lib/actions/admin/import.ts
"use server";

import { db } from "@/lib/db";
import { products, productVariants, colors, sizes, brands, categories, genders } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { logAdminActivity } from "./activity";

type CSVRow = {
    name: string;
    description: string;
    brand: string;
    category: string;
    gender: string;
    sku: string;
    price: string;
    salePrice?: string;
    color: string;
    size: string;
    stock: string;
};

export async function importProductsFromCSV(
    adminId: string,
    csvData: CSVRow[]
): Promise<{ success: boolean; imported: number; errors: string[] }> {
    const errors: string[] = [];
    let imported = 0;

    try {
        for (let i = 0; i < csvData.length; i++) {
            const row = csvData[i];
            const lineNum = i + 2; // +2 for header and 1-based indexing

            try {
                // Validate required fields
                if (!row.name || !row.description || !row.sku) {
                    errors.push(`Line ${lineNum}: Missing required fields`);
                    continue;
                }

                // Find or create brand
                let brand = await db.select().from(brands).where(eq(brands.name, row.brand)).limit(1);
                if (!brand.length && row.brand) {
                    const newBrand = await db.insert(brands).values({
                        name: row.brand,
                        slug: row.brand.toLowerCase().replace(/\s+/g, '-'),
                    }).returning();
                    brand = newBrand;
                }

                // Find or create category
                let category = await db.select().from(categories).where(eq(categories.name, row.category)).limit(1);
                if (!category.length && row.category) {
                    const newCat = await db.insert(categories).values({
                        name: row.category,
                        slug: row.category.toLowerCase().replace(/\s+/g, '-'),
                    }).returning();
                    category = newCat;
                }

                // Find gender
                let gender = await db.select().from(genders).where(eq(genders.label, row.gender)).limit(1);

                // Find or create product
                let product = await db.select().from(products).where(eq(products.name, row.name)).limit(1);
                if (!product.length) {
                    const newProduct = await db.insert(products).values({
                        name: row.name,
                        description: row.description,
                        brandId: brand[0]?.id || null,
                        categoryId: category[0]?.id || null,
                        genderId: gender[0]?.id || null,
                        isPublished: true,
                    }).returning();
                    product = newProduct;
                }

                // Find color and size
                const color = await db.select().from(colors).where(eq(colors.name, row.color)).limit(1);
                const size = await db.select().from(sizes).where(eq(sizes.name, row.size)).limit(1);

                if (!color.length) {
                    errors.push(`Line ${lineNum}: Color "${row.color}" not found`);
                    continue;
                }
                if (!size.length) {
                    errors.push(`Line ${lineNum}: Size "${row.size}" not found`);
                    continue;
                }

                // Check if variant exists
                const existingVariant = await db
                    .select()
                    .from(productVariants)
                    .where(eq(productVariants.sku, row.sku))
                    .limit(1);

                if (existingVariant.length) {
                    // Update existing variant
                    await db
                        .update(productVariants)
                        .set({
                            price: parseFloat(row.price).toFixed(2),
                            salePrice: row.salePrice ? parseFloat(row.salePrice).toFixed(2) : null,
                            inStock: parseInt(row.stock),
                        })
                        .where(eq(productVariants.sku, row.sku));
                } else {
                    // Create new variant
                    await db.insert(productVariants).values({
                        productId: product[0].id,
                        sku: row.sku,
                        price: parseFloat(row.price).toFixed(2),
                        salePrice: row.salePrice ? parseFloat(row.salePrice).toFixed(2) : null,
                        colorId: color[0].id,
                        sizeId: size[0].id,
                        inStock: parseInt(row.stock),
                    });
                }

                imported++;
            } catch (error) {
                errors.push(`Line ${lineNum}: ${error instanceof Error ? error.message : 'Unknown error'}`);
            }
        }

        await logAdminActivity(
            adminId,
            "import_products",
            "product",
            null,
            { imported, errors: errors.length }
        );

        return { success: true, imported, errors };
    } catch (error) {
        console.error("Import error:", error);
        return { success: false, imported: 0, errors: ["Import failed"] };
    }
}
