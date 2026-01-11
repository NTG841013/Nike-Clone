"use server";

import { db } from "@/lib/db";
import { orders, orderItems, productVariants, products, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export type InvoiceData = {
    invoiceNumber: string;
    orderDate: Date;
    customer: {
        name: string | null;
        email: string;
    };
    items: Array<{
        name: string;
        sku: string;
        quantity: number;
        unitPrice: string;
        totalPrice: string;
    }>;
    subtotal: string;
    tax: string;
    total: string;
};

export async function getInvoiceData(orderId: string): Promise<InvoiceData | null> {
    try {
        const order = await db.query.orders.findFirst({
            where: eq(orders.id, orderId),
            with: {
                user: true,
            },
        });

        if (!order) return null;

        const items = await db
            .select({
                productName: products.name,
                sku: productVariants.sku,
                quantity: orderItems.quantity,
                priceAtPurchase: orderItems.priceAtPurchase,
            })
            .from(orderItems)
            .innerJoin(productVariants, eq(productVariants.id, orderItems.productVariantId))
            .innerJoin(products, eq(products.id, productVariants.productId))
            .where(eq(orderItems.orderId, orderId));

        const subtotal = items.reduce((sum, item) =>
            sum + (Number(item.priceAtPurchase) * item.quantity), 0
        );

        const tax = subtotal * 0.15; // 15% tax
        const total = Number(order.totalAmount);

        return {
            invoiceNumber: `INV-${order.id.substring(0, 8).toUpperCase()}`,
            orderDate: order.createdAt,
            customer: {
                name: order.user?.name || null,
                email: order.user?.email || "Guest",
            },
            items: items.map(item => ({
                name: item.productName,
                sku: item.sku,
                quantity: item.quantity,
                unitPrice: item.priceAtPurchase,
                totalPrice: (Number(item.priceAtPurchase) * item.quantity).toFixed(2),
            })),
            subtotal: subtotal.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2),
        };
    } catch (error) {
        console.error("Error fetching invoice data:", error);
        return null;
    }
}

export async function generateInvoicePDF(orderId: string): Promise<{ success: boolean; message?: string }> {
    try {
        const invoiceData = await getInvoiceData(orderId);

        if (!invoiceData) {
            return { success: false, message: "Order not found" };
        }

        // In production, you would generate a PDF here using a library like jsPDF or puppeteer
        // For now, we'll just return success
        return { success: true };
    } catch (error) {
        console.error("Error generating invoice:", error);
        return { success: false, message: "Failed to generate invoice" };
    }
}