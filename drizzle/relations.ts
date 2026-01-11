import { relations } from "drizzle-orm/relations";
import { users, accounts, addresses, categories, products, productImages, productVariants, colors, sizes, genders, brands, carts, cartItems, wishlists, guests, orders, payments, sessions, productCollections, collections, reviews, orderItems, stripeCustomers, shipments, shipmentUpdates, refunds, stripePaymentMethods, userRoles, adminActivityLog, passwordResetTokens } from "./schema";

export const accountsRelations = relations(accounts, ({one}) => ({
	user: one(users, {
		fields: [accounts.userId],
		references: [users.id]
	}),
}));

export const usersRelations = relations(users, ({many}) => ({
	accounts: many(accounts),
	addresses: many(addresses),
	wishlists: many(wishlists),
	carts: many(carts),
	orders: many(orders),
	sessions: many(sessions),
	reviews: many(reviews),
	stripeCustomers: many(stripeCustomers),
	refunds: many(refunds),
	stripePaymentMethods: many(stripePaymentMethods),
	userRoles: many(userRoles),
	adminActivityLogs: many(adminActivityLog),
	passwordResetTokens: many(passwordResetTokens),
}));

export const addressesRelations = relations(addresses, ({one, many}) => ({
	user: one(users, {
		fields: [addresses.userId],
		references: [users.id]
	}),
	orders_shippingAddressId: many(orders, {
		relationName: "orders_shippingAddressId_addresses_id"
	}),
	orders_billingAddressId: many(orders, {
		relationName: "orders_billingAddressId_addresses_id"
	}),
}));

export const categoriesRelations = relations(categories, ({one, many}) => ({
	category: one(categories, {
		fields: [categories.parentId],
		references: [categories.id],
		relationName: "categories_parentId_categories_id"
	}),
	categories: many(categories, {
		relationName: "categories_parentId_categories_id"
	}),
	products: many(products),
}));

export const productImagesRelations = relations(productImages, ({one}) => ({
	product: one(products, {
		fields: [productImages.productId],
		references: [products.id]
	}),
	productVariant: one(productVariants, {
		fields: [productImages.variantId],
		references: [productVariants.id]
	}),
}));

export const productsRelations = relations(products, ({one, many}) => ({
	productImages: many(productImages),
	productVariants: many(productVariants),
	category: one(categories, {
		fields: [products.categoryId],
		references: [categories.id]
	}),
	gender: one(genders, {
		fields: [products.genderId],
		references: [genders.id]
	}),
	brand: one(brands, {
		fields: [products.brandId],
		references: [brands.id]
	}),
	wishlists: many(wishlists),
	productCollections: many(productCollections),
	reviews: many(reviews),
}));

export const productVariantsRelations = relations(productVariants, ({one, many}) => ({
	productImages: many(productImages),
	product: one(products, {
		fields: [productVariants.productId],
		references: [products.id]
	}),
	color: one(colors, {
		fields: [productVariants.colorId],
		references: [colors.id]
	}),
	size: one(sizes, {
		fields: [productVariants.sizeId],
		references: [sizes.id]
	}),
	cartItems: many(cartItems),
	orderItems: many(orderItems),
}));

export const colorsRelations = relations(colors, ({many}) => ({
	productVariants: many(productVariants),
}));

export const sizesRelations = relations(sizes, ({many}) => ({
	productVariants: many(productVariants),
}));

export const gendersRelations = relations(genders, ({many}) => ({
	products: many(products),
}));

export const brandsRelations = relations(brands, ({many}) => ({
	products: many(products),
}));

export const cartItemsRelations = relations(cartItems, ({one}) => ({
	cart: one(carts, {
		fields: [cartItems.cartId],
		references: [carts.id]
	}),
	productVariant: one(productVariants, {
		fields: [cartItems.productVariantId],
		references: [productVariants.id]
	}),
}));

export const cartsRelations = relations(carts, ({one, many}) => ({
	cartItems: many(cartItems),
	user: one(users, {
		fields: [carts.userId],
		references: [users.id]
	}),
	guest: one(guests, {
		fields: [carts.guestId],
		references: [guests.id]
	}),
}));

export const wishlistsRelations = relations(wishlists, ({one}) => ({
	user: one(users, {
		fields: [wishlists.userId],
		references: [users.id]
	}),
	product: one(products, {
		fields: [wishlists.productId],
		references: [products.id]
	}),
}));

export const guestsRelations = relations(guests, ({many}) => ({
	carts: many(carts),
}));

export const ordersRelations = relations(orders, ({one, many}) => ({
	user: one(users, {
		fields: [orders.userId],
		references: [users.id]
	}),
	address_shippingAddressId: one(addresses, {
		fields: [orders.shippingAddressId],
		references: [addresses.id],
		relationName: "orders_shippingAddressId_addresses_id"
	}),
	address_billingAddressId: one(addresses, {
		fields: [orders.billingAddressId],
		references: [addresses.id],
		relationName: "orders_billingAddressId_addresses_id"
	}),
	payments: many(payments),
	orderItems: many(orderItems),
	shipments: many(shipments),
	refunds: many(refunds),
}));

export const paymentsRelations = relations(payments, ({one}) => ({
	order: one(orders, {
		fields: [payments.orderId],
		references: [orders.id]
	}),
}));

export const sessionsRelations = relations(sessions, ({one}) => ({
	user: one(users, {
		fields: [sessions.userId],
		references: [users.id]
	}),
}));

export const productCollectionsRelations = relations(productCollections, ({one}) => ({
	product: one(products, {
		fields: [productCollections.productId],
		references: [products.id]
	}),
	collection: one(collections, {
		fields: [productCollections.collectionId],
		references: [collections.id]
	}),
}));

export const collectionsRelations = relations(collections, ({many}) => ({
	productCollections: many(productCollections),
}));

export const reviewsRelations = relations(reviews, ({one}) => ({
	product: one(products, {
		fields: [reviews.productId],
		references: [products.id]
	}),
	user: one(users, {
		fields: [reviews.userId],
		references: [users.id]
	}),
}));

export const orderItemsRelations = relations(orderItems, ({one}) => ({
	order: one(orders, {
		fields: [orderItems.orderId],
		references: [orders.id]
	}),
	productVariant: one(productVariants, {
		fields: [orderItems.productVariantId],
		references: [productVariants.id]
	}),
}));

export const stripeCustomersRelations = relations(stripeCustomers, ({one}) => ({
	user: one(users, {
		fields: [stripeCustomers.userId],
		references: [users.id]
	}),
}));

export const shipmentsRelations = relations(shipments, ({one, many}) => ({
	order: one(orders, {
		fields: [shipments.orderId],
		references: [orders.id]
	}),
	shipmentUpdates: many(shipmentUpdates),
}));

export const shipmentUpdatesRelations = relations(shipmentUpdates, ({one}) => ({
	shipment: one(shipments, {
		fields: [shipmentUpdates.shipmentId],
		references: [shipments.id]
	}),
}));

export const refundsRelations = relations(refunds, ({one}) => ({
	order: one(orders, {
		fields: [refunds.orderId],
		references: [orders.id]
	}),
	user: one(users, {
		fields: [refunds.userId],
		references: [users.id]
	}),
}));

export const stripePaymentMethodsRelations = relations(stripePaymentMethods, ({one}) => ({
	user: one(users, {
		fields: [stripePaymentMethods.userId],
		references: [users.id]
	}),
}));

export const userRolesRelations = relations(userRoles, ({one}) => ({
	user: one(users, {
		fields: [userRoles.userId],
		references: [users.id]
	}),
}));

export const adminActivityLogRelations = relations(adminActivityLog, ({one}) => ({
	user: one(users, {
		fields: [adminActivityLog.adminId],
		references: [users.id]
	}),
}));

export const passwordResetTokensRelations = relations(passwordResetTokens, ({one}) => ({
	user: one(users, {
		fields: [passwordResetTokens.userId],
		references: [users.id]
	}),
}));