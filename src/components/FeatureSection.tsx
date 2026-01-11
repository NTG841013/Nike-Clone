// src/components/FeatureSection.tsx
import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function FeatureSection() {
    return (
        <section className="py-16">
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
                    {/* Text Content */}
                    <div className="space-y-6 lg:order-1 order-2">
                        <p className="text-lead font-medium text-dark-700">
                            Bold & Sporty
                        </p>

                        <h2 className="text-heading-1 font-black leading-tight text-dark-900">
                            NIKE REACT
                            <br />
                            PRESTO BY YOU
                        </h2>

                        <p className="max-w-lg text-lead text-dark-900">
                            Take advantage of brand new, proprietary cushioning technology with a fresh pair of Nike react shoes.
                        </p>

                        <Link
                            href="/products?tech=react"
                            className="inline-block rounded-full bg-dark-900 px-8 py-4 text-body-medium text-light-100 transition-all hover:opacity-90 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-500 focus-visible:ring-offset-2"
                        >
                            Shop Now
                        </Link>
                    </div>

                    {/* Feature Image */}
                    <div className="relative lg:order-2 order-1">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                            <Image
                                src="/feature.png"
                                alt="Nike React Presto shoes"
                                fill
                                className="object-cover"
                                sizes="(max-width: 1024px) 100vw, 50vw"
                            />

                            {/* Decorative Accent */}
                            <div className="absolute -bottom-8 -right-8 h-48 w-48 bg-gradient-to-br from-[--color-orange] to-[--color-red] opacity-60 blur-3xl -z-10" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}