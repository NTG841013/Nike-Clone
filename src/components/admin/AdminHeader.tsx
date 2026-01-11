// src/components/admin/AdminHeader.tsx
"use client";

import React from "react";

export default function AdminHeader() {
    const handleSignOut = async () => {
        try {
            const response = await fetch('/api/auth/signout', { method: 'POST' });
            if (response.ok) {
                window.location.href = '/';
            }
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    return (
        <header className="flex h-16 items-center justify-between border-b border-light-300 bg-light-100 px-6">
            <div className="flex items-center gap-4">
                <button className="rounded-lg p-2 transition hover:bg-light-200 lg:hidden">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>

                <div className="relative">
                    <input
                        type="search"
                        placeholder="Search..."
                        className="w-64 rounded-full border border-light-300 bg-light-200 py-2 pl-10 pr-4 text-body focus:outline-none focus:ring-2 focus:ring-dark-900/10"
                    />
                    <svg className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button className="relative rounded-lg p-2 transition hover:bg-light-200">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    <span className="absolute right-1 top-1 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[--color-red] opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[--color-red]"></span>
          </span>
                </button>

                <button
                    onClick={handleSignOut}
                    className="rounded-full bg-dark-900 px-4 py-2 text-body-medium text-light-100 transition hover:opacity-90"
                >
                    Sign Out
                </button>
            </div>
        </header>
    );
}
