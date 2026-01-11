// src/components/admin/ProductsTable.tsx
"use client";

import React, { useState } from "react";
import { deleteProduct } from "@/lib/actions/admin/products";
import { getCurrentUser } from "@/lib/auth/actions";
import type { AdminProduct } from "@/lib/actions/admin/products";

interface ProductsTableProps {
    products: AdminProduct[];
    currentPage: number;
    totalPages: number;
}

export default function ProductsTable({ products, currentPage, totalPages }: ProductsTableProps) {
    const [deleting, setDeleting] = useState<string | null>(null);

    const handleDelete = async (productId: string, productName: string) => {
        if (!confirm(`Delete "${productName}"? This will also delete all variants and images.`)) {
            return;
        }

        setDeleting(productId);

        const user = await getCurrentUser();
        if (!user) return;

        const result = await deleteProduct(user.id, productId);

        if (result.success) {
            window.location.reload();
        } else {
            alert(result.message || "Failed to delete product");
            setDeleting(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-light-300 bg-light-100">
                <table className="w-full">
                    <thead>
                    <tr className="border-b border-light-300 text-left text-caption text-dark-700">
                        <th className="p-4">Product</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4">Price Range</th>
                        <th className="p-4">Variants</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {products.map((product) => (
                        <tr key={product.id} className="border-b border-light-300 hover:bg-light-200">
                            <td className="p-4">
                                <div className="flex items-center gap-3">
                                    {product.imageUrl ? (
                                        <img
                                            src={product.imageUrl}
                                            alt={product.name}
                                            className="h-12 w-12 rounded-lg object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-light-200">
                                            <svg className="h-6 w-6 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-body-medium text-dark-900">{product.name}</p>
                                        <p className="text-caption text-dark-700">
                                            {product.description.substring(0, 50)}...
                                        </p>
                                    </div>
                                </div>
                            </td>
                            <td className="p-4">
                  <span
                      className={`text-body-medium ${
                          product.totalStock < 10 ? "text-[--color-red]" : "text-dark-900"
                      }`}
                  >
                    {product.totalStock}
                  </span>
                            </td>
                            <td className="p-4">
                                <p className="text-body text-dark-900">
                                    ${product.minPrice.toFixed(2)}
                                    {product.minPrice !== product.maxPrice && ` - $${product.maxPrice.toFixed(2)}`}
                                </p>
                            </td>
                            <td className="p-4">
                                <p className="text-body text-dark-900">{product.variantCount}</p>
                            </td>
                            <td className="p-4">
                  <span
                      className={`rounded-full px-3 py-1 text-caption ${
                          product.isPublished
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                      }`}
                  >
                    {product.isPublished ? "Published" : "Draft"}
                  </span>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center gap-2">
                                    <a
                                        href={`/admin/products/${product.id}`}
                                        className="rounded-lg p-2 transition hover:bg-light-300"
                                        title="Edit"
                                    >
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                    </a>
                                    <button
                                        onClick={() => handleDelete(product.id, product.name)}
                                        disabled={deleting === product.id}
                                        className="rounded-lg p-2 text-[--color-red] transition hover:bg-red-50 disabled:opacity-50"
                                        title="Delete"
                                    >
                                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <a
                        href={`?page=${Math.max(1, currentPage - 1)}`}
                        className={`rounded-lg px-4 py-2 ${
                            currentPage === 1
                                ? "cursor-not-allowed opacity-50"
                                : "hover:bg-light-300"
                        }`}
                    >
                        Previous
                    </a>

                    <span className="px-4 py-2 text-body text-dark-900">
            Page {currentPage} of {totalPages}
          </span>

                    <a
                        href={`?page=${Math.min(totalPages, currentPage + 1)}`}
                        className={`rounded-lg px-4 py-2 ${
                            currentPage === totalPages
                                ? "cursor-not-allowed opacity-50"
                                : "hover:bg-light-300"
                        }`}
                    >
                        Next
                    </a>
                </div>
            )}
        </div>
    );
}
