// components/RefundRequest.tsx
"use client";

import React, { useState } from "react";
import { X, AlertCircle } from "lucide-react";
import { requestRefund, type RefundDetails, type RefundReason } from "@/lib/actions/refunds";
import { getCurrentUser } from "@/lib/auth/actions";

interface RefundRequestProps {
    orderId: string;
    orderAmount: number;
    existingRefund: RefundDetails | null;
    onClose: () => void;
    onSuccess: (refund: RefundDetails) => void;
}

const REFUND_REASONS: Array<{ value: RefundReason; label: string }> = [
    { value: "defective", label: "Product is defective or damaged" },
    { value: "wrong_item", label: "Wrong item received" },
    { value: "not_as_described", label: "Product not as described" },
    { value: "changed_mind", label: "Changed my mind" },
    { value: "other", label: "Other reason" },
];

export default function RefundRequest({
                                          orderId,
                                          orderAmount,
                                          existingRefund,
                                          onClose,
                                          onSuccess,
                                      }: RefundRequestProps) {
    const [reason, setReason] = useState<RefundReason>("defective");
    const [description, setDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const user = await getCurrentUser();
            const result = await requestRefund(orderId, user?.id || null, reason, description);

            if (result.success && result.refundId) {
                const newRefund: RefundDetails = {
                    id: result.refundId,
                    orderId,
                    amount: orderAmount.toFixed(2),
                    reason,
                    description: description || null,
                    status: "pending",
                    processedAt: null,
                    createdAt: new Date(),
                };
                onSuccess(newRefund);
                onClose();
            } else {
                setError(result.message || "Failed to submit refund request");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (existingRefund) {
        const statusLabel = existingRefund.status
            .split("_")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");

        const reasonLabel = existingRefund.reason
            .split("_")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");

        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="w-full max-w-md rounded-xl bg-light-100 p-6 shadow-xl">
                    <div className="mb-6 flex items-center justify-between">
                        <h2 className="text-heading-3 text-dark-900">Refund Status</h2>
                        <button
                            onClick={onClose}
                            className="rounded-full p-2 transition hover:bg-light-200"
                            aria-label="Close"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-lg border border-light-300 bg-light-200 p-4">
                            <p className="text-caption text-dark-700">Status</p>
                            <p className={`text-body-medium capitalize ${
                                existingRefund.status === "completed" ? "text-[--color-green]" :
                                    existingRefund.status === "rejected" ? "text-[--color-red]" :
                                        "text-[--color-orange]"
                            }`}>
                                {statusLabel}
                            </p>
                        </div>

                        <div className="rounded-lg border border-light-300 bg-light-200 p-4">
                            <p className="text-caption text-dark-700">Amount</p>
                            <p className="text-body-medium text-dark-900">${existingRefund.amount}</p>
                        </div>

                        <div className="rounded-lg border border-light-300 bg-light-200 p-4">
                            <p className="text-caption text-dark-700">Reason</p>
                            <p className="text-body-medium text-dark-900">
                                {reasonLabel}
                            </p>
                        </div>

                        {existingRefund.description && (
                            <div className="rounded-lg border border-light-300 bg-light-200 p-4">
                                <p className="text-caption text-dark-700">Description</p>
                                <p className="text-body text-dark-900">{existingRefund.description}</p>
                            </div>
                        )}

                        <div className="rounded-lg border border-light-300 bg-light-200 p-4">
                            <p className="text-caption text-dark-700">Requested</p>
                            <p className="text-body text-dark-900">
                                {new Date(existingRefund.createdAt).toLocaleDateString("en-US", {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric",
                                })}
                            </p>
                        </div>

                        {existingRefund.status === "pending" && (
                            <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-4">
                                <AlertCircle className="h-5 w-5 text-blue-600" />
                                <p className="text-caption text-blue-900">
                                    Your refund request is being reviewed. We'll notify you via email once it's processed.
                                </p>
                            </div>
                        )}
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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-light-100 p-6 shadow-xl">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-heading-3 text-dark-900">Request Refund</h2>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 transition hover:bg-light-200"
                        aria-label="Close"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="rounded-lg border border-light-300 bg-light-200 p-4">
                        <p className="text-caption text-dark-700">Refund Amount</p>
                        <p className="text-heading-3 text-dark-900">${orderAmount.toFixed(2)}</p>
                    </div>

                    <div>
                        <label className="mb-2 block text-caption text-dark-900">
                            Reason for Refund *
                        </label>
                        <select
                            value={reason}
                            onChange={(e) => setReason(e.target.value as RefundReason)}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                            required
                        >
                            {REFUND_REASONS.map((r) => (
                                <option key={r.value} value={r.value}>
                                    {r.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-caption text-dark-900">
                            Additional Details (Optional)
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                            placeholder="Please provide more details about your refund request..."
                        />
                    </div>

                    {error && (
                        <div className="flex items-start gap-2 rounded-lg bg-red-50 p-4">
                            <AlertCircle className="h-5 w-5 text-[--color-red]" />
                            <p className="text-caption text-[--color-red]">{error}</p>
                        </div>
                    )}

                    <div className="flex items-start gap-2 rounded-lg bg-blue-50 p-4">
                        <AlertCircle className="h-5 w-5 text-blue-600" />
                        <p className="text-caption text-blue-900">
                            Refunds are typically processed within 5-7 business days after approval.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Submitting..." : "Submit Request"}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="flex-1 rounded-full border border-light-300 px-6 py-3 text-body-medium text-dark-900 transition hover:border-dark-500"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}