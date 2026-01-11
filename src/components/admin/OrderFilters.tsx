// src/components/admin/OrderFilters.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter } from "lucide-react";

interface OrderFiltersProps {
    currentStatus?: string;
    currentSearch?: string;
}

export default function OrderFilters({ currentStatus, currentSearch }: OrderFiltersProps) {
    const router = useRouter();
    const [search, setSearch] = useState(currentSearch || "");
    const [status, setStatus] = useState(currentStatus || "");

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (status) params.set("status", status);
        router.push(`/admin/orders?${params.toString()}`);
    };

    const handleClear = () => {
        setSearch("");
        setStatus("");
        router.push("/admin/orders");
    };

    return (
        <form onSubmit={handleFilter} className="rounded-xl border border-light-300 bg-light-100 p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                {/* Search */}
                <div className="md:col-span-2">
                    <label className="mb-2 block text-caption text-dark-900">
                        Search Orders
                    </label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-500" />
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Order #, customer name, email..."
                            className="w-full rounded-xl border border-light-300 bg-light-200 py-3 pl-10 pr-4 text-body focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        />
                    </div>
                </div>

                {/* Status Filter */}
                <div>
                    <label className="mb-2 block text-caption text-dark-900">
                        Status
                    </label>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="paid">Paid</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                {/* Actions */}
                <div className="flex items-end gap-2">
                    <button
                        type="submit"
                        className="flex-1 rounded-full bg-dark-900 px-4 py-3 text-body-medium text-light-100 transition hover:opacity-90"
                    >
                        <Filter className="inline h-4 w-4 mr-2" />
                        Filter
                    </button>
                    <button
                        type="button"
                        onClick={handleClear}
                        className="rounded-full border border-light-300 px-4 py-3 text-body-medium text-dark-900 transition hover:border-dark-500"
                    >
                        Clear
                    </button>
                </div>
            </div>
        </form>
    );
}