// src/components/TrendingSection.tsx
import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function TrendingSection() {
    return (
        <section className="py-16">
            <div className="mx-auto max-w-7xl">
                <h2 className="mb-8 text-lead font-medium text-dark-900">
                    Trending Now
                </h2>

                <div className="space-y-6">
                    {/* Large Featured Image */}
                    <Link
                        href="/products?featured=react-presto"
                        className="group relative block overflow-hidden rounded-xl bg-dark-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-500 focus-visible:ring-offset-2"
                    >
                        <div className="relative aspect-[21/9]">
                            <Image
                                src="/trending-1.png"
                                alt="React Presto shoes"
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                sizes="(max-width: 1280px) 100vw, 1280px"
                            />

                            {/* Overlay Content */}
                            <div className="absolute inset-0 bg-gradient-to-r from-dark-900/60 to-transparent" />

                            <div className="absolute left-8 top-1/2 -translate-y-1/2 space-y-4 text-light-100">
                                <h3 className="text-[64px] font-black leading-none tracking-tight">
                                    REACT PRESTO
                                </h3>
                                <p className="max-w-md text-lead">
                                    With React foam for the most comfortable Presto ever.
                                </p>
                                <span className="inline-block rounded-full bg-light-100 px-6 py-3 text-body-medium text-dark-900 transition-transform group-hover:scale-105">
                  Shop Now
                </span>
                            </div>
                        </div>
                    </Link>

                    {/* Two Column Grid */}
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {/* Air Max Dia */}
                        <Link
                            href="/products?collection=air-max-dia"
                            className="group relative block overflow-hidden rounded-xl bg-light-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-500 focus-visible:ring-offset-2"
                        >
                            <div className="relative aspect-[16/9]">
                                <Image
                                    src="/trending-2.png"
                                    alt="Summer Must-Haves: Air Max Dia"
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/70 to-transparent" />

                                <div className="absolute bottom-8 left-8 text-light-100">
                                    <h4 className="text-heading-2 font-bold">
                                        Summer Must-Haves: Air Max Dia
                                    </h4>
                                </div>
                            </div>
                        </Link>

                        {/* Air Jordan 11 */}
                        <Link
                            href="/products?collection=air-jordan-11"
                            className="group relative block overflow-hidden rounded-xl bg-light-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-500 focus-visible:ring-offset-2"
                        >
                            <div className="relative aspect-[16/9]">
                                <Image
                                    src="/trending-3.png"
                                    alt="Air Jordan 11 Retro Low LE"
                                    fill
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                    sizes="(max-width: 768px) 100vw, 50vw"
                                />

                                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/70 to-transparent" />

                                <div className="absolute bottom-8 left-8 text-light-100">
                                    <h4 className="text-heading-2 font-bold">
                                        Air Jordan 11 Retro Low LE
                                    </h4>
                                </div>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}