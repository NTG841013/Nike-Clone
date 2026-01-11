// components/OrdersList.tsx
"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Truck, FileText, RefreshCw, Star } from "lucide-react";
import type { UserOrder } from "@/lib/actions/orders";
import { getOrderShipment, type ShipmentWithUpdates } from "@/lib/actions/shipments";
import { getRefundDetails, type RefundDetails } from "@/lib/actions/refunds";
import { getInvoiceData, type InvoiceData } from "@/lib/actions/invoice";
import ShipmentTracking from "./ShipmentTracking";
import RefundRequest from "./RefundRequest";
import ReviewForm from "./ReviewForm";
import InvoiceModal from "./InvoiceModal";

interface OrdersListProps {
    orders: UserOrder[];
}

function OrderCard({ order }: { order: UserOrder }) {
    const [showTracking, setShowTracking] = useState(false);
    const [showRefund, setShowRefund] = useState(false);
    const [showReview, setShowReview] = useState(false);
    const [showInvoice, setShowInvoice] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [shipment, setShipment] = useState<ShipmentWithUpdates | null>(null);
    const [refund, setRefund] = useState<RefundDetails | null>(null);
    const [invoice, setInvoice] = useState<InvoiceData | null>(null);

    const loadShipment = async () => {
        setIsLoading(true);
        const data = await getOrderShipment(order.id);
        setShipment(data);
        setIsLoading(false);
        if (data) {
            setShowTracking(true);
        } else {
            alert("No shipment information available yet");
        }
    };

    const loadRefund = async () => {
        setIsLoading(true);
        // First check if refund exists
        const existingRefund = await getRefundDetails(order.id);
        if (existingRefund) {
            setRefund(existingRefund);
        }
        setIsLoading(false);
        setShowRefund(true);
    };

    const loadInvoice = async () => {
        setIsLoading(true);
        const data = await getInvoiceData(order.id);
        setInvoice(data);
        setIsLoading(false);
        if (data) {
            setShowInvoice(true);
        } else {
            alert("Invoice not available");
        }
    };

    const deliveryStatus = order.status === "delivered"
        ? {
            text: `Delivered on ${new Date(order.deliveryDate || order.createdAt).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "long"
            })}`,
            color: "text-[--color-green]"
        }
        : {
            text: `Estimated arrival ${new Date(order.estimatedDelivery || Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            })}`,
            color: "text-[--color-orange]"
        };

    const canRequestRefund = order.status === "delivered";
    const canTrack = ["shipped", "in_transit", "out_for_delivery", "delivered"].includes(order.status);

    return (
        <>
            <article className="rounded-xl border border-light-300 bg-light-100 p-6">
                <div className="flex gap-6">
                    <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-lg bg-light-200">
                        <Image
                            src={order.imageUrl || "/shoes/shoe-1.jpg"}
                            alt={order.productName}
                            fill
                            sizes="128px"
                            className="object-cover"
                        />
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                        <div>
                            <p className={`mb-2 text-caption ${deliveryStatus.color}`}>
                                {deliveryStatus.text}
                            </p>
                            <h3 className="text-heading-3 text-dark-900">{order.productName}</h3>
                            <p className="text-body text-dark-700">Men's Shoes</p>

                            <div className="mt-2 flex items-center gap-6 text-body text-dark-700">
                                <span>Size <span className="text-dark-900">{order.size || "N/A"}</span></span>
                                <span>Quantity <span className="text-dark-900">{order.quantity}</span></span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                        <p className="text-body-medium text-dark-900">
                            ${Number(order.priceAtPurchase).toFixed(2)}
                        </p>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-light-300 pt-4">
                    {canTrack && (
                        <button
                            onClick={loadShipment}
                            disabled={isLoading}
                            className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-caption text-dark-900 transition hover:border-dark-500 disabled:opacity-50"
                        >
                            <Truck className="h-4 w-4" />
                            Track Shipment
                        </button>
                    )}

                    <button
                        onClick={loadInvoice}
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-caption text-dark-900 transition hover:border-dark-500 disabled:opacity-50"
                    >
                        <FileText className="h-4 w-4" />
                        Download Invoice
                    </button>

                    {canRequestRefund && (
                        <button
                            onClick={loadRefund}
                            disabled={isLoading}
                            className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-caption text-dark-900 transition hover:border-dark-500 disabled:opacity-50"
                        >
                            <RefreshCw className="h-4 w-4" />
                            {refund ? "View Refund" : "Request Refund"}
                        </button>
                    )}

                    {order.status === "delivered" && (
                        <button
                            onClick={() => setShowReview(true)}
                            className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-caption text-dark-900 transition hover:border-dark-500"
                        >
                            <Star className="h-4 w-4" />
                            Leave Review
                        </button>
                    )}
                </div>
            </article>

            {/* Modals */}
            {showTracking && shipment && (
                <ShipmentTracking
                    shipment={shipment}
                    onClose={() => setShowTracking(false)}
                />
            )}

            {showRefund && (
                <RefundRequest
                    orderId={order.id}
                    orderAmount={Number(order.priceAtPurchase)}
                    existingRefund={refund}
                    onClose={() => setShowRefund(false)}
                    onSuccess={(newRefund) => setRefund(newRefund)}
                />
            )}

            {showReview && (
                <ReviewForm
                    orderId={order.id}
                    productId={order.productId || ""}
                    productName={order.productName}
                    productImage={order.imageUrl}
                    onClose={() => setShowReview(false)}
                />
            )}

            {showInvoice && invoice && (
                <InvoiceModal
                    invoice={invoice}
                    onClose={() => setShowInvoice(false)}
                />
            )}
        </>
    );
}

export default function OrdersList({ orders }: OrdersListProps) {
    if (orders.length === 0) {
        return (
            <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                <p className="text-lead text-dark-700">No orders yet</p>
                <p className="mt-2 text-body text-dark-700">
                    Your order history will appear here once you make a purchase.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
            ))}
        </div>
    );
}