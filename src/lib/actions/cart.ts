"use server";

import { db } from "@/lib/db";
import { cartItems, carts, productVariants, products, productImages } from "@/lib/db/schema";
import { and, eq, isNull } from "drizzle-orm";
import { getCurrentUser, guestSession, createGuestSession } from "@/lib/auth/actions";
import { revalidatePath } from "next/cache";

export type CartItem = {
    id: string;
    cartId: string;
    productVariantId: string;
    quantity: number;
    variant: {
        id: string;
        sku: string;
        price: string;
        salePrice: string | null;
        inStock: number;
        size: { name: string } | null;
        color: { name: string; hexCode: string } | null;
    };
    product: {
        id: string;
        name: string;
        description: string;
    };
    image: string | null;
};

export type CartData = {
    id: string;
    items: CartItem[];
    subtotal: number;
    itemCount: number;
};

async function getOrCreateCart(): Promise<string> {
    const user = await getCurrentUser();

    if (user) {
        // Get or create user cart
        let cart = await db.select().from(carts).where(eq(carts.userId, user.id)).limit(1);

        if (!cart.length) {
            const newCart = await db.insert(carts).values({ userId: user.id }).returning();
            return newCart[0].id;
        }
        return cart[0].id;
    } else {
        // Handle guest session
        let { sessionToken } = await guestSession();

        if (!sessionToken) {
            const created = await createGuestSession();
            sessionToken = created.sessionToken;
        }

        if (!sessionToken) {
            throw new Error("Failed to create guest session");
        }

        // Find guest by session token
        const guest = await db.query.guests.findFirst({
            where: (guests, { eq }) => eq(guests.sessionToken, sessionToken!),
        });

        if (!guest) {
            throw new Error("Guest session not found");
        }

        // Get or create guest cart
        let cart = await db.select().from(carts).where(eq(carts.guestId, guest.id)).limit(1);

        if (!cart.length) {
            const newCart = await db.insert(carts).values({ guestId: guest.id }).returning();
            return newCart[0].id;
        }
        return cart[0].id;
    }
}

export async function getCart(): Promise<CartData | null> {
    try {
        const cartId = await getOrCreateCart();

        const items = await db
            .select({
                id: cartItems.id,
                cartId: cartItems.cartId,
                productVariantId: cartItems.productVariantId,
                quantity: cartItems.quantity,
                variantId: productVariants.id,
                sku: productVariants.sku,
                price: productVariants.price,
                salePrice: productVariants.salePrice,
                inStock: productVariants.inStock,
                productId: products.id,
                productName: products.name,
                productDescription: products.description,
            })
            .from(cartItems)
            .innerJoin(productVariants, eq(productVariants.id, cartItems.productVariantId))
            .innerJoin(products, eq(products.id, productVariants.productId))
            .where(eq(cartItems.cartId, cartId));

        // Fetch additional variant details (size, color) and images
        const enrichedItems: CartItem[] = [];
        let subtotal = 0;
        let itemCount = 0;

        for (const item of items) {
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

            const price = item.salePrice ? Number(item.salePrice) : Number(item.price);
            subtotal += price * item.quantity;
            itemCount += item.quantity;

            enrichedItems.push({
                id: item.id,
                cartId: item.cartId,
                productVariantId: item.productVariantId,
                quantity: item.quantity,
                variant: {
                    id: item.variantId,
                    sku: item.sku,
                    price: item.price,
                    salePrice: item.salePrice,
                    inStock: item.inStock,
                    size: variant?.size || null,
                    color: variant?.color || null,
                },
                product: {
                    id: item.productId,
                    name: item.productName,
                    description: item.productDescription,
                },
                image: image[0]?.url || null,
            });
        }

        return {
            id: cartId,
            items: enrichedItems,
            subtotal,
            itemCount,
        };
    } catch (error) {
        console.error("Error fetching cart:", error);
        return null;
    }
}

export async function addCartItem(productVariantId: string, quantity: number = 1): Promise<{ success: boolean; message?: string }> {
    try {
        const cartId = await getOrCreateCart();

        // Check if item already exists
        const existing = await db
            .select()
            .from(cartItems)
            .where(
                and(
                    eq(cartItems.cartId, cartId),
                    eq(cartItems.productVariantId, productVariantId)
                )
            )
            .limit(1);

        if (existing.length > 0) {
            // Update quantity
            await db
                .update(cartItems)
                .set({ quantity: existing[0].quantity + quantity })
                .where(eq(cartItems.id, existing[0].id));
        } else {
            // Insert new item
            await db.insert(cartItems).values({
                cartId,
                productVariantId,
                quantity,
            });
        }

        // Update cart timestamp
        await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cartId));

        // DO NOT revalidate - causes redirect issues
        return { success: true };
    } catch (error) {
        console.error("Error adding cart item:", error);
        return { success: false, message: "Failed to add item to cart" };
    }
}

export async function updateCartItem(cartItemId: string, quantity: number): Promise<{ success: boolean; message?: string }> {
    try {
        if (quantity <= 0) {
            return removeCartItem(cartItemId);
        }

        await db
            .update(cartItems)
            .set({ quantity })
            .where(eq(cartItems.id, cartItemId));

        // Update cart timestamp
        const item = await db.select({ cartId: cartItems.cartId }).from(cartItems).where(eq(cartItems.id, cartItemId)).limit(1);
        if (item.length) {
            await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, item[0].cartId));
        }

        // DO NOT revalidate
        return { success: true };
    } catch (error) {
        console.error("Error updating cart item:", error);
        return { success: false, message: "Failed to update cart item" };
    }
}

export async function removeCartItem(cartItemId: string): Promise<{ success: boolean; message?: string }> {
    try {
        const item = await db.select({ cartId: cartItems.cartId }).from(cartItems).where(eq(cartItems.id, cartItemId)).limit(1);

        await db.delete(cartItems).where(eq(cartItems.id, cartItemId));

        // Update cart timestamp
        if (item.length) {
            await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, item[0].cartId));
        }

        // DO NOT revalidate
        return { success: true };
    } catch (error) {
        console.error("Error removing cart item:", error);
        return { success: false, message: "Failed to remove cart item" };
    }
}

export async function clearCart(): Promise<{ success: boolean; message?: string }> {
    try {
        const cartId = await getOrCreateCart();

        await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
        await db.update(carts).set({ updatedAt: new Date() }).where(eq(carts.id, cartId));

        // DO NOT revalidate
        return { success: true };
    } catch (error) {
        console.error("Error clearing cart:", error);
        return { success: false, message: "Failed to clear cart" };
    }
}

export async function getCartItemCount(): Promise<number> {
    try {
        const cart = await getCart();
        return cart?.itemCount || 0;
    } catch (error) {
        console.error("Error getting cart item count:", error);
        return 0;
    }
}