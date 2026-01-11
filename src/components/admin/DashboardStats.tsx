// src/components/admin/DashboardStats.tsx
import React from "react";
import type { DashboardStats as Stats } from "@/lib/actions/admin/dashboard";

interface DashboardStatsProps {
    stats: Stats;
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
    const statCards = [
        {
            label: "Total Revenue",
            value: `$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            change: stats.revenueChange,
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            bgColor: "bg-green-500",
        },
        {
            label: "Total Orders",
            value: stats.totalOrders.toString(),
            change: stats.ordersChange,
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
            ),
            bgColor: "bg-blue-500",
        },
        {
            label: "Pending Orders",
            value: stats.pendingOrders.toString(),
            change: null,
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            bgColor: "bg-orange-500",
        },
        {
            label: "Low Stock Items",
            value: stats.lowStockProducts.toString(),
            change: null,
            icon: (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            ),
            bgColor: "bg-red-500",
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => (
                <div
                    key={stat.label}
                    className="rounded-xl border border-light-300 bg-light-100 p-6"
                >
                    <div className="flex items-center justify-between">
                        <div className={`rounded-lg ${stat.bgColor} p-3 text-light-100`}>
                            {stat.icon}
                        </div>
                        {stat.change !== null && (
                            <span
                                className={`text-caption font-medium ${
                                    stat.change >= 0 ? "text-[--color-green]" : "text-[--color-red]"
                                }`}
                            >
                {stat.change >= 0 ? "+" : ""}
                                {stat.change.toFixed(1)}%
              </span>
                        )}
                    </div>
                    <div className="mt-4">
                        <p className="text-caption text-dark-700">{stat.label}</p>
                        <p className="text-heading-2 text-dark-900">{stat.value}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}