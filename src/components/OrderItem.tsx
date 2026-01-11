"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import { cancelOrder, type UserOrder } from "@/lib/actions/orders";

interface OrderItemProps {
    order: UserOrder;
}

export default function OrderItem({ order }: OrderItemProps) {
    const [isCancelling, setIsCancelling] = useState(false);
    const [isCancelled, setIsCancelled] = useState(order.status === "cancelled");

    const handleCancel = async () => {
        if (!confirm("Are you sure you want to cancel this order?")) return;
        setIsCancelling(true);

        try {
            // ✅ Correct: order.id is the order ID
            const result = await cancelOrder(order.id);
            if (result.success) {
                setIsCancelled(true);
            } else {
                alert(result.message || "Failed to cancel order");
            }
        } catch (err) {
            console.error("Cancel order error:", err);
            alert("Something went wrong while cancelling your order.");
        } finally {
            setIsCancelling(false);
        }
    };

    const getStatusBadge = () => {
        if (isCancelled) return { text: "Order Cancelled", color: "text-[--color-red]" };

        if (order.status === "delivered") {
            return {
                text: `Delivered on ${new Date(order.deliveryDate || order.createdAt).toLocaleDateString("en-US", {
                    day: "2-digit",
                    month: "long",
                })}`,
                color: "text-[--color-green]",
            };
        }

        return {
            text: `Estimated arrival ${new Date(
                order.estimatedDelivery || Date.now() + 30 * 24 * 60 * 60 * 1000
            ).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric",
            })}`,
            color: "text-[--color-orange]",
        };
    };

    const statusBadge = getStatusBadge();

    return (
        <article
            className={`flex gap-4 rounded-xl border border-light-300 bg-light-100 p-4 ${
                isCancelled ? "opacity-60" : ""
            }`}
        >
            <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-lg bg-light-200">
                <Image
                    src={order.imageUrl || "/shoes/shoe-1.jpg"}
                    alt={order.productName}
                    fill
                    sizes="128px"
                    className="object-cover"
                />
                {isCancelled && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <span className="text-body-medium text-light-100">Cancelled</span>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col justify-between">
                <div>
                    <p className={`mb-1 text-caption ${statusBadge.color}`}>{statusBadge.text}</p>
                    <h3 className="text-heading-3 text-dark-900">{order.productName}</h3>
                    <p className="text-body text-dark-700">Men&apos;s Shoes</p>

                    <div className="mt-2 flex items-center gap-4 text-body text-dark-700">
                        <span>Size {order.size || "N/A"}</span>
                        <span>Quantity {order.quantity}</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col items-end justify-between">
                <p className="text-body-medium text-dark-900">
                    ${Number(order.priceAtPurchase).toFixed(2)}
                </p>

                {!isCancelled && order.status !== "delivered" && (
                    <button
                        onClick={handleCancel}
                        disabled={isCancelling}
                        className="flex items-center gap-1 text-caption text-[--color-red] transition hover:opacity-80 disabled:opacity-50"
                    >
                        <Trash2 className="h-4 w-4" />
                        {isCancelling ? "Cancelling..." : "Cancel Order"}
                    </button>
                )}
            </div>
        </article>
    );
}
