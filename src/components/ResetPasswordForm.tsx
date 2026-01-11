// src/components/ResetPasswordForm.tsx
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { resetPassword } from "@/lib/actions/password-reset";

export default function ResetPasswordForm({ token }: { token: string }) {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (password.length < 8) {
            setError("Password must be at least 8 characters");
            return;
        }

        setIsSubmitting(true);

        const result = await resetPassword(token, password);

        if (result.success) {
            alert("Password reset successful! Please sign in with your new password.");
            router.push("/sign-in");
        } else {
            setError(result.message || "Failed to reset password");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="rounded-xl border border-light-300 bg-light-100 p-8">
            <h1 className="mb-2 text-heading-3 text-dark-900">Set New Password</h1>
            <p className="mb-6 text-body text-dark-700">
                Enter your new password below
            </p>

            {error && (
                <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-800">
                    <p className="text-body">{error}</p>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="password" className="mb-2 block text-caption text-dark-900">
                        New Password
                    </label>
                    <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={8}
                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        placeholder="Minimum 8 characters"
                    />
                </div>

                <div>
                    <label htmlFor="confirmPassword" className="mb-2 block text-caption text-dark-900">
                        Confirm Password
                    </label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={8}
                        className="w-full rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body text-dark-900 focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                        placeholder="Re-enter password"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50"
                >
                    {isSubmitting ? "Resetting..." : "Reset Password"}
                </button>
            </form>
        </div>
    );
}