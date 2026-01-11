// src/app/(admin)/layout.tsx
import React from "react";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminHeader from "@/components/admin/AdminHeader";

export default async function AdminLayout({
                                              children,
                                          }: {
    children: React.ReactNode;
}) {
    await requireAdmin(); // This will redirect if not admin

    return (
        <div className="flex min-h-screen bg-light-200">
            <AdminSidebar />
            <div className="flex-1">
                <AdminHeader />
                <main className="p-6">{children}</main>
            </div>
        </div>
    );
}
