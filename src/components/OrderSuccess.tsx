"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Package } from "lucide-react";
import type { OrderDetails } from "@/lib/actions/orders";

interface OrderSuccessProps {
    order: OrderDetails;
}

export default function OrderSuccess({ order }: OrderSuccessProps) {
    const formattedDate = new Date(order.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    return (
        <div className="mx-auto max-w-4xl">
            {/* Success Header */}
            <div className="mb-8 text-center">
                <div className="mb-4 flex justify-center">
                    <CheckCircle2 className="h-16 w-16 text-[--color-green]" />
                </div>
                <h1 className="mb-2 text-heading-2 text-dark-900">Order Confirmed!</h1>
                <p className="text-lead text-dark-700">
                    Thank you for your purchase. Your order has been confirmed.
                </p>
            </div>

            {/* Order Details Card */}
            <div className="mb-8 rounded-xl border border-light-300 bg-light-100 p-6">
                <div className="mb-6 flex items-start justify-between">
                    <div>
                        <p className="text-caption text-dark-700">Order Number</p>
                        <p className="text-body-medium text-dark-900">{order.id.substring(0, 16)}...</p>
                    </div>
                    <div className="text-right">
                        <p className="text-caption text-dark-700">Order Date</p>
                        <p className="text-body-medium text-dark-900">{formattedDate}</p>
                    </div>
                </div>

                <div className="mb-6 rounded-lg border border-light-300 bg-light-200 p-4">
                    <div className="flex items-center gap-2 text-[--color-green]">
                        <Package className="h-5 w-5" />
                        <span className="text-body-medium">Estimated delivery: 5-7 business days</span>
                    </div>
                </div>

                {/* Order Items */}
                <div className="space-y-4">
                    <h3 className="text-body-medium text-dark-900">Order Items</h3>
                    {order.items.map((item) => (
                        <div key={item.id} className="flex gap-4 rounded-lg border border-light-300 p-4">
                            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-light-200">
                                <Image
                                    src={item.imageUrl || "/shoes/shoe-1.jpg"}
                                    alt={item.productName}
                                    fill
                                    sizes="80px"
                                    className="object-cover"
                                />
                            </div>
                            <div className="flex flex-1 flex-col justify-between">
                                <div>
                                    <h4 className="text-body-medium text-dark-900">{item.productName}</h4>
                                    <p className="text-caption text-dark-700">
                                        Size: {item.size || "N/A"} • Color: {item.color || "N/A"}
                                    </p>
                                </div>
                                <p className="text-caption text-dark-700">Quantity: {item.quantity}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-body-medium text-dark-900">
                                    ${Number(item.priceAtPurchase).toFixed(2)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Order Total */}
                <div className="mt-6 space-y-2 border-t border-light-300 pt-4">
                    <div className="flex items-center justify-between text-body text-dark-700">
                        <span>Subtotal</span>
                        <span>${(Number(order.totalAmount) - 2).toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-body text-dark-700">
                        <span>Delivery & Handling</span>
                        <span>$2.00</span>
                    </div>
                    <div className="flex items-center justify-between text-heading-3 text-dark-900">
                        <span>Total</span>
                        <span>${Number(order.totalAmount).toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* User Info */}
            {order.user && (
                <div className="mb-8 rounded-xl border border-light-300 bg-light-100 p-6">
                    <h3 className="mb-4 text-body-medium text-dark-900">Customer Information</h3>
                    <div className="space-y-2">
                        <p className="text-body text-dark-700">
                            <span className="text-dark-900">Name:</span> {order.user.name || "Guest"}
                        </p>
                        <p className="text-body text-dark-700">
                            <span className="text-dark-900">Email:</span> {order.user.email}
                        </p>
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-4 sm:flex-row">
                <Link
                    href="/products"
                    className="flex-1 rounded-full border border-light-300 px-6 py-3 text-center text-body-medium text-dark-900 transition hover:border-dark-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-dark-500]"
                >
                    Continue Shopping
                </Link>
                <Link
                    href="/"
                    className="flex-1 rounded-full bg-dark-900 px-6 py-3 text-center text-body-medium text-light-100 transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-dark-500]"
                >
                    Back to Home
                </Link>
            </div>
        </div>
    );
}