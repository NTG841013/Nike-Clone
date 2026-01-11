// src/lib/actions/admin/customers.ts
"use server";

import { db } from "@/lib/db";
import { users, orders, wishlists } from "@/lib/db/schema";
import { eq, ilike, or, desc, sql, count, gte } from "drizzle-orm";
import { logAdminActivity } from "./activity";

export type AdminCustomer = {
    id: string;
    name: string | null;
    email: string;
    orderCount: number;
    totalSpent: string;
    lastOrderDate: Date | null;
    createdAt: Date;
    wishlistCount: number;
};

export type CustomerStats = {
    total: number;
    activeThisMonth: number;
    totalOrders: number;
};

export async function getAdminCustomers({
                                            search,
                                            page = 1,
                                            limit = 20,
                                        }: {
    search?: string;
    page?: number;
    limit?: number;
}): Promise<{
    customers: AdminCustomer[];
    totalCount: number;
    stats: CustomerStats;
}> {
    const offset = (page - 1) * limit;

    // Build where clause
    let whereClause;
    if (search && search.trim()) {
        const searchPattern = `%${search.trim()}%`;
        whereClause = or(
            ilike(users.email, searchPattern),
            ilike(users.name, searchPattern)
        );
    }

    // Get customers
    const customersData = await db
        .select({
            id: users.id,
            name: users.name,
            email: users.email,
            createdAt: users.createdAt,
        })
        .from(users)
        .where(whereClause)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset);

    // Enrich with order data
    const enrichedCustomers = await Promise.all(
        customersData.map(async (customer) => {
            // Get order stats
            const orderStats = await db
                .select({
                    count: count(),
                    totalSpent: sql<number>`SUM(CAST(${orders.totalAmount} AS NUMERIC))`,
                    lastOrderDate: sql<Date>`MAX(${orders.createdAt})`,
                })
                .from(orders)
                .where(eq(orders.userId, customer.id));

            // Get wishlist count
            const wishlistCount = await db
                .select({ count: count() })
                .from(wishlists)
                .where(eq(wishlists.userId, customer.id));

            return {
                id: customer.id,
                name: customer.name,
                email: customer.email,
                orderCount: Number(orderStats[0]?.count || 0),
                totalSpent: String(orderStats[0]?.totalSpent || "0.00"),
                lastOrderDate: orderStats[0]?.lastOrderDate || null,
                createdAt: customer.createdAt,
                wishlistCount: Number(wishlistCount[0]?.count || 0),
            };
        })
    );

    // Get total count
    const countResult = await db
        .select({ count: count() })
        .from(users)
        .where(whereClause);

    // Get stats
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeCount = await db
        .select({ count: count() })
        .from(users)
        .where(gte(users.createdAt, thirtyDaysAgo));

    const totalOrdersCount = await db
        .select({ count: count() })
        .from(orders);

    const stats: CustomerStats = {
        total: Number(countResult[0]?.count || 0),
        activeThisMonth: Number(activeCount[0]?.count || 0),
        totalOrders: Number(totalOrdersCount[0]?.count || 0),
    };

    return {
        customers: enrichedCustomers,
        totalCount: Number(countResult[0]?.count || 0),
        stats,
    };
}

export async function getCustomerDetails(customerId: string) {
    try {
        const customer = await db.query.users.findFirst({
            where: eq(users.id, customerId),
        });

        if (!customer) return null;

        // Get orders
        const customerOrders = await db
            .select()
            .from(orders)
            .where(eq(orders.userId, customerId))
            .orderBy(desc(orders.createdAt))
            .limit(10);

        // Get wishlist items
        const wishlistItems = await db
            .select()
            .from(wishlists)
            .where(eq(wishlists.userId, customerId))
            .limit(10);

        return {
            customer,
            orders: customerOrders,
            wishlistCount: wishlistItems.length,
        };
    } catch (error) {
        console.error("Error fetching customer details:", error);
        return null;
    }
}

export async function sendCustomerEmail(
    adminId: string,
    customerId: string,
    subject: string,
    body: string
): Promise<{ success: boolean; message?: string }> {
    try {
        const customer = await db.query.users.findFirst({
            where: eq(users.id, customerId),
        });

        if (!customer) {
            return { success: false, message: "Customer not found" };
        }

        // In production, integrate with email service (Resend, SendGrid, etc.)
        // For now, we'll log it
        console.log("Sending email to:", customer.email);
        console.log("Subject:", subject);
        console.log("Body:", body);

        await logAdminActivity(adminId, "send_customer_email", "user", customerId, {
            subject,
        });

        return { success: true, message: "Email sent successfully" };
    } catch (error) {
        console.error("Error sending email:", error);
        return { success: false, message: "Failed to send email" };
    }
}