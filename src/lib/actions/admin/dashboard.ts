// src/lib/actions/admin/dashboard.ts
"use server";

import { db } from "@/lib/db";
import { orders, orderItems, products, productVariants } from "@/lib/db/schema";
import { eq, gte, sql, desc } from "drizzle-orm";
import {users} from "@/lib/db/schema";

export type DashboardStats = {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    lowStockProducts: number;
    revenueChange: number;
    ordersChange: number;
};

export type RecentOrder = {
    id: string;
    customerEmail: string;
    total: number;
    status: string;
    createdAt: Date;
};

export type TopProduct = {
    id: string;
    name: string;
    totalSold: number;
    revenue: number;
};

export async function getDashboardStats(): Promise<DashboardStats> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    // Current period (last 30 days)
    const currentStats = await db
        .select({
            totalRevenue: sql<number>`COALESCE(SUM(CAST(${orders.totalAmount} AS NUMERIC)), 0)`,
            totalOrders: sql<number>`COUNT(*)`,
        })
        .from(orders)
        .where(gte(orders.createdAt, thirtyDaysAgo));

    // Previous period (30-60 days ago)
    const previousStats = await db
        .select({
            totalRevenue: sql<number>`COALESCE(SUM(CAST(${orders.totalAmount} AS NUMERIC)), 0)`,
            totalOrders: sql<number>`COUNT(*)`,
        })
        .from(orders)
        .where(
            sql`${orders.createdAt} >= ${sixtyDaysAgo} AND ${orders.createdAt} < ${thirtyDaysAgo}`
        );

    // Pending orders
    const pendingOrders = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(orders)
        .where(eq(orders.status, 'pending'));

    // Low stock products (less than 10 items)
    const lowStock = await db
        .select({ count: sql<number>`COUNT(DISTINCT ${productVariants.productId})` })
        .from(productVariants)
        .where(sql`${productVariants.inStock} < 10`);

    const current = currentStats[0];
    const previous = previousStats[0] || { totalRevenue: 0, totalOrders: 0 };

    const revenueChange = previous.totalRevenue > 0
        ? ((current.totalRevenue - previous.totalRevenue) / previous.totalRevenue) * 100
        : 0;

    const ordersChange = previous.totalOrders > 0
        ? ((current.totalOrders - previous.totalOrders) / previous.totalOrders) * 100
        : 0;

    return {
        totalRevenue: Number(current.totalRevenue),
        totalOrders: Number(current.totalOrders),
        pendingOrders: Number(pendingOrders[0]?.count || 0),
        lowStockProducts: Number(lowStock[0]?.count || 0),
        revenueChange: Number(revenueChange.toFixed(1)),
        ordersChange: Number(ordersChange.toFixed(1)),
    };
}

export async function getRecentOrders(limit: number = 10): Promise<RecentOrder[]> {
    const recentOrders = await db
        .select({
            id: orders.id,
            customerEmail: sql<string>`COALESCE(users.email, 'Guest')`,
            total: orders.totalAmount,
            status: orders.status,
            createdAt: orders.createdAt,
        })
        .from(orders)
        .leftJoin(users, eq(users.id, orders.userId))
        .orderBy(desc(orders.createdAt))
        .limit(limit);

    return recentOrders.map(order => ({
        id: order.id,
        customerEmail: order.customerEmail,
        total: Number(order.total),
        status: order.status,
        createdAt: order.createdAt,
    }));
}

export async function getTopProducts(limit: number = 5): Promise<TopProduct[]> {
    const topProducts = await db
        .select({
            productId: products.id,
            productName: products.name,
            totalSold: sql<number>`SUM(${orderItems.quantity})`,
            revenue: sql<number>`SUM(CAST(${orderItems.priceAtPurchase} AS NUMERIC) * ${orderItems.quantity})`,
        })
        .from(orderItems)
        .innerJoin(productVariants, eq(productVariants.id, orderItems.productVariantId))
        .innerJoin(products, eq(products.id, productVariants.productId))
        .groupBy(products.id, products.name)
        .orderBy(desc(sql`SUM(${orderItems.quantity})`))
        .limit(limit);

    return topProducts.map(p => ({
        id: p.productId,
        name: p.productName,
        totalSold: Number(p.totalSold),
        revenue: Number(p.revenue),
    }));
}