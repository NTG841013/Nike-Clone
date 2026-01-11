// src/app/(auth)/forgot-password/page.tsx
import React from "react";
import ForgotPasswordForm from "@/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-light-200 px-4">
            <div className="w-full max-w-md">
                <ForgotPasswordForm />
            </div>
        </main>
    );
}