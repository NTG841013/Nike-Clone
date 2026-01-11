"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { createAddress, updateAddress, type Address } from "@/lib/actions/address";

interface AddressFormProps {
    userId: string;
    address: Address | null;
    onClose: () => void;
}

export default function AddressForm({ userId, address, onClose }: AddressFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        type: address?.type || "shipping",
        line1: address?.line1 || "",
        line2: address?.line2 || "",
        city: address?.city || "",
        state: address?.state || "",
        country: address?.country || "",
        postalCode: address?.postalCode || "",
        isDefault: address?.isDefault || false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const result = address
                ? await updateAddress(address.id, userId, formData)
                : await createAddress(userId, formData as Omit<Address, "id">);

            if (result.success) {
                onClose();
            } else {
                alert(result.message || "Failed to save address");
            }
        } catch (error) {
            console.error("Error saving address:", error);
            alert("An error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="rounded-xl border border-light-300 bg-light-100 p-6">
            <div className="mb-6 flex items-center justify-between">
                <h3 className="text-heading-3 text-dark-900">
                    {address ? "Edit Address" : "Add New Address"}
                </h3>
                <button
                    onClick={onClose}
                    className="text-dark-700 transition hover:text-dark-900"
                    aria-label="Close form"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-2 block text-caption text-dark-900">Address Type</label>
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2">
                            <input
                                type="radio"
                                name="type"
                                value="shipping"
                                checked={formData.type === "shipping"}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value as "shipping" | "billing" })}
                                className="h-4 w-4 accent-dark-900"
                            />
                            <span className="text-body">Shipping</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <input
                                type="radio"
                                name="type"
                                value="billing"
                                checked={formData.type === "billing"}
                                onChange={(e) => setFormData({ ...formData, type: e.target.value as "shipping" | "billing" })}
                                className="h-4 w-4 accent-dark-900"
                            />
                            <span className="text-body">Billing</span>
                        </label>
                    </div>
                </div>

                <div>
                    <label htmlFor="line1" className="mb-1 block text-caption text-dark-900">
                        Address Line 1 *
                    </label>
                    <input
                        id="line1"
                        type="text"
                        required
                        value={formData.line1}
                        onChange={(e) => setFormData({ ...formData, line1: e.target.value })}
                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        placeholder="Street address"
                    />
                </div>

                <div>
                    <label htmlFor="line2" className="mb-1 block text-caption text-dark-900">
                        Address Line 2
                    </label>
                    <input
                        id="line2"
                        type="text"
                        value={formData.line2}
                        onChange={(e) => setFormData({ ...formData, line2: e.target.value })}
                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        placeholder="Apartment, suite, etc. (optional)"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="city" className="mb-1 block text-caption text-dark-900">
                            City *
                        </label>
                        <input
                            id="city"
                            type="text"
                            required
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        />
                    </div>

                    <div>
                        <label htmlFor="state" className="mb-1 block text-caption text-dark-900">
                            State/Province *
                        </label>
                        <input
                            id="state"
                            type="text"
                            required
                            value={formData.state}
                            onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="postalCode" className="mb-1 block text-caption text-dark-900">
                            Postal Code *
                        </label>
                        <input
                            id="postalCode"
                            type="text"
                            required
                            value={formData.postalCode}
                            onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        />
                    </div>

                    <div>
                        <label htmlFor="country" className="mb-1 block text-caption text-dark-900">
                            Country *
                        </label>
                        <input
                            id="country"
                            type="text"
                            required
                            value={formData.country}
                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        />
                    </div>
                </div>

                <div>
                    <label className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={formData.isDefault}
                            onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                            className="h-4 w-4 accent-dark-900"
                        />
                        <span className="text-body text-dark-900">Set as default {formData.type} address</span>
                    </label>
                </div>

                <div className="flex gap-3 pt-4">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "Saving..." : address ? "Update Address" : "Add Address"}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 rounded-full border border-light-300 px-6 py-3 text-body-medium text-dark-900 transition hover:border-dark-500"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}