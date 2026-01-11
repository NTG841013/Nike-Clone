"use client";

import React, { useState } from "react";
import { X, Star } from "lucide-react";
import Image from "next/image";
import { createReview } from "@/lib/actions/review";
import { getCurrentUser } from "@/lib/auth/actions";

interface ReviewFormProps {
    orderId: string;
    productId: string;
    productName: string;
    productImage: string | null;
    onClose: () => void;
}

export default function ReviewForm({
                                       orderId,
                                       productId,
                                       productName,
                                       productImage,
                                       onClose,
                                   }: ReviewFormProps) {
    const [rating, setRating] = useState(0);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [comment, setComment] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (rating === 0) {
            setError("Please select a rating");
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            const user = await getCurrentUser();

            if (!user) {
                setError("You must be logged in to leave a review");
                return;
            }

            const result = await createReview(orderId, productId, user.id, rating, comment);

            if (result.success) {
                alert("Review submitted successfully!");
                onClose();
            } else {
                setError(result.message || "Failed to submit review");
            }
        } catch (err) {
            setError("An error occurred. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-light-100 p-6 shadow-xl">
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-heading-3 text-dark-900">Leave a Review</h2>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 transition hover:bg-light-200"
                        aria-label="Close"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Product Info */}
                <div className="mb-6 flex gap-4 rounded-lg border border-light-300 bg-light-200 p-4">
                    <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-light-300">
                        <Image
                            src={productImage || "/shoes/shoe-1.jpg"}
                            alt={productName}
                            fill
                            sizes="64px"
                            className="object-cover"
                        />
                    </div>
                    <div>
                        <p className="text-body-medium text-dark-900">{productName}</p>
                        <p className="text-caption text-dark-700">How would you rate this product?</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Star Rating */}
                    <div>
                        <label className="mb-3 block text-caption text-dark-900">
                            Your Rating *
                        </label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoveredRating(star)}
                                    onMouseLeave={() => setHoveredRating(0)}
                                    className="transition-transform hover:scale-110"
                                >
                                    <Star
                                        className={`h-10 w-10 ${
                                            star <= (hoveredRating || rating)
                                                ? "fill-[--color-orange] text-[--color-orange]"
                                                : "text-dark-300"
                                        }`}
                                    />
                                </button>
                            ))}
                        </div>
                        {rating > 0 && (
                            <p className="mt-2 text-caption text-dark-700">
                                {rating === 5 && "Excellent!"}
                                {rating === 4 && "Good"}
                                {rating === 3 && "Average"}
                                {rating === 2 && "Below Average"}
                                {rating === 1 && "Poor"}
                            </p>
                        )}
                    </div>

                    {/* Review Text */}
                    <div>
                        <label className="mb-2 block text-caption text-dark-900">
                            Your Review (Optional)
                        </label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={5}
                            className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                            placeholder="Share your thoughts about this product..."
                        />
                        <p className="mt-1 text-caption text-dark-700">
                            {comment.length}/500 characters
                        </p>
                    </div>

                    {error && (
                        <div className="rounded-lg bg-red-50 p-4">
                            <p className="text-caption text-[--color-red]">{error}</p>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={isSubmitting || rating === 0}
                            className="flex-1 rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Submitting..." : "Submit Review"}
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