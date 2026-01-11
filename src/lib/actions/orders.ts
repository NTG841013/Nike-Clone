"use server";

import { db } from "@/lib/db";
import { orders, orderItems, cartItems, carts, payments, productVariants, products, productImages, users } from "@/lib/db/schema";
import { eq, and, isNull } from "drizzle-orm";
import { stripe } from "@/lib/stripe/client";

export type OrderDetails = {
    id: string;
    status: string;
    totalAmount: string;
    createdAt: Date;
    items: Array<{
        id: string;
        productName: string;
        quantity: number;
        priceAtPurchase: string;
        size: string | null;
        color: string | null;
        imageUrl: string | null;
    }>;
    user: {
        name: string | null;
        email: string;
    } | null;
};

export type UserOrder = {
    id: string;
    productId: string;
    productName: string;
    quantity: number;
    priceAtPurchase: string;
    size: string | null;
    color: string | null;
    imageUrl: string | null;
    status: string;
    createdAt: Date;
    estimatedDelivery?: Date;
    deliveryDate?: Date;
};

export async function createOrder(
    stripeSessionId: string,
    userId?: string | null
): Promise<{ success: boolean; orderId?: string; message?: string }> {
    try {
        // Verify the Stripe session
        const session = await stripe.checkout.sessions.retrieve(stripeSessionId, {
            expand: ["line_items"],
        });

        if (session.payment_status !== "paid") {
            return { success: false, message: "Payment not completed" };
        }

        // Get cart ID from metadata
        const cartId = session.metadata?.cartId;
        if (!cartId) {
            return { success: false, message: "Cart ID not found in session metadata" };
        }

        // Check if order already exists for this cart
        const existingOrder = await db
            .select()
            .from(orders)
            .where(eq(orders.id, cartId))
            .limit(1);

        if (existingOrder.length > 0) {
            console.log("Order already exists for cart:", cartId);
            return { success: true, orderId: existingOrder[0].id };
        }

        // Fetch cart items
        const items = await db
            .select({
                id: cartItems.id,
                productVariantId: cartItems.productVariantId,
                quantity: cartItems.quantity,
                price: productVariants.price,
                salePrice: productVariants.salePrice,
                productId: products.id,
                productName: products.name,
            })
            .from(cartItems)
            .innerJoin(productVariants, eq(productVariants.id, cartItems.productVariantId))
            .innerJoin(products, eq(products.id, productVariants.productId))
            .where(eq(cartItems.cartId, cartId));

        if (items.length === 0) {
            return { success: false, message: "Cart is empty" };
        }

        // Calculate total (in cents, converted from Stripe)
        const totalAmount = session.amount_total ? (session.amount_total / 100).toString() : "0";

        // Create order using cart ID as order ID (ensures UUID compatibility)
        const newOrder = await db
            .insert(orders)
            .values({
                id: cartId,
                userId: userId || null,
                status: "paid",
                totalAmount,
                shippingAddressId: null,
                billingAddressId: null,
            })
            .returning();

        console.log("Created order:", newOrder[0].id);

        // Create order items
        for (const item of items) {
            const priceAtPurchase = item.salePrice || item.price;
            await db.insert(orderItems).values({
                orderId: newOrder[0].id,
                productVariantId: item.productVariantId,
                quantity: item.quantity,
                priceAtPurchase,
            });
        }

        console.log("Created order items for order:", newOrder[0].id);

        // Create payment record
        await db.insert(payments).values({
            orderId: newOrder[0].id,
            method: "stripe",
            status: "completed",
            paidAt: new Date(),
            transactionId: session.payment_intent as string || stripeSessionId,
        });

        console.log("Created payment record for order:", newOrder[0].id);

        // Clear the cart items
        const deletedItems = await db
            .delete(cartItems)
            .where(eq(cartItems.cartId, cartId))
            .returning();

        console.log("Cleared cart items:", deletedItems.length);

        // Delete the cart itself to allow new carts
        await db.delete(carts).where(eq(carts.id, cartId));

        console.log("Deleted cart:", cartId);

        return { success: true, orderId: newOrder[0].id };
    } catch (error) {
        console.error("Error creating order:", error);
        return { success: false, message: "Failed to create order" };
    }
}

export async function getOrder(orderId: string): Promise<OrderDetails | null> {
    try {
        const order = await db
            .select({
                id: orders.id,
                status: orders.status,
                totalAmount: orders.totalAmount,
                createdAt: orders.createdAt,
                userId: orders.userId,
            })
            .from(orders)
            .where(eq(orders.id, orderId))
            .limit(1);

        if (!order.length) return null;

        // Fetch order items
        const items = await db
            .select({
                id: orderItems.id,
                quantity: orderItems.quantity,
                priceAtPurchase: orderItems.priceAtPurchase,
                productId: products.id,
                productName: products.name,
                variantId: productVariants.id,
            })
            .from(orderItems)
            .innerJoin(productVariants, eq(productVariants.id, orderItems.productVariantId))
            .innerJoin(products, eq(products.id, productVariants.productId))
            .where(eq(orderItems.orderId, orderId));

        // Enrich items with variant details and images
        const enrichedItems = await Promise.all(
            items.map(async (item) => {
                const variant = await db.query.productVariants.findFirst({
                    where: eq(productVariants.id, item.variantId),
                    with: {
                        size: true,
                        color: true,
                    },
                });

                const image = await db
                    .select({ url: productImages.url })
                    .from(productImages)
                    .where(
                        and(
                            eq(productImages.productId, item.productId),
                            isNull(productImages.variantId)
                        )
                    )
                    .orderBy(productImages.isPrimary, productImages.sortOrder)
                    .limit(1);

                return {
                    id: item.id,
                    productName: item.productName,
                    quantity: item.quantity,
                    priceAtPurchase: item.priceAtPurchase,
                    size: variant?.size?.name || null,
                    color: variant?.color?.name || null,
                    imageUrl: image[0]?.url || null,
                };
            })
        );

        // Fetch user details if exists
        let userDetails = null;
        if (order[0].userId) {
            const user = await db
                .select({
                    name: users.name,
                    email: users.email,
                })
                .from(users)
                .where(eq(users.id, order[0].userId))
                .limit(1);

            if (user.length) {
                userDetails = {
                    name: user[0].name,
                    email: user[0].email,
                };
            }
        }

        return {
            id: order[0].id,
            status: order[0].status,
            totalAmount: order[0].totalAmount,
            createdAt: order[0].createdAt,
            items: enrichedItems,
            user: userDetails,
        };
    } catch (error) {
        console.error("Error fetching order:", error);
        return null;
    }
}

export async function getUserOrders(userId: string): Promise<UserOrder[]> {
    try {
        const userOrders = await db
            .select({
                orderId: orders.id,
                orderStatus: orders.status,
                orderCreatedAt: orders.createdAt,
                itemId: orderItems.id,
                quantity: orderItems.quantity,
                priceAtPurchase: orderItems.priceAtPurchase,
                productId: products.id,
                productName: products.name,
                variantId: productVariants.id,
            })
            .from(orders)
            .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
            .innerJoin(productVariants, eq(productVariants.id, orderItems.productVariantId))
            .innerJoin(products, eq(products.id, productVariants.productId))
            .where(eq(orders.userId, userId))
            .orderBy(orders.createdAt);

        // Enrich with variant details and images
        const enrichedOrders = await Promise.all(
            userOrders.map(async (order) => {
                const variant = await db.query.productVariants.findFirst({
                    where: eq(productVariants.id, order.variantId),
                    with: {
                        size: true,
                        color: true,
                    },
                });

                const image = await db
                    .select({ url: productImages.url })
                    .from(productImages)
                    .where(
                        and(
                            eq(productImages.productId, order.productId),
                            isNull(productImages.variantId)
                        )
                    )
                    .orderBy(productImages.isPrimary, productImages.sortOrder)
                    .limit(1);

                // Calculate estimated delivery (30 days from order)
                const estimatedDelivery = new Date(order.orderCreatedAt);
                estimatedDelivery.setDate(estimatedDelivery.getDate() + 30);

                // If order is delivered, set delivery date
                const deliveryDate =
                    order.orderStatus === "delivered" ? order.orderCreatedAt : undefined;

                return {
                    id: order.orderId,
                    productId: order.productId,
                    productName: order.productName,
                    quantity: order.quantity,
                    priceAtPurchase: order.priceAtPurchase,
                    size: variant?.size?.name || null,
                    color: variant?.color?.name || null,
                    imageUrl: image[0]?.url || null,
                    status: order.orderStatus,
                    createdAt: order.orderCreatedAt,
                    estimatedDelivery,
                    deliveryDate,
                };
            })
        );

        return enrichedOrders;
    } catch (error) {
        console.error("Error fetching user orders:", error);
        return [];
    }
}
export async function cancelOrder(
    orderId: string,
    userId?: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Verify order exists and belongs to user if userId provided
        const order = await db
            .select()
            .from(orders)
            .where(eq(orders.id, orderId))
            .limit(1);

        if (!order.length) {
            return { success: false, message: "Order not found" };
        }

        if (userId && order[0].userId !== userId) {
            return { success: false, message: "Unauthorized" };
        }

        // Check if order can be cancelled
        if (order[0].status === 'delivered' || order[0].status === 'cancelled') {
            return { success: false, message: `Cannot cancel ${order[0].status} order` };
        }

        // Update order status
        await db
            .update(orders)
            .set({ status: 'cancelled' })
            .where(eq(orders.id, orderId));

        revalidatePath('/account');
        revalidatePath(`/orders/${orderId}`);

        return { success: true };
    } catch (error) {
        console.error("Error cancelling order:", error);
        return { success: false, message: "Failed to cancel order" };
    }
}