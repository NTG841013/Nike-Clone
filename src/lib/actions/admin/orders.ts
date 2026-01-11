// src/lib/actions/admin/orders.ts
"use server";

import { db } from "@/lib/db";
import { orders, orderItems, users, productVariants, products } from "@/lib/db/schema";
import { eq, ilike, or, desc, sql, count } from "drizzle-orm";
import { logAdminActivity } from "./activity";
import { revalidatePath } from "next/cache";

export type AdminOrder = {
    id: string;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    totalAmount: string;
    status: string;
    itemCount: number;
    createdAt: Date;
};

export type OrderStats = {
    total: number;
    pending: number;
    processing: number;
    completed: number;
};

export async function getAdminOrders({
                                         status,
                                         search,
                                         page = 1,
                                         limit = 20,
                                     }: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
}): Promise<{
    orders: AdminOrder[];
    totalCount: number;
    stats: OrderStats;
}> {
    const offset = (page - 1) * limit;

    // Build where conditions
    const conditions: any[] = [];

    if (status) {
        conditions.push(eq(orders.status, status as any));
    }

    if (search && search.trim()) {
        const searchPattern = `%${search.trim()}%`;
        conditions.push(
            or(
                ilike(users.email, searchPattern),
                ilike(users.name, searchPattern),
                sql`${orders.id}::text ILIKE ${searchPattern}`
            )
        );
    }

    const whereClause = conditions.length > 0 ? sql`${sql.join(conditions, sql` AND `)}` : undefined;

    // Get orders with customer info
    const ordersData = await db
        .select({
            id: orders.id,
            status: orders.status,
            totalAmount: orders.totalAmount,
            createdAt: orders.createdAt,
            userId: orders.userId,
            userName: users.name,
            userEmail: users.email,
        })
        .from(orders)
        .leftJoin(users, eq(users.id, orders.userId))
        .where(whereClause)
        .orderBy(desc(orders.createdAt))
        .limit(limit)
        .offset(offset);

    // Enrich with item counts
    const enrichedOrders = await Promise.all(
        ordersData.map(async (order) => {
            const itemData = await db
                .select({
                    count: sql<number>`COUNT(*)`,
                })
                .from(orderItems)
                .where(eq(orderItems.orderId, order.id));

            return {
                id: order.id,
                orderNumber: `#${order.id.substring(0, 8).toUpperCase()}`,
                customerName: order.userName || "Guest",
                customerEmail: order.userEmail || "N/A",
                totalAmount: order.totalAmount,
                status: order.status,
                itemCount: Number(itemData[0]?.count || 0),
                createdAt: order.createdAt,
            };
        })
    );

    // Get total count
    const countResult = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(orders)
        .leftJoin(users, eq(users.id, orders.userId))
        .where(whereClause);

    // Get stats
    const statsData = await db
        .select({
            status: orders.status,
            count: count(),
        })
        .from(orders)
        .groupBy(orders.status);

    const stats: OrderStats = {
        total: Number(countResult[0]?.count || 0),
        pending: Number(statsData.find((s) => s.status === "pending")?.count || 0),
        processing: Number(
            statsData.find((s) => s.status === "paid" || s.status === "shipped")?.count || 0
        ),
        completed: Number(statsData.find((s) => s.status === "delivered")?.count || 0),
    };

    return {
        orders: enrichedOrders,
        totalCount: Number(countResult[0]?.count || 0),
        stats,
    };
}

export async function updateOrderStatus(
    adminId: string,
    orderId: string,
    newStatus: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Update order
        await db
            .update(orders)
            .set({ status: newStatus as any })
            .where(eq(orders.id, orderId));

        // Log activity
        await logAdminActivity(adminId, "update_order_status", "order", orderId, {
            newStatus,
        });

        revalidatePath("/admin/orders");
        return { success: true };
    } catch (error) {
        console.error("Error updating order status:", error);
        return { success: false, message: "Failed to update order status" };
    }
}

export async function getOrderDetails(orderId: string) {
    try {
        const order = await db.query.orders.findFirst({
            where: eq(orders.id, orderId),
            with: {
                user: true,
                shippingAddress: true,
                billingAddress: true,
            },
        });

        if (!order) return null;

        // Get order items with product details
        const items = await db
            .select({
                id: orderItems.id,
                quantity: orderItems.quantity,
                priceAtPurchase: orderItems.priceAtPurchase,
                productName: products.name,
                variantSku: productVariants.sku,
            })
            .from(orderItems)
            .innerJoin(productVariants, eq(productVariants.id, orderItems.productVariantId))
            .innerJoin(products, eq(products.id, productVariants.productId))
            .where(eq(orderItems.orderId, orderId));

        return {
            order,
            items,
        };
    } catch (error) {
        console.error("Error fetching order details:", error);
        return null;
    }
}

export async function generateShippingLabel(
    adminId: string,
    orderId: string
): Promise<{ success: boolean; labelUrl?: string; message?: string }> {
    try {
        // In a real implementation, integrate with shipping provider API
        // For now, we'll create a mock label

        const order = await getOrderDetails(orderId);
        if (!order) {
            return { success: false, message: "Order not found" };
        }

        // Mock label generation
        const labelUrl = `/api/admin/orders/${orderId}/label`;

        await logAdminActivity(adminId, "generate_shipping_label", "order", orderId);

        return { success: true, labelUrl };
    } catch (error) {
        console.error("Error generating shipping label:", error);
        return { success: false, message: "Failed to generate shipping label" };
    }
}