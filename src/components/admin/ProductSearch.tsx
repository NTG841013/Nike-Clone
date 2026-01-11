// src/components/admin/ProductSearch.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductSearch({ defaultValue = "" }: { defaultValue?: string }) {
    const router = useRouter();
    const [search, setSearch] = useState(defaultValue);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        router.push(`/admin/products?${params.toString()}`);
    };

    return (
        <form onSubmit={handleSearch} className="flex gap-3">
            <div className="relative flex-1">
                <svg
                    className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                </svg>
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full rounded-full border border-light-300 bg-light-200 py-3 pl-12 pr-4 text-body focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                />
            </div>
            <button
                type="submit"
                className="rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90"
            >
                Search
            </button>
        </form>
    );
}
