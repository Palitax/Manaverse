"use client";

import Link from "next/link";
import { ManaforgeLockup } from "@/components/brand/manaforge-brand";

const FOOTER_LINKS = [
  { label: "Verkaufen", href: "/sell" },
  { label: "Kaufen", href: "/buy", badge: "Neu" },
  { label: "Tauschen", href: "/trade" },
  { label: "Gesucht", href: "/looking-for" },
];

export function Footer() {
  return (
    <footer className="bg-night mt-auto pt-10 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:py-12">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Brand Lockup */}
          <Link
            href="/"
            aria-label="Manaforge Startseite"
            className="inline-flex items-center self-start rounded-full"
          >
            <ManaforgeLockup markSize={24} textClassName="text-[18px] sm:text-[19px]" />
          </Link>

          {/* 4 Pillar Links */}
          <nav
            aria-label="Footer-Navigation"
            className="flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 text-[15px] md:text-[13px] font-semibold text-bone/90 hover:text-bone transition-colors"
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-gold text-night text-[10px] font-extrabold leading-none">
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Byline */}
          <p className="text-[14px] md:text-[13px] text-bone/75 font-medium">
            by Manacards, 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
