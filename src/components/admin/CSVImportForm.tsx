// src/components/admin/CSVImportForm.tsx
"use client";

import React, { useState } from "react";
import Papa from "papaparse";
import { importProductsFromCSV } from "@/lib/actions/admin/import";
import { getCurrentUser } from "@/lib/auth/actions";

export default function CSVImportForm() {
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [result, setResult] = useState<{ imported: number; errors: string[] } | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setResult(null);
        }
    };

    const handleImport = async () => {
        if (!file) return;

        setIsProcessing(true);
        setResult(null);

        try {
            const user = await getCurrentUser();
            if (!user) {
                alert("You must be logged in");
                return;
            }

            // Parse CSV
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: async (results) => {
                    const csvData = results.data as any[];

                    // Import products
                    const importResult = await importProductsFromCSV(user.id, csvData);
                    setResult(importResult);
                    setIsProcessing(false);
                },
                error: (error) => {
                    alert(`Failed to parse CSV: ${error.message}`);
                    setIsProcessing(false);
                },
            });
        } catch (error) {
            console.error("Import error:", error);
            alert("Failed to import products");
            setIsProcessing(false);
        }
    };

    return (
        <div className="rounded-xl border border-light-300 bg-light-100 p-6">
            <div className="space-y-4">
                <div>
                    <label className="mb-2 block text-caption text-dark-900">
                        Select CSV or Excel File
                    </label>
                    <input
                        type="file"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleFileChange}
                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                    />
                </div>

                {file && (
                    <div className="rounded-lg bg-blue-50 p-4">
                        <p className="text-body text-blue-900">
                            Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
                        </p>
                    </div>
                )}

                {result && (
                    <div className={`rounded-lg p-4 ${result.errors.length > 0 ? "bg-orange-50" : "bg-green-50"}`}>
                        <p className="text-body-medium text-dark-900">
                            Successfully imported {result.imported} products
                        </p>
                        {result.errors.length > 0 && (
                            <div className="mt-2">
                                <p className="text-body-medium text-[--color-red]">
                                    {result.errors.length} errors:
                                </p>
                                <ul className="mt-2 max-h-40 overflow-y-auto text-caption text-dark-700">
                                    {result.errors.map((error, i) => (
                                        <li key={i}>• {error}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                <button
                    onClick={handleImport}
                    disabled={!file || isProcessing}
                    className="w-full rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isProcessing ? "Importing..." : "Import Products"}
                </button>
            </div>
        </div>
    );
}
