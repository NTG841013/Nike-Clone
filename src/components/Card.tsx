// src/components/Card.tsx (update)
import React from "react";
import Image from "next/image";
import Link from "next/link";

export type BadgeTone = "red" | "green" | "orange";

export interface CardProps {
    title: string;
    description?: string;
    subtitle?: string;
    meta?: string | string[];
    imageSrc: string;
    imageAlt?: string;
    price?: string | number;
    href?: string;
    badge?: { label: string; tone?: BadgeTone };
    className?: string;
}

const toneToBg: Record<BadgeTone, string> = {
    red: "bg-[--color-red]",
    green: "bg-[--color-green]",
    orange: "bg-[--color-orange]",
};

export default function Card({
                                 title,
                                 description,
                                 subtitle,
                                 meta,
                                 imageSrc,
                                 imageAlt = title,
                                 price,
                                 href,
                                 badge,
                                 className = "",
                             }: CardProps) {
    const displayPrice =
        price === undefined ? undefined : typeof price === "number" ? `$${price.toFixed(2)}` : price;

    const content = (
        <article
            className={`group relative rounded-xl bg-light-100 ring-1 ring-light-300 transition-all hover:ring-dark-500 hover:shadow-lg ${className}`}
        >
            <div className="relative aspect-square overflow-hidden rounded-t-xl bg-light-200">
                <Image
                    src={imageSrc}
                    alt={imageAlt}
                    fill
                    sizes="(min-width: 1280px) 360px, (min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Badge */}
                {badge && (
                    <span
                        className={`absolute left-4 top-4 rounded-full px-3 py-1 text-caption font-medium text-light-100 ${
                            toneToBg[badge.tone || "red"]
                        }`}
                    >
            {badge.label}
          </span>
                )}
            </div>

            <div className="p-4">
                <div className="mb-1 flex items-baseline justify-between gap-3">
                    <h3 className="text-body-medium font-medium text-dark-900 group-hover:text-dark-700 transition-colors">
                        {title}
                    </h3>
                    {displayPrice && (
                        <span className="text-body-medium font-medium text-dark-900">{displayPrice}</span>
                    )}
                </div>
                {subtitle && <p className="text-body text-dark-700">{subtitle}</p>}
                {meta && (
                    <p className="mt-1 text-caption text-dark-700">
                        {Array.isArray(meta) ? meta.join(" • ") : meta}
                    </p>
                )}
            </div>
        </article>
    );

    return href ? (
        <Link
            href={href}
            aria-label={title}
            className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-500 focus-visible:ring-offset-2"
        >
            {content}
        </Link>
    ) : (
        content
    );
}