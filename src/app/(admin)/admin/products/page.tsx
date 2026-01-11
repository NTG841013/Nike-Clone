// src/app/(admin)/admin/products/page.tsx
import React from "react";
import { getAdminProducts } from "@/lib/actions/admin/products";
import ProductsTable from "@/components/admin/ProductsTable";
import ProductSearch from "@/components/admin/ProductSearch";

export default async function AdminProductsPage({
                                                    searchParams,
                                                }: {
    searchParams: Promise<{ search?: string; page?: string }>;
}) {
    const params = await searchParams;
    const search = params.search || "";
    const page = parseInt(params.page || "1");

    const { products, totalCount } = await getAdminProducts(search, page, 20);
    const totalPages = Math.ceil(totalCount / 20);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-heading-2 text-dark-900">Products</h1>
                    <p className="text-body text-dark-700">{totalCount} products total</p>
                </div>
                <div className="flex gap-3">
                    <a
                        href="/admin/products/import"
                        className="rounded-full border border-light-300 px-6 py-3 text-body-medium text-dark-900 transition hover:border-dark-500"
                    >
                        Import CSV
                    </a>
                    <a
                        href="/admin/products/new"
                        className="rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90"
                    >
                        Add Product
                    </a>
                </div>
            </div>

            <ProductSearch defaultValue={search} />

            <ProductsTable products={products} currentPage={page} totalPages={totalPages} />
        </div>
    );
}