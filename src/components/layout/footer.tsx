"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ManaforgeLockup } from "@/components/brand/manaforge-brand";
import { cn } from "@/lib/utils";

const FOOTER_LINKS = [
  { label: "Verkaufen", href: "/sell" },
  { label: "Kaufen", href: "/buy", badge: "Neu" },
  { label: "Tauschen", href: "/trade" },
  { label: "Gesucht", href: "/looking-for" },
];

export function Footer() {
  const pathname = usePathname();
  const isAnthracitePage = pathname === "/" || pathname === "/auth";

  return (
    <footer
      className={cn(
        "mt-auto pt-10 pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:py-12",
        isAnthracitePage ? "bg-[#16171B] border-t border-[#2F323B]/60" : "bg-night"
      )}
    >
      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          {/* Brand Logo */}
          <Link
            href="/"
            aria-label="Manacards+ Startseite"
            className="inline-flex items-center min-h-[44px] self-start md:self-auto rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/70"
          >
            <ManaforgeLockup size="footer" />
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
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none",
                      isAnthracitePage
                        ? "bg-[#F27A33] text-[#16171B]"
                        : "bg-gold text-night"
                    )}
                  >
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
