"use client";

import React, { useState } from "react";
import { Plus, Edit2, Trash2, MapPin } from "lucide-react";
import type { Address } from "@/lib/actions/address";
import { deleteAddress } from "@/lib/actions/address";
import AddressForm from "./AddressForm";

interface AddressBookProps {
    addresses: Address[];
    userId: string;
}

function AddressCard({ address, userId, onEdit }: { address: Address; userId: string; onEdit: () => void }) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this address?")) return;

        setIsDeleting(true);
        const result = await deleteAddress(address.id, userId);

        if (!result.success) {
            alert(result.message || "Failed to delete address");
            setIsDeleting(false);
        }
    };

    return (
        <div className="rounded-xl border border-light-300 bg-light-100 p-6">
            <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-dark-700" />
                    <span className="text-body-medium text-dark-900 capitalize">
            {address.type} Address
          </span>
                    {address.isDefault && (
                        <span className="rounded-full bg-[--color-green] px-2 py-1 text-caption text-light-100">
              Default
            </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={onEdit}
                        className="text-dark-700 transition hover:text-dark-900"
                        aria-label="Edit address"
                    >
                        <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="text-[--color-red] transition hover:opacity-80 disabled:opacity-50"
                        aria-label="Delete address"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div className="space-y-1 text-body text-dark-700">
                <p>{address.line1}</p>
                {address.line2 && <p>{address.line2}</p>}
                <p>
                    {address.city}, {address.state} {address.postalCode}
                </p>
                <p>{address.country}</p>
            </div>
        </div>
    );
}

export default function AddressBook({ addresses, userId }: AddressBookProps) {
    const [showForm, setShowForm] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);

    const handleEdit = (address: Address) => {
        setEditingAddress(address);
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditingAddress(null);
    };

    if (addresses.length === 0 && !showForm) {
        return (
            <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                <MapPin className="mx-auto mb-4 h-12 w-12 text-dark-500" />
                <p className="text-lead text-dark-700">No addresses saved</p>
                <p className="mt-2 text-body text-dark-700">
                    Add your shipping and billing addresses for faster checkout
                </p>
                <button
                    onClick={() => setShowForm(true)}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90"
                >
                    <Plus className="h-5 w-5" />
                    Add Address
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {!showForm && (
                <button
                    onClick={() => setShowForm(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-light-300 px-6 py-3 text-body-medium text-dark-900 transition hover:border-dark-500"
                >
                    <Plus className="h-5 w-5" />
                    Add New Address
                </button>
            )}

            {showForm && (
                <AddressForm
                    userId={userId}
                    address={editingAddress}
                    onClose={handleCloseForm}
                />
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {addresses.map((address) => (
                    <AddressCard
                        key={address.id}
                        address={address}
                        userId={userId}
                        onEdit={() => handleEdit(address)}
                    />
                ))}
            </div>
        </div>
    );
}