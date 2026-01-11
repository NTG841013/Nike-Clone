// src/lib/actions/admin/support.ts
"use server";

import { db } from "@/lib/db";
import { supportTickets, ticketMessages } from "@/lib/db/schema/support";
import { users } from "@/lib/db/schema";
import { eq, desc, and, or, ilike, sql, count } from "drizzle-orm";
import { logAdminActivity } from "./activity";
import { revalidatePath } from "next/cache";

export type SupportTicket = {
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

export type TicketStats = {
    open: number;
    inProgress: number;
    urgent: number;
    resolved: number;
};

export async function getSupportTickets({
                                            status,
                                            priority,
                                            search,
                                            page = 1,
                                            limit = 20,
                                        }: {
    status?: string;
    priority?: string;
    search?: string;
    page?: number;
    limit?: number;
}): Promise<{
    tickets: SupportTicket[];
    totalCount: number;
    stats: TicketStats;
}> {
    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions: any[] = [];

    if (status) {
        conditions.push(eq(supportTickets.status, status as any));
    }

    if (priority) {
        conditions.push(eq(supportTickets.priority, priority as any));
    }

    if (search && search.trim()) {
        const searchPattern = `%${search.trim()}%`;
        conditions.push(
            or(
                ilike(supportTickets.ticketNumber, searchPattern),
                ilike(supportTickets.subject, searchPattern)
            )
        );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Get tickets with customer info
    const ticketsData = await db
        .select({
            id: supportTickets.id,
            ticketNumber: supportTickets.ticketNumber,
            userId: supportTickets.userId,
            subject: supportTickets.subject,
            category: supportTickets.category,
            priority: supportTickets.priority,
            status: supportTickets.status,
            assignedToId: supportTickets.assignedToId,
            createdAt: supportTickets.createdAt,
            updatedAt: supportTickets.updatedAt,
        })
        .from(supportTickets)
        .where(whereClause)
        .orderBy(desc(supportTickets.createdAt))
        .limit(limit)
        .offset(offset);

    // Enrich with customer and assigned user info
    const enrichedTickets = await Promise.all(
        ticketsData.map(async (ticket) => {
            let customerName = null;
            let customerEmail = null;

            if (ticket.userId) {
                const customer = await db
                    .select({ name: users.name, email: users.email })
                    .from(users)
                    .where(eq(users.id, ticket.userId))
                    .limit(1);

                if (customer.length) {
                    customerName = customer[0].name;
                    customerEmail = customer[0].email;
                }
            }

            let assignedToName = null;
            if (ticket.assignedToId) {
                const assignedUser = await db
                    .select({ name: users.name })
                    .from(users)
                    .where(eq(users.id, ticket.assignedToId))
                    .limit(1);

                if (assignedUser.length) {
                    assignedToName = assignedUser[0].name;
                }
            }

            // Get message count
            const messageCount = await db
                .select({ count: count() })
                .from(ticketMessages)
                .where(eq(ticketMessages.ticketId, ticket.id));

            return {
                id: ticket.id,
                ticketNumber: ticket.ticketNumber,
                customerName,
                customerEmail,
                subject: ticket.subject,
                category: ticket.category,
                priority: ticket.priority,
                status: ticket.status,
                assignedToName,
                messageCount: Number(messageCount[0]?.count || 0),
                createdAt: ticket.createdAt,
                updatedAt: ticket.updatedAt,
            };
        })
    );

    // Get total count
    const countResult = await db
        .select({ count: count() })
        .from(supportTickets)
        .where(whereClause);

    // Get stats
    const statsData = await db
        .select({
            status: supportTickets.status,
            count: count(),
        })
        .from(supportTickets)
        .groupBy(supportTickets.status);

    const urgentCount = await db
        .select({ count: count() })
        .from(supportTickets)
        .where(eq(supportTickets.priority, 'urgent'));

    const stats: TicketStats = {
        open: Number(statsData.find((s) => s.status === 'open')?.count || 0),
        inProgress: Number(statsData.find((s) => s.status === 'in_progress')?.count || 0),
        urgent: Number(urgentCount[0]?.count || 0),
        resolved: Number(statsData.find((s) => s.status === 'resolved')?.count || 0),
    };

    return {
        tickets: enrichedTickets,
        totalCount: Number(countResult[0]?.count || 0),
        stats,
    };
}

export async function updateTicketStatus(
    adminId: string,
    ticketId: string,
    newStatus: string
): Promise<{ success: boolean; message?: string }> {
    try {
        await db
            .update(supportTickets)
            .set({
                status: newStatus as any,
                updatedAt: new Date(),
            })
            .where(eq(supportTickets.id, ticketId));

        await logAdminActivity(adminId, "update_ticket_status", "ticket", ticketId, {
            newStatus,
        });

        revalidatePath("/admin/support");
        return { success: true };
    } catch (error) {
        console.error("Error updating ticket:", error);
        return { success: false, message: "Failed to update ticket" };
    }
}

export async function assignTicket(
    adminId: string,
    ticketId: string,
    assignedToId: string | null
): Promise<{ success: boolean; message?: string }> {
    try {
        await db
            .update(supportTickets)
            .set({
                assignedToId,
                updatedAt: new Date(),
            })
            .where(eq(supportTickets.id, ticketId));

        await logAdminActivity(adminId, "assign_ticket", "ticket", ticketId, {
            assignedToId,
        });

        revalidatePath("/admin/support");
        return { success: true };
    } catch (error) {
        console.error("Error assigning ticket:", error);
        return { success: false, message: "Failed to assign ticket" };
    }
}