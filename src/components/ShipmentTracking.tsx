"use client";

import React from "react";
import { X, Package, Truck, MapPin, CheckCircle2, Clock } from "lucide-react";
import type { ShipmentWithUpdates } from "@/lib/actions/shipments";

interface ShipmentTrackingProps {
    shipment: ShipmentWithUpdates;
    onClose: () => void;
}

export default function ShipmentTracking({ shipment, onClose }: ShipmentTrackingProps) {
    const getStatusIcon = (status: string) => {
        switch (status) {
            case "delivered":
                return <CheckCircle2 className="h-6 w-6 text-[--color-green]" />;
            case "out_for_delivery":
                return <Truck className="h-6 w-6 text-[--color-orange]" />;
            case "in_transit":
                return <MapPin className="h-6 w-6 text-blue-600" />;
            case "shipped":
                return <Package className="h-6 w-6 text-dark-900" />;
            default:
                return <Clock className="h-6 w-6 text-dark-500" />;
        }
    };

    const getStatusLabel = (status: string) => {
        return status.split("_").map(word =>
            word.charAt(0).toUpperCase() + word.slice(1)
        ).join(" ");
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-2xl rounded-xl bg-light-100 p-6 shadow-xl">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-heading-3 text-dark-900">Track Your Order</h2>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 transition hover:bg-light-200"
                        aria-label="Close"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Tracking Info */}
                <div className="mb-6 rounded-lg border border-light-300 bg-light-200 p-4">
                    <div className="grid grid-cols-2 gap-4">
                        {shipment.trackingNumber && (
                            <div>
                                <p className="text-caption text-dark-700">Tracking Number</p>
                                <p className="text-body-medium text-dark-900">{shipment.trackingNumber}</p>
                            </div>
                        )}
                        {shipment.carrier && (
                            <div>
                                <p className="text-caption text-dark-700">Carrier</p>
                                <p className="text-body-medium text-dark-900">{shipment.carrier}</p>
                            </div>
                        )}
                        {shipment.estimatedDelivery && (
                            <div>
                                <p className="text-caption text-dark-700">Estimated Delivery</p>
                                <p className="text-body-medium text-dark-900">
                                    {new Date(shipment.estimatedDelivery).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </p>
                            </div>
                        )}
                        <div>
                            <p className="text-caption text-dark-700">Current Status</p>
                            <p className="text-body-medium text-dark-900">{getStatusLabel(shipment.status)}</p>
                        </div>
                    </div>
                </div>

                {/* Timeline */}
                <div className="space-y-4">
                    <h3 className="text-body-medium text-dark-900">Shipment History</h3>
                    <div className="relative space-y-6 pl-8">
                        {/* Vertical line */}
                        <div className="absolute left-3 top-3 h-[calc(100%-24px)] w-0.5 bg-light-300" />

                        {shipment.updates.map((update, index) => (
                            <div key={update.id} className="relative">
                                {/* Timeline dot */}
                                <div className="absolute -left-8 flex h-6 w-6 items-center justify-center rounded-full bg-light-100 ring-2 ring-light-300">
                                    {index === 0 ? (
                                        getStatusIcon(update.status)
                                    ) : (
                                        <div className="h-3 w-3 rounded-full bg-dark-500" />
                                    )}
                                </div>

                                {/* Update content */}
                                <div className="rounded-lg border border-light-300 bg-light-100 p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <p className="text-body-medium text-dark-900">
                                                {getStatusLabel(update.status)}
                                            </p>
                                            {update.description && (
                                                <p className="mt-1 text-body text-dark-700">{update.description}</p>
                                            )}
                                            {update.location && (
                                                <p className="mt-1 flex items-center gap-1 text-caption text-dark-700">
                                                    <MapPin className="h-3 w-3" />
                                                    {update.location}
                                                </p>
                                            )}
                                        </div>
                                        <p className="text-caption text-dark-700">
                                            {new Date(update.timestamp).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        onClick={onClose}
                        className="rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}