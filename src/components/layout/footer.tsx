"use client";

import Link from "next/link";
import { ManaforgeLockup, DiscordIcon } from "@/components/brand/manaforge-brand";

export function Footer() {
  return (
    <footer className="border-t border-seam bg-night mt-auto pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-seam">
          {/* Brand */}
          <div className="md:col-span-5 space-y-4">
            <ManaforgeLockup markSize={26} />
            <p className="text-sm text-muted max-w-sm leading-relaxed">
              Vier Facetten, eine Community. Geprüfte Einzelkarten, Graded Slabs
              und faire 1:1 Tauschdeals mit direkter Discord-Synchronisation.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-subtle">
              <span>#VERKAUFEN</span>
              <span>#KAUFEN</span>
              <span>#TAUSCHEN</span>
              <span>#GESUCHT</span>
            </div>
          </div>

          {/* 4 Facets */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="mf-label text-subtle">Plattform</h2>
            <ul className="space-y-0.5 sm:space-y-2 text-sm">
              <li>
                <Link
                  href="/sell"
                  className="flex sm:inline-flex items-center gap-2 text-muted hover:text-bone transition-colors min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  <span className="font-mono text-[11px] text-sell">01 //</span>
                  <span>Verkaufen &amp; Ankauf</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/buy"
                  className="flex sm:inline-flex items-center gap-2 text-muted hover:text-bone transition-colors min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  <span className="font-mono text-[11px] text-buy">02 //</span>
                  <span>Kaufen (Sofortkauf)</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/trade"
                  className="flex sm:inline-flex items-center gap-2 text-muted hover:text-bone transition-colors min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  <span className="font-mono text-[11px] text-trade">03 //</span>
                  <span>1:1 Tauschen (ETV)</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/looking-for"
                  className="flex sm:inline-flex items-center gap-2 text-muted hover:text-bone transition-colors min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  <span className="font-mono text-[11px] text-seek">04 //</span>
                  <span>Gesuchte Karten</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Tools & Community */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="mf-label text-subtle">Werkzeuge</h2>
            <ul className="space-y-0.5 sm:space-y-2 text-sm">
              <li>
                <Link
                  href="/sell/bulk"
                  className="text-muted hover:text-bone transition-colors flex sm:inline-flex items-center min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  Sammlung einreichen (Ankauf)
                </Link>
              </li>
              <li>
                <Link
                  href="/tcg-index"
                  className="text-muted hover:text-bone transition-colors flex sm:inline-flex items-center min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  TCG-Kartenindex (29.000+ Karten)
                </Link>
              </li>
              <li>
                <Link
                  href="/create"
                  className="text-muted hover:text-bone transition-colors flex sm:inline-flex items-center min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  Neues Inserat erstellen
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className="text-muted hover:text-bone transition-colors flex sm:inline-flex items-center min-h-[44px] sm:min-h-0 sm:py-0.5"
                >
                  Sammler-Profil &amp; Abschlüsse
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal / Meta Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.08em] text-subtle">
          <span>MANAFORGE · BY MANACARDS · 2026</span>
          <span className="inline-flex items-center gap-2 text-muted">
            <DiscordIcon className="w-3.5 h-3.5" />
            <span>Echtzeit-Abgleich mit Discord</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
