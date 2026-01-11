// src/components/admin/OrdersTable.tsx
"use client";

import React, { useState } from "react";
import { updateOrderStatus } from "@/lib/actions/admin/orders";
import { getCurrentUser } from "@/lib/auth/actions";
import { Eye, Truck, CheckCircle2, XCircle } from "lucide-react";

type Order = {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    totalAmount: string;
    status: string;
    itemCount: number;
    createdAt: Date;
};

interface OrdersTableProps {
    orders: Order[];
    currentPage: number;
    totalPages: number;
}

const STATUS_COLORS: Record<string, string> = {
    pending: "bg-orange-100 text-orange-800",
    paid: "bg-blue-100 text-blue-800",
    shipped: "bg-purple-100 text-purple-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
};

const STATUS_OPTIONS = [
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
];

export default function OrdersTable({ orders, currentPage, totalPages }: OrdersTableProps) {
    const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

    const handleStatusUpdate = async (orderId: string, newStatus: string) => {
        setUpdatingOrder(orderId);

        try {
            const user = await getCurrentUser();
            if (!user) return;

            const result = await updateOrderStatus(user.id, orderId, newStatus);

            if (result.success) {
                window.location.reload();
            } else {
                alert(result.message || "Failed to update order status");
            }
        } catch (error) {
            console.error("Error updating order:", error);
            alert("An error occurred");
        } finally {
            setUpdatingOrder(null);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case "delivered":
                return <CheckCircle2 className="h-4 w-4" />;
            case "cancelled":
                return <XCircle className="h-4 w-4" />;
            case "shipped":
                return <Truck className="h-4 w-4" />;
            default:
                return null;
        }
    };

    return (
        <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-light-300 bg-light-100">
                <table className="w-full">
                    <thead>
                    <tr className="border-b border-light-300 text-left text-caption text-dark-700">
                        <th className="p-4">Order #</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Items</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Date</th>
                        <th className="p-4">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {orders.map((order) => (
                        <tr key={order.id} className="border-b border-light-300 hover:bg-light-200">
                            <td className="p-4">
                                <p className="text-body-medium text-dark-900">
                                    {order.orderNumber}
                                </p>
                            </td>
                            <td className="p-4">
                                <p className="text-body text-dark-900">{order.customerName}</p>
                                <p className="text-caption text-dark-700">{order.customerEmail}</p>
                            </td>
                            <td className="p-4">
                                <p className="text-body text-dark-900">{order.itemCount} items</p>
                            </td>
                            <td className="p-4">
                                <p className="text-body-medium text-dark-900">
                                    ${Number(order.totalAmount).toFixed(2)}
                                </p>
                            </td>
                            <td className="p-4">
                                <select
                                    value={order.status}
                                    onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                                    disabled={updatingOrder === order.id}
                                    className={`rounded-full px-3 py-1 text-caption ${
                                        STATUS_COLORS[order.status] || "bg-gray-100 text-gray-800"
                                    } cursor-pointer transition hover:opacity-80 disabled:opacity-50`}
                                >
                                    {STATUS_OPTIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </td>
                            <td className="p-4">
                                <p className="text-caption text-dark-700">
                                    {new Date(order.createdAt).toISOString().split('T')[0]}
                                </p>
                                <p className="text-caption text-dark-700">
                                    {new Date(order.createdAt).toISOString().split('T')[0]}
                                </p>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center gap-2">
                                    <a
                                        href={`/admin/orders/${order.id}`}
                                        className="rounded-lg p-2 transition hover:bg-light-300"
                                        title="View Details"
                                    >
                                        <Eye className="h-5 w-5" />
                                    </a>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <a
                        href={`?page=${Math.max(1, currentPage - 1)}`}
                        className={`rounded-lg px-4 py-2 ${
                            currentPage === 1
                                ? "cursor-not-allowed opacity-50"
                                : "hover:bg-light-300"
                        }`}
                    >
                        Previous
                    </a>

                    <span className="px-4 py-2 text-body text-dark-900">
                        Page {currentPage} of {totalPages}
                    </span>

                    <a
                        href={`?page=${Math.min(totalPages, currentPage + 1)}`}
                        className={`rounded-lg px-4 py-2 ${
                            currentPage === totalPages
                                ? "cursor-not-allowed opacity-50"
                                : "hover:bg-light-300"
                        }`}
                    >
                        Next
                    </a>
                </div>
            )}
        </div>
    );
}