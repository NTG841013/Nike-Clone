// src/app/(root)/page.tsx
import React from "react";
import Hero from "@/components/Hero";
import ProductSection from "@/components/ProductSection";
import TrendingSection from "@/components/TrendingSection";
import FeatureSection from "@/components/FeatureSection";

export default function Home() {
    return (
        <main>
            <Hero />
            {/* Sections below Hero use full width with minimal padding */}
            <div className="px-4 sm:px-6 lg:px-8">
                <ProductSection />
                <TrendingSection />
                <FeatureSection />
            </div>
        </main>
    );
}