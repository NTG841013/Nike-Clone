// src/app/(admin)/admin/customers/page.tsx
import React from "react";
import { getAdminCustomers } from "@/lib/actions/admin/customers";
import CustomersTable from "@/components/admin/CustomersTable";
import CustomerSearch from "@/components/admin/CustomerSearch";

export default async function AdminCustomersPage({
                                                     searchParams,
                                                 }: {
    searchParams: Promise<{ search?: string; page?: string }>;
}) {
    const params = await searchParams;
    const search = params.search;
    const page = parseInt(params.page || "1");

    const { customers, totalCount, stats } = await getAdminCustomers({
        search,
        page,
        limit: 20,
    });

    const totalPages = Math.ceil(totalCount / 20);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-heading-2 text-dark-900">Customers</h1>
                    <p className="text-body text-dark-700">
                        Manage customer accounts and support
                    </p>
                </div>
                <a
                    href="/admin/support"
                    className="rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90"
                >
                    View Support Tickets
                </a>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Total Customers</p>
                    <p className="text-heading-2 text-dark-900">{stats.total}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Active This Month</p>
                    <p className="text-heading-2 text-[--color-green]">{stats.activeThisMonth}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Total Orders</p>
                    <p className="text-heading-2 text-dark-900">{stats.totalOrders}</p>
                </div>
            </div>

            {/* Search */}
            <CustomerSearch defaultValue={search} />

            {/* Table */}
            <CustomersTable
                customers={customers}
                currentPage={page}
                totalPages={totalPages}
            />
        </div>
    );
}