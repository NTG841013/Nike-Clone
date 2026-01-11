// src/components/admin/SupportTicketsTable.tsx
"use client";

import React, { useState } from "react";
import { updateTicketStatus, assignTicket } from "@/lib/actions/admin/support";
import { getCurrentUser } from "@/lib/auth/actions";
import { MessageSquare, User, Calendar } from "lucide-react";

type Ticket = {
    id: string;
    ticketNumber: string;
    customerName: string | null;
    customerEmail: string | null;
    subject: string;
    category: string;
    priority: string;
    status: string;
    assignedToName: string | null;
    messageCount: number;
    createdAt: Date;
    updatedAt: Date;
};

interface SupportTicketsTableProps {
    tickets: Ticket[];
    currentPage: number;
    totalPages: number;
}

const STATUS_COLORS: Record<string, string> = {
    open: "bg-orange-100 text-orange-800",
    in_progress: "bg-blue-100 text-blue-800",
    waiting_customer: "bg-purple-100 text-purple-800",
    resolved: "bg-green-100 text-green-800",
    closed: "bg-gray-100 text-gray-800",
};

const PRIORITY_COLORS: Record<string, string> = {
    urgent: "bg-red-100 text-red-800",
    high: "bg-orange-100 text-orange-800",
    medium: "bg-blue-100 text-blue-800",
    low: "bg-gray-100 text-gray-800",
};

export default function SupportTicketsTable({ tickets, currentPage, totalPages }: SupportTicketsTableProps) {
    const [updatingTicket, setUpdatingTicket] = useState<string | null>(null);

    const handleStatusUpdate = async (ticketId: string, newStatus: string) => {
        setUpdatingTicket(ticketId);

        try {
            const user = await getCurrentUser();
            if (!user) return;

            const result = await updateTicketStatus(user.id, ticketId, newStatus);

            if (result.success) {
                window.location.reload();
            } else {
                alert(result.message || "Failed to update ticket");
            }
        } catch (error) {
            console.error("Error updating ticket:", error);
            alert("An error occurred");
        } finally {
            setUpdatingTicket(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="overflow-x-auto rounded-xl border border-light-300 bg-light-100">
                <table className="w-full">
                    <thead>
                    <tr className="border-b border-light-300 text-left text-caption text-dark-700">
                        <th className="p-4">Ticket #</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Subject</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Priority</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Assigned To</th>
                        <th className="p-4">Messages</th>
                        <th className="p-4">Created</th>
                    </tr>
                    </thead>
                    <tbody>
                    {tickets.map((ticket) => (
                        <tr key={ticket.id} className="border-b border-light-300 hover:bg-light-200">
                            <td className="p-4">
                                <p className="text-body-medium text-dark-900">
                                    {ticket.ticketNumber}
                                </p>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-dark-500" />
                                    <div>
                                        <p className="text-body text-dark-900">
                                            {ticket.customerName || "Guest"}
                                        </p>
                                        <p className="text-caption text-dark-700">
                                            {ticket.customerEmail}
                                        </p>
                                    </div>
                                </div>
                            </td>
                            <td className="p-4">
                                <p className="text-body text-dark-900 line-clamp-2">
                                    {ticket.subject}
                                </p>
                            </td>
                            <td className="p-4">
                                    <span className="capitalize text-body text-dark-700">
                                        {ticket.category.replace(/_/g, " ")}
                                    </span>
                            </td>
                            <td className="p-4">
                                    <span
                                        className={`rounded-full px-3 py-1 text-caption ${
                                            PRIORITY_COLORS[ticket.priority] || "bg-gray-100 text-gray-800"
                                        }`}
                                    >
                                        {ticket.priority}
                                    </span>
                            </td>
                            <td className="p-4">
                                <select
                                    value={ticket.status}
                                    onChange={(e) => handleStatusUpdate(ticket.id, e.target.value)}
                                    disabled={updatingTicket === ticket.id}
                                    className={`rounded-full px-3 py-1 text-caption cursor-pointer ${
                                        STATUS_COLORS[ticket.status] || "bg-gray-100 text-gray-800"
                                    }`}
                                >
                                    <option value="open">Open</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="waiting_customer">Waiting Customer</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </td>
                            <td className="p-4">
                                <p className="text-body text-dark-700">
                                    {ticket.assignedToName || "Unassigned"}
                                </p>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4 text-dark-500" />
                                    <span className="text-body text-dark-900">
                                            {ticket.messageCount}
                                        </span>
                                </div>
                            </td>
                            <td className="p-4">
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-dark-500" />
                                    <span className="text-caption text-dark-700">
                                            {new Date(ticket.createdAt).toLocaleDateString()}
                                        </span>
                                </div>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <a
                        href={`?page=${Math.max(1, currentPage - 1)}`}
                        className={`rounded-lg px-4 py-2 ${
                            currentPage === 1
                                ? "cursor-not-allowed opacity-50"
                                : "hover:bg-light-300"
                        }`}
                    >
                        Previous
                    </a>

                    <span className="px-4 py-2 text-body text-dark-900">
                        Page {currentPage} of {totalPages}
                    </span>

                    <a
                        href={`?page=${Math.min(totalPages, currentPage + 1)}`}
                        className={`rounded-lg px-4 py-2 ${
                            currentPage === totalPages
                                ? "cursor-not-allowed opacity-50"
                                : "hover:bg-light-300"
                        }`}
                    >
                        Next
                    </a>
                </div>
            )}
        </div>
    );
}