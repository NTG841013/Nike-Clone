// src/components/admin/ProductEditForm.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProduct, createVariant, updateVariantStock } from "@/lib/actions/admin/products";
import { getCurrentUser } from "@/lib/auth/actions";
import { Trash2, Plus, Upload, X } from "lucide-react";

type Product = any;
type Variant = any;
type Image = any;
type FilterOptions = {
    allBrands: any[];
    allCategories: any[];
    allGenders: any[];
    allColors: any[];
    allSizes: any[];
};

interface ProductEditFormProps {
    product: Product;
    variants: Variant[];
    images: Image[];
    filterOptions: FilterOptions;
}

export default function ProductEditForm({
                                            product,
                                            variants: initialVariants,
                                            images: initialImages,
                                            filterOptions,
                                        }: ProductEditFormProps) {
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        name: product.name,
        description: product.description,
        brandId: product.brandId || "",
        categoryId: product.categoryId || "",
        genderId: product.genderId || "",
        isPublished: product.isPublished,
    });

    const [variants, setVariants] = useState(initialVariants);
    const [images, setImages] = useState(initialImages);
    const [newVariant, setNewVariant] = useState({
        colorId: "",
        sizeId: "",
        price: "",
        salePrice: "",
        sku: "",
        stock: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setError(null);

        try {
            const user = await getCurrentUser();
            if (!user) {
                setError("Unauthorized");
                return;
            }

            // Update product
            const result = await updateProduct(user.id, product.id, {
                name: formData.name,
                description: formData.description,
                brandId: formData.brandId || null,
                categoryId: formData.categoryId || null,
                genderId: formData.genderId || null,
                isPublished: formData.isPublished,
            });

            if (!result.success) {
                setError(result.message || "Failed to update product");
                return;
            }

            router.push("/admin/products");
            router.refresh();
        } catch (err: any) {
            setError(err.message || "An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAddVariant = async () => {
        if (!newVariant.colorId || !newVariant.sizeId || !newVariant.price || !newVariant.sku) {
            setError("Please fill all variant fields");
            return;
        }

        setIsSaving(true);
        try {
            const user = await getCurrentUser();
            if (!user) return;

            const result = await createVariant(user.id, product.id, {
                sku: newVariant.sku,
                price: parseFloat(newVariant.price),
                salePrice: newVariant.salePrice ? parseFloat(newVariant.salePrice) : null,
                colorId: newVariant.colorId,
                sizeId: newVariant.sizeId,
                inStock: parseInt(newVariant.stock) || 0,
                weight: null,
            });

            if (result.success) {
                router.refresh();
                setNewVariant({
                    colorId: "",
                    sizeId: "",
                    price: "",
                    salePrice: "",
                    sku: "",
                    stock: "",
                });
            } else {
                setError(result.message || "Failed to add variant");
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdateStock = async (variantId: string, newStock: number) => {
        const user = await getCurrentUser();
        if (!user) return;

        await updateVariantStock(user.id, variantId, newStock);
        router.refresh();
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("productId", product.id);

        try {
            const response = await fetch("/api/admin/upload", {
                method: "POST",
                body: formData,
            });

            if (response.ok) {
                router.refresh();
            }
        } catch (err) {
            setError("Failed to upload image");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {error && (
                <div className="rounded-lg bg-red-50 p-4">
                    <p className="text-body text-[--color-red]">{error}</p>
                </div>
            )}

            {/* Basic Info */}
            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <h2 className="mb-4 text-heading-3 text-dark-900">Basic Information</h2>

                <div className="space-y-4">
                    <div>
                        <label className="mb-2 block text-caption text-dark-900">Product Name *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-caption text-dark-900">Description *</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                            rows={4}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="mb-2 block text-caption text-dark-900">Brand</label>
                            <select
                                value={formData.brandId}
                                onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                                className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                            >
                                <option value="">Select Brand</option>
                                {filterOptions.allBrands.map((brand) => (
                                    <option key={brand.id} value={brand.id}>{brand.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-caption text-dark-900">Category</label>
                            <select
                                value={formData.categoryId}
                                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                            >
                                <option value="">Select Category</option>
                                {filterOptions.allCategories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-caption text-dark-900">Gender</label>
                            <select
                                value={formData.genderId}
                                onChange={(e) => setFormData({ ...formData, genderId: e.target.value })}
                                className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                            >
                                <option value="">Select Gender</option>
                                {filterOptions.allGenders.map((gender) => (
                                    <option key={gender.id} value={gender.id}>{gender.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="isPublished"
                            checked={formData.isPublished}
                            onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                            className="h-4 w-4 accent-dark-900"
                        />
                        <label htmlFor="isPublished" className="text-body text-dark-900">Published</label>
                    </div>
                </div>
            </div>

            {/* Variants */}
            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <h2 className="mb-4 text-heading-3 text-dark-900">Product Variants</h2>

                {/* Existing Variants */}
                <div className="mb-6 space-y-3">
                    {variants.map((variant: any) => (
                        <div key={variant.id} className="flex items-center gap-4 rounded-lg border border-light-300 bg-light-200 p-4">
                            <div className="flex-1">
                                <p className="text-body-medium text-dark-900">
                                    {variant.color?.name} - {variant.size?.name}
                                </p>
                                <p className="text-caption text-dark-700">SKU: {variant.sku}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div>
                                    <p className="text-caption text-dark-700">Price</p>
                                    <p className="text-body-medium text-dark-900">${variant.price}</p>
                                </div>
                                <div>
                                    <p className="text-caption text-dark-700">Stock</p>
                                    <input
                                        type="number"
                                        value={variant.inStock}
                                        onChange={(e) => handleUpdateStock(variant.id, parseInt(e.target.value))}
                                        className="w-20 rounded-lg border border-light-300 px-2 py-1 text-body"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Add New Variant */}
                <div className="rounded-lg border-2 border-dashed border-light-300 p-4">
                    <h3 className="mb-3 text-body-medium text-dark-900">Add New Variant</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <select
                            value={newVariant.colorId}
                            onChange={(e) => setNewVariant({ ...newVariant, colorId: e.target.value })}
                            className="rounded-lg border border-light-300 px-3 py-2 text-body"
                        >
                            <option value="">Select Color</option>
                            {filterOptions.allColors.map((color) => (
                                <option key={color.id} value={color.id}>{color.name}</option>
                            ))}
                        </select>

                        <select
                            value={newVariant.sizeId}
                            onChange={(e) => setNewVariant({ ...newVariant, sizeId: e.target.value })}
                            className="rounded-lg border border-light-300 px-3 py-2 text-body"
                        >
                            <option value="">Select Size</option>
                            {filterOptions.allSizes.map((size) => (
                                <option key={size.id} value={size.id}>{size.name}</option>
                            ))}
                        </select>

                        <input
                            type="text"
                            placeholder="SKU"
                            value={newVariant.sku}
                            onChange={(e) => setNewVariant({ ...newVariant, sku: e.target.value })}
                            className="rounded-lg border border-light-300 px-3 py-2 text-body"
                        />

                        <input
                            type="number"
                            placeholder="Price"
                            value={newVariant.price}
                            onChange={(e) => setNewVariant({ ...newVariant, price: e.target.value })}
                            className="rounded-lg border border-light-300 px-3 py-2 text-body"
                        />

                        <input
                            type="number"
                            placeholder="Sale Price (optional)"
                            value={newVariant.salePrice}
                            onChange={(e) => setNewVariant({ ...newVariant, salePrice: e.target.value })}
                            className="rounded-lg border border-light-300 px-3 py-2 text-body"
                        />

                        <input
                            type="number"
                            placeholder="Stock"
                            value={newVariant.stock}
                            onChange={(e) => setNewVariant({ ...newVariant, stock: e.target.value })}
                            className="rounded-lg border border-light-300 px-3 py-2 text-body"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleAddVariant}
                        disabled={isSaving}
                        className="mt-3 inline-flex items-center gap-2 rounded-full bg-dark-900 px-4 py-2 text-body-medium text-light-100"
                    >
                        <Plus className="h-4 w-4" />
                        Add Variant
                    </button>
                </div>
            </div>

            {/* Images */}
            <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                <h2 className="mb-4 text-heading-3 text-dark-900">Product Images</h2>

                <div className="grid grid-cols-4 gap-4">
                    {images.map((image: any) => (
                        <div key={image.id} className="relative aspect-square overflow-hidden rounded-lg bg-light-200">
                            <img src={image.url} alt="" className="h-full w-full object-cover" />
                        </div>
                    ))}
                    <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-light-300 transition hover:border-dark-500">
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        <Upload className="h-8 w-8 text-dark-500" />
                    </label>
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-full bg-dark-900 px-8 py-3 text-body-medium text-light-100 disabled:opacity-50"
                >
                    {isSaving ? "Saving..." : "Save Changes"}
                </button>
                <a
                    href="/admin/products"
                    className="rounded-full border border-light-300 px-8 py-3 text-body-medium text-dark-900"
                >
                    Cancel
                </a>
            </div>
        </form>
    );
}