// src/app/(auth)/reset-password/page.tsx
import React from "react";
import { redirect } from "next/navigation";
import ResetPasswordForm from "@/components/ResetPasswordForm";
import { validateResetToken } from "@/lib/actions/password-reset";

export default async function ResetPasswordPage({
                                                    searchParams,
                                                }: {
    searchParams: Promise<{ token?: string }>;
}) {
    const params = await searchParams;
    const token = params.token;

    if (!token) {
        redirect("/forgot-password");
    }

    // Validate token
    const { valid } = await validateResetToken(token);

    if (!valid) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-light-200 px-4">
                <div className="w-full max-w-md rounded-xl border border-light-300 bg-light-100 p-8 text-center">
                    <h1 className="mb-2 text-heading-3 text-dark-900">Invalid Link</h1>
                    <p className="mb-6 text-body text-dark-700">
                        This reset link is invalid or has expired
                    </p>
                    <a
                        href="/forgot-password"
                        className="inline-block rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100"
                    >
                        Request New Link
                    </a>
                </div>
            </main>
        );
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-light-200 px-4">
            <div className="w-full max-w-md">
                <ResetPasswordForm token={token} />
            </div>
        </main>
    );
}
