"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Search, X, TrendingUp, LogOut } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cart.store";
import { getCartItemCount } from "@/lib/actions/cart";
import { searchProducts, getTrendingProducts } from "@/lib/actions/search";
import { signOut } from "@/lib/auth/actions";

const NAV_LINKS = [
    { label: "Men", href: "/products?gender=men" },
    { label: "Women", href: "/products?gender=women" },
    { label: "Kids", href: "/products?gender=unisex" },
    { label: "Collections", href: "/collections" },
    { label: "Contact", href: "/contact" },
] as const;

interface SearchResult {
    id: string;
    name: string;
    imageUrl: string | null;
    price: number;
    category?: string;
}

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [trendingProducts, setTrendingProducts] = useState<SearchResult[]>([]);
    const [searchLoading, setSearchLoading] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { itemCount, setItemCount } = useCartStore();
    const router = useRouter();
    const searchRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Fetch cart count on mount
        getCartItemCount().then(setItemCount);

        // Load trending products
        loadTrendingProducts();
    }, [setItemCount]);

    // Handle scroll for border effect
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Close search when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setSearchOpen(false);
            }
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setShowUserMenu(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    async function loadTrendingProducts() {
        const trending = await getTrendingProducts();
        setTrendingProducts(trending);
    }

    // Search products with debounce
    useEffect(() => {
        const delayDebounce = setTimeout(async () => {
            if (searchQuery.trim().length >= 2) {
                setSearchLoading(true);
                const results = await searchProducts(searchQuery);
                setSearchResults(results);
                setSearchLoading(false);
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(delayDebounce);
    }, [searchQuery]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/products?search=${encodeURIComponent(searchQuery)}`);
            setSearchOpen(false);
            setSearchQuery("");
        }
    };

    const handleResultClick = (productId: string) => {
        router.push(`/products/${productId}`);
        setSearchOpen(false);
        setSearchQuery("");
        setSearchResults([]);
    };

    const handleLogout = async () => {
        await signOut();
        router.push("/");
        router.refresh();
    };

    return (
        <header className={`sticky top-0 z-50 bg-light-100/95 backdrop-blur-md transition-all ${
            scrolled ? "border-b border-light-300 shadow-sm" : ""
        }`}>
            <nav
                className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
                aria-label="Primary"
            >
                <Link href="/" aria-label="Nike Home" className="flex items-center">
                    <Image src="/logo.svg" alt="Nike" width={28} height={28} priority className="invert" />
                </Link>

                <ul className="hidden items-center gap-8 md:flex">
                    {NAV_LINKS.map((l) => (
                        <li key={l.href}>
                            <Link
                                href={l.href}
                                className="text-body text-dark-900 transition-colors hover:text-dark-700"
                            >
                                {l.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="hidden items-center gap-6 md:flex">
                    {/* Premium Search */}
                    <div ref={searchRef} className="relative">
                        <button
                            onClick={() => {
                                setSearchOpen(!searchOpen);
                                setTimeout(() => searchInputRef.current?.focus(), 100);
                            }}
                            className="flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-body text-dark-900 transition-all hover:border-dark-500 hover:shadow-sm"
                        >
                            <Search className="h-4 w-4" />
                            <span className="text-caption">Search</span>
                        </button>

                        {/* Premium Search Dropdown */}
                        {searchOpen && (
                            <div className="absolute right-0 top-full mt-3 w-[500px] rounded-2xl border border-light-300 bg-light-100 shadow-2xl">
                                <form onSubmit={handleSearchSubmit} className="p-6 pb-4">
                                    <div className="relative">
                                        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-500" />
                                        <input
                                            ref={searchInputRef}
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search for products..."
                                            className="w-full rounded-xl border-2 border-light-300 bg-light-200 py-3 pl-12 pr-12 text-body text-dark-900 transition-colors focus:border-dark-900 focus:outline-none"
                                        />
                                        {searchQuery && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearchQuery("");
                                                    setSearchResults([]);
                                                }}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-900"
                                            >
                                                <X className="h-5 w-5" />
                                            </button>
                                        )}
                                    </div>
                                </form>

                                {/* Search Results */}
                                {searchLoading && (
                                    <div className="flex items-center justify-center p-8">
                                        <div className="h-8 w-8 animate-spin rounded-full border-3 border-light-300 border-t-dark-900" />
                                    </div>
                                )}

                                {!searchLoading && searchResults.length > 0 && (
                                    <div className="max-h-96 overflow-y-auto border-t border-light-300">
                                        {searchResults.map((result) => (
                                            <button
                                                key={result.id}
                                                onClick={() => handleResultClick(result.id)}
                                                className="flex w-full items-center gap-4 p-4 transition-all hover:bg-light-200"
                                            >
                                                <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-light-200 ring-1 ring-light-300">
                                                    {result.imageUrl && (
                                                        <Image
                                                            src={result.imageUrl}
                                                            alt={result.name}
                                                            fill
                                                            sizes="64px"
                                                            className="object-cover"
                                                        />
                                                    )}
                                                </div>
                                                <div className="flex-1 text-left">
                                                    <p className="text-body-medium text-dark-900 line-clamp-1">
                                                        {result.name}
                                                    </p>
                                                    <p className="text-caption text-dark-700">
                                                        {result.category || "Men's Shoes"}
                                                    </p>
                                                </div>
                                                <p className="text-body-medium text-dark-900">
                                                    ${result.price.toFixed(2)}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Trending Products */}
                                {!searchQuery && trendingProducts.length > 0 && (
                                    <div className="border-t border-light-300 p-6">
                                        <div className="mb-4 flex items-center gap-2 text-caption font-medium text-dark-700">
                                            <TrendingUp className="h-4 w-4" />
                                            <span>Trending Now</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            {trendingProducts.slice(0, 4).map((product) => (
                                                <button
                                                    key={product.id}
                                                    onClick={() => handleResultClick(product.id)}
                                                    className="group flex items-center gap-3 rounded-lg border border-light-300 p-3 transition-all hover:border-dark-500 hover:shadow-md"
                                                >
                                                    <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md bg-light-200">
                                                        {product.imageUrl && (
                                                            <Image
                                                                src={product.imageUrl}
                                                                alt={product.name}
                                                                fill
                                                                sizes="48px"
                                                                className="object-cover transition-transform group-hover:scale-110"
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 text-left">
                                                        <p className="text-caption text-dark-900 line-clamp-1">
                                                            {product.name}
                                                        </p>
                                                        <p className="text-caption font-medium text-dark-900">
                                                            ${product.price.toFixed(2)}
                                                        </p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {!searchLoading && searchQuery.length >= 2 && searchResults.length === 0 && (
                                    <div className="p-8 text-center">
                                        <p className="text-body text-dark-700">No products found for "{searchQuery}"</p>
                                        <p className="mt-2 text-caption text-dark-500">Try different keywords</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* User Menu */}
                    <div ref={userMenuRef} className="relative">
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="text-body text-dark-900 transition-colors hover:text-dark-700"
                        >
                            Account
                        </button>

                        {showUserMenu && (
                            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-light-300 bg-light-100 py-2 shadow-xl">
                                <Link
                                    href="/account"
                                    className="block px-4 py-2 text-body text-dark-900 transition-colors hover:bg-light-200"
                                    onClick={() => setShowUserMenu(false)}
                                >
                                    My Account
                                </Link>
                                <Link
                                    href="/account?tab=orders"
                                    className="block px-4 py-2 text-body text-dark-900 transition-colors hover:bg-light-200"
                                    onClick={() => setShowUserMenu(false)}
                                >
                                    Orders
                                </Link>
                                <Link
                                    href="/account?tab=favorites"
                                    className="block px-4 py-2 text-body text-dark-900 transition-colors hover:bg-light-200"
                                    onClick={() => setShowUserMenu(false)}
                                >
                                    Favorites
                                </Link>
                                <hr className="my-2 border-light-300" />
                                <button
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-2 px-4 py-2 text-body text-[--color-red] transition-colors hover:bg-light-200"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>

                    <Link
                        href="/cart"
                        className="relative flex items-center gap-2 text-body text-dark-900 transition-colors hover:text-dark-700"
                    >
                        <ShoppingBag className="h-5 w-5" />
                        <span>Cart {itemCount > 0 && `(${itemCount})`}</span>
                        {itemCount > 0 && (
                            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[--color-red] text-[10px] font-medium text-light-100">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
                        )}
                    </Link>
                </div>

                <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-md p-2 md:hidden"
                    aria-controls="mobile-menu"
                    aria-expanded={open}
                    onClick={() => setOpen((v) => !v)}
                >
                    <span className="sr-only">Toggle navigation</span>
                    <span className="mb-1 block h-0.5 w-6 bg-dark-900"></span>
                    <span className="mb-1 block h-0.5 w-6 bg-dark-900"></span>
                    <span className="block h-0.5 w-6 bg-dark-900"></span>
                </button>
            </nav>

            <div
                id="mobile-menu"
                className={`border-t border-light-300 md:hidden ${open ? "block" : "hidden"}`}
            >
                <ul className="space-y-2 px-4 py-3">
                    {NAV_LINKS.map((l) => (
                        <li key={l.href}>
                            <Link
                                href={l.href}
                                className="block py-2 text-body text-dark-900 hover:text-dark-700"
                                onClick={() => setOpen(false)}
                            >
                                {l.label}
                            </Link>
                        </li>
                    ))}
                    <li className="flex items-center justify-between pt-2">
                        <Link href="/account" className="text-body">Account</Link>
                        <Link href="/cart" className="flex items-center gap-2 text-body">
                            <ShoppingBag className="h-5 w-5" />
                            Cart {itemCount > 0 && `(${itemCount})`}
                        </Link>
                        <button onClick={handleLogout} className="text-body text-[--color-red]">
                            Sign Out
                        </button>
                    </li>
                </ul>
            </div>
        </header>
    );
}