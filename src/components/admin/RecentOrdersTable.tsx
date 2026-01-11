// src/components/admin/RecentOrdersTable.tsx
import React from "react";
import type { RecentOrder } from "@/lib/actions/admin/dashboard";

interface RecentOrdersTableProps {
    orders: RecentOrder[];
}

const STATUS_COLORS: Record<string, string> = {
    pending: "bg-orange-100 text-orange-800",
    paid: "bg-blue-100 text-blue-800",
    shipped: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
};

export default function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
    return (
        <div className="rounded-xl border border-light-300 bg-light-100 p-6">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-heading-3 text-dark-900">Recent Orders</h2>
                <a href="/admin/orders" className="text-body-medium text-dark-900 hover:underline">
                    View All →
                </a>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                    <tr className="border-b border-light-300 text-left text-caption text-dark-700">
                        <th className="pb-3">Order ID</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Total</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Date</th>
                    </tr>
                    </thead>
                    <tbody>
                    {orders.map((order) => (
                        <tr key={order.id} className="border-b border-light-300">
                            <td className="py-3 text-body text-dark-900">
                                #{order.id.substring(0, 8)}
                            </td>
                            <td className="py-3 text-body text-dark-900">{order.customerEmail}</td>
                            <td className="py-3 text-body text-dark-900">
                                ${order.total.toFixed(2)}
                            </td>
                            <td className="py-3">
                  <span
                      className={`rounded-full px-2 py-1 text-caption ${
                          STATUS_COLORS[order.status] || "bg-gray-100 text-gray-800"
                      }`}
                  >
                    {order.status}
                  </span>
                            </td>
                            <td className="py-3 text-caption text-dark-700">
                                {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}