// src/components/ForgotPasswordForm.tsx
"use client";

import React, { useState } from "react";
import { requestPasswordReset } from "@/lib/actions/password-reset";

export default function ForgotPasswordForm() {
    const [email, setEmail] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage("");

        const result = await requestPasswordReset(email);

        setMessage(result.message || "");
        setIsSuccess(result.success);
        setIsSubmitting(false);

        if (result.success) {
            setEmail("");
        }
    };

    return (
        <div className="rounded-xl border border-light-300 bg-light-100 p-8">
            <h1 className="mb-2 text-heading-3 text-dark-900">Reset Password</h1>
            <p className="mb-6 text-body text-dark-700">
                Enter your email and we'll send you a reset link
            </p>

            {message && (
                <div
                    className={`mb-4 rounded-lg p-4 ${
                        isSuccess ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                    }`}
                >
                    <p className="text-body">{message}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="email" className="mb-2 block text-caption text-dark-900">
                        Email Address
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        placeholder="your@email.com"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50"
                >
                    {isSubmitting ? "Sending..." : "Send Reset Link"}
                </button>

                <div className="text-center">
                    <a
                        href="/sign-in"
                        className="text-body text-dark-900 hover:underline"
                    >
                        Back to Sign In
                    </a>
                </div>
            </form>
        </div>
    );
}
