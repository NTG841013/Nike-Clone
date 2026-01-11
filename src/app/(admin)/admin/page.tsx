// src/app/(admin)/admin/page.tsx
import React from "react";
import { getDashboardStats, getRecentOrders, getTopProducts } from "@/lib/actions/admin/dashboard";
import DashboardStats from "@/components/admin/DashboardStats";
import RecentOrdersTable from "@/components/admin/RecentOrdersTable";
import TopProductsChart from "@/components/admin/TopProductsChart";

export default async function AdminDashboard() {
    const [stats, recentOrders, topProducts] = await Promise.all([
        getDashboardStats(),
        getRecentOrders(10),
        getTopProducts(5),
    ]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-heading-2 text-dark-900">Dashboard</h1>
                <p className="text-body text-dark-700">Welcome to your admin dashboard</p>
            </div>

            <DashboardStats stats={stats} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <RecentOrdersTable orders={recentOrders} />
                <TopProductsChart products={topProducts} />
            </div>
        </div>
    );
}
