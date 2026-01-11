// src/app/(admin)/admin/orders/page.tsx
import React from "react";
import { getAdminOrders } from "@/lib/actions/admin/orders";
import OrdersTable from "@/components/admin/OrdersTable";
import OrderFilters from "@/components/admin/OrderFilters";

export default async function AdminOrdersPage({
                                                  searchParams,
                                              }: {
    searchParams: Promise<{
        status?: string;
        search?: string;
        page?: string;
    }>;
}) {
    const params = await searchParams;
    const status = params.status;
    const search = params.search;
    const page = parseInt(params.page || "1");

    const { orders, totalCount, stats } = await getAdminOrders({
        status,
        search,
        page,
        limit: 20,
    });

    const totalPages = Math.ceil(totalCount / 20);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-heading-2 text-dark-900">Orders</h1>
                <p className="text-body text-dark-700">
                    Manage and track all customer orders
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Total Orders</p>
                    <p className="text-heading-2 text-dark-900">{stats.total}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Pending</p>
                    <p className="text-heading-2 text-[--color-orange]">{stats.pending}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Processing</p>
                    <p className="text-heading-2 text-blue-600">{stats.processing}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Completed</p>
                    <p className="text-heading-2 text-[--color-green]">{stats.completed}</p>
                </div>
            </div>

            {/* Filters */}
            <OrderFilters currentStatus={status} currentSearch={search} />

            {/* Orders Table */}
            <OrdersTable
                orders={orders}
                currentPage={page}
                totalPages={totalPages}
            />
        </div>
    );
}