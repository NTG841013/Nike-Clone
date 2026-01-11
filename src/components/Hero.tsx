// src/components/Hero.tsx
import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function Hero() {
    return (
        <section className="relative min-h-screen overflow-hidden bg-light-200">
            {/* Background Image */}
            <div className="absolute inset-0">
                <Image
                    src="/hero-bg.png"
                    alt="Athletes in motion"
                    fill
                    priority
                    className="object-cover object-center"
                    sizes="100vw"
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-light-200/90 via-light-200/60 to-transparent" />
            </div>

            {/* Content Container */}
            <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
                    {/* Text Content */}
                    <div className="z-10 space-y-6 lg:pr-12">
                        <p className="text-lead font-medium text-dark-700">Bold & Sporty</p>

                        <h1 className="text-heading-1 font-bold leading-tight text-dark-900">
                            Style That Moves
                            <br />
                            With You.
                        </h1>

                        <p className="max-w-md text-lead text-dark-900">
                            Not just style. Not just comfort. Footwear that effortlessly
                            moves with your every step.
                        </p>

                        <Link
                            href="/products"
                            className="inline-block rounded-full bg-dark-900 px-8 py-4 text-body-medium text-light-100 transition-all hover:opacity-90 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-500 focus-visible:ring-offset-2"
                        >
                            Find Your Shoe
                        </Link>
                    </div>

                    {/* Hero Shoe Image */}
                    <div className="relative lg:h-[600px] h-[400px]">
                        <div className="absolute -right-8 lg:-right-16 top-1/2 -translate-y-1/2 w-[120%] lg:w-[140%]">
                            <div className="relative aspect-[4/3]">
                                <Image
                                    src="/hero-shoe.png"
                                    alt="Nike Air Jordan shoe"
                                    fill
                                    priority
                                    className="object-contain drop-shadow-2xl"
                                    sizes="(max-width: 1024px) 120vw, 140vw"
                                />

                                {/* Decorative Elements
                                <div className="absolute top-1/4 right-1/4 text-[120px] lg:text-[180px] font-black text-[--color-orange] opacity-90 leading-none pointer-events-none">
                                    AIR
                                </div>
                                <div className="absolute bottom-1/4 right-0 text-[80px] lg:text-[120px] font-black text-dark-900 leading-none pointer-events-none">
                                    JORDEN
                                </div> */}

                                {/* Pink accent shape */}
                                <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-gradient-to-tr from-pink-400 to-pink-300 opacity-80 blur-3xl -z-10" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}