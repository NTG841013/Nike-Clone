// src/app/(admin)/admin/products/import/page.tsx
import React from "react";
import CSVImportForm from "@/components/admin/CSVImportForm";

export default function ImportProductsPage() {
    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <h1 className="text-heading-2 text-dark-900">Import Products</h1>
                <p className="text-body text-dark-700">
                    Upload a CSV or Excel file to bulk import products
                </p>
            </div>

            <CSVImportForm />

            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <h3 className="mb-4 text-body-medium text-dark-900">CSV Format Requirements</h3>
                <ul className="space-y-2 text-body text-dark-700">
                    <li>• Required columns: name, description, sku, price, color, size, stock</li>
                    <li>• Optional columns: brand, category, gender, salePrice</li>
                    <li>• Colors and sizes must already exist in the database</li>
                    <li>• Duplicate product names will use existing product</li>
                    <li>• Duplicate SKUs will update existing variant</li>
                </ul>

                <div className="mt-4">
                    <a
                        href="/templates/products_template.csv"
                        download
                        className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-body-medium text-dark-900 transition hover:border-dark-500"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Download Template
                    </a>
                </div>
            </div>
        </div>
    );
}