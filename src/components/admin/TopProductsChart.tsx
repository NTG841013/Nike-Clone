// src/components/admin/TopProductsChart.tsx
import React from "react";
import type { TopProduct } from "@/lib/actions/admin/dashboard";

interface TopProductsChartProps {
    products: TopProduct[];
}

export default function TopProductsChart({ products }: TopProductsChartProps) {
    const maxRevenue = Math.max(...products.map((p) => p.revenue));

    return (
        <div className="rounded-xl border border-light-300 bg-light-100 p-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-heading-3 text-dark-900">Top Products</h2>
                <a href="/admin/products" className="text-body-medium text-dark-900 hover:underline">
                    View All →
                </a>
            </div>

            <div className="space-y-4">
                {products.map((product) => {
                    const widthPercent = (product.revenue / maxRevenue) * 100;

                    return (
                        <div key={product.id}>
                            <div className="mb-2 flex items-center justify-between">
                                <span className="text-body text-dark-900">{product.name}</span>
                                <span className="text-body-medium text-dark-900">
                  ${product.revenue.toLocaleString()}
                </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-light-200">
                                <div
                                    className="h-2 rounded-full bg-dark-900"
                                    style={{ width: `${widthPercent}%` }}
                                />
                            </div>
                            <p className="mt-1 text-caption text-dark-700">
                                {product.totalSold} units sold
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}