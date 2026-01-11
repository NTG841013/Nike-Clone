// src/app/(admin)/admin/support/page.tsx
import React from "react";
import { getSupportTickets } from "@/lib/actions/admin/support";
import SupportTicketsTable from "@/components/admin/SupportTicketsTable";

export default async function SupportTicketsPage({
                                                     searchParams,
                                                 }: {
    searchParams: Promise<{
        status?: string;
        priority?: string;
        page?: string;
    }>;
}) {
    const params = await searchParams;
    const status = params.status;
    const priority = params.priority;
    const page = parseInt(params.page || "1");

    const { tickets, totalCount, stats } = await getSupportTickets({
        status,
        priority,
        page,
        limit: 20,
    });

    const totalPages = Math.ceil(totalCount / 20);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-heading-2 text-dark-900">Support Tickets</h1>
                <p className="text-body text-dark-700">
                    Manage customer support requests
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Open Tickets</p>
                    <p className="text-heading-2 text-[--color-orange]">{stats.open}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">In Progress</p>
                    <p className="text-heading-2 text-blue-600">{stats.inProgress}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Urgent</p>
                    <p className="text-heading-2 text-[--color-red]">{stats.urgent}</p>
                </div>
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <p className="text-caption text-dark-700">Resolved</p>
                    <p className="text-heading-2 text-[--color-green]">{stats.resolved}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4">
                <select
                    value={status || ""}
                    onChange={(e) => {
                        const url = new URLSearchParams(window.location.search);
                        if (e.target.value) url.set("status", e.target.value);
                        else url.delete("status");
                        window.location.href = `?${url.toString()}`;
                    }}
                    className="rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                >
                    <option value="">All Statuses</option>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="waiting_customer">Waiting Customer</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                </select>

                <select
                    value={priority || ""}
                    onChange={(e) => {
                        const url = new URLSearchParams(window.location.search);
                        if (e.target.value) url.set("priority", e.target.value);
                        else url.delete("priority");
                        window.location.href = `?${url.toString()}`;
                    }}
                    className="rounded-xl border border-light-300 bg-light-200 px-4 py-3 text-body"
                >
                    <option value="">All Priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>
            </div>

            <SupportTicketsTable
                tickets={tickets}
                currentPage={page}
                totalPages={totalPages}
            />
        </div>
    );
}