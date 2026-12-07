"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import {
  CrystalMark,
  DiscordIcon,
} from "@/components/brand/manaforge-brand";
import { CollectorSlabCard } from "@/components/cards/collector-slab-card";
import { VerifiedSeal } from "@/components/ui/verified-seal";
import {
  MODE_THEME,
  BTN_PRIMARY,
  BTN_SECONDARY,
  isVerifiedCollector,
  type ModeKey,
} from "@/lib/design-system";
import { cn } from "@/lib/utils";
import type { ListingType } from "@/types";

type ShowcaseFilter = "all" | ListingType;

const PILLAR_CARDS: Array<{
  mode: ModeKey;
  href: string;
  channel: string;
  headline: string;
  desc: string;
  countKey?: "sell" | "trade" | "looking_for";
  fallbackMetric: string;
}> = [
  {
    mode: "sell",
    href: "/sell",
    channel: "#verkaufen",
    headline: "Verkaufen",
    desc: "Einzelkarten, Graded Slabs oder ganze Sammlungen einreichen. Auszahlung in 24 Std. per PayPal oder IBAN.",
    fallbackMetric: "24 STD. AUSZAHLUNG",
  },
  {
    mode: "buy",
    href: "/buy",
    channel: "#kaufen",
    headline: "Kaufen",
    desc: "Geprüfte Community-Inserate mit klaren Zustandsangaben und Fotos. Keine Käufergebühren.",
    countKey: "sell",
    fallbackMetric: "0 % GEBÜHREN",
  },
  {
    mode: "trade",
    href: "/trade",
    channel: "#tauschen",
    headline: "Tauschen",
    desc: "Faire 1:1 Tauschdeals mit integrierter ETV-Waage — jede Differenz auf den Cent sichtbar.",
    countKey: "trade",
    fallbackMetric: "1:1 ETV-WAAGE",
  },
  {
    mode: "want",
    href: "/looking-for",
    channel: "#gesucht",
    headline: "Gesucht",
    desc: "Wunschkarte mit Maximalbudget ausschreiben. Live in #gesucht synchronisiert.",
    countKey: "looking_for",
    fallbackMetric: "LIVE IN #GESUCHT",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Karte erfassen",
    desc: "Foto hochladen oder aus über 29.000 indexierten Karten (DE, EN, JP, KR, CN) wählen. Zustand, Sprache und Preis oder Tauschwert festlegen.",
  },
  {
    num: "02",
    title: "Live im Marktplatz & Discord",
    desc: "Jedes Inserat erscheint sofort als Collector Slab im Marktplatz und wird automatisch mit Facetten-Farbe im passenden Discord-Kanal gepostet.",
  },
  {
    num: "03",
    title: "Fair abschließen",
    desc: "Direkt per Kaufanfrage, ETV-Tauschwaage oder Discord-Kontakt einigen. Ab 3 bestätigten Deals erhält dein Profil das Manaforge-Siegel.",
  },
];

const VERIFICATION_TIERS = [
  { level: 0, deals: "0–2 Deals", label: "Anwärter" },
  { level: 1, deals: "3+ Deals", label: "Verifiziert" },
  { level: 2, deals: "10+ Deals", label: "Veteran" },
  { level: 3, deals: "25+ Deals", label: "Elite" },
  { level: 4, deals: "50+ Deals", label: "Meister" },
  { level: 5, deals: "100+ Deals", label: "Legende" },
];

export default function HomePage() {
  const { listings, users, deals, currentUser, openAuthModal } = useStore();
  const [showcaseFilter, setShowcaseFilter] = useState<ShowcaseFilter>("all");

  const activeListings = useMemo(
    () => listings.filter((l) => l.status === "active"),
    [listings]
  );

  const counts = useMemo(() => {
    const sell = activeListings.filter((l) => l.type === "sell").length;
    const trade = activeListings.filter((l) => l.type === "trade").length;
    const looking_for = activeListings.filter((l) => l.type === "looking_for").length;
    return { sell, trade, looking_for, total: sell + trade + looking_for };
  }, [activeListings]);

  const verifiedCollectorsCount = useMemo(
    () => users.filter((u) => isVerifiedCollector(u)).length,
    [users]
  );

  const completedDealsCount = useMemo(
    () => deals.filter((d) => d.status === "completed").length,
    [deals]
  );

  const showcaseCards = useMemo(() => {
    const pool =
      showcaseFilter === "all"
        ? activeListings
        : activeListings.filter((l) => l.type === showcaseFilter);
    return pool.slice(0, 4);
  }, [activeListings, showcaseFilter]);

  const filterTabs: Array<{ id: ShowcaseFilter; label: string; count: number; barClass: string }> = [
    { id: "all", label: "Alle", count: counts.total, barClass: "bg-bone" },
    { id: "sell", label: "Kaufen", count: counts.sell, barClass: "bg-buy" },
    { id: "trade", label: "Tauschen", count: counts.trade, barClass: "bg-trade" },
    { id: "looking_for", label: "Gesucht", count: counts.looking_for, barClass: "bg-seek" },
  ];

  return (
    <div className="bg-night text-bone">
      {/* ==================================================================== */}
      {/* 00 // HERO — Hairline Crosshair Crystal & Brand-Kit Display Type     */}
      {/* ==================================================================== */}
      <section className="border-b border-seam">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Mobile Compact Crystal Mark above headline */}
            <div className="flex lg:hidden items-center gap-3.5 pb-4 border-b border-seam">
              <div className="relative w-16 h-16 border border-seam bg-anvil/40 flex items-center justify-center shrink-0">
                <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-seam" />
                <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-seam" />
                <CrystalMark size={40} variant="facets" className="relative z-10" />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted leading-snug">
                  MANAFORGE // POKÉMON TCG · DE
                </p>
                <p className="font-mono text-[10px] text-subtle leading-snug">
                  01 VERKAUF · 02 KAUF · 03 TAUSCH · 04 GESUCH
                </p>
              </div>
            </div>

            {/* Left Column (7/12): Copy & Single Primary Ember CTA */}
            <div className="lg:col-span-7 space-y-6">
              <p className="hidden lg:block mf-label text-muted">
                MANAFORGE // POKÉMON TCG · DE
              </p>

              <h1 className="mf-display text-[clamp(38px,5.6vw,72px)] text-bone">
                Deine Karten.
                <br />
                Vier Wege.
              </h1>

              <p className="text-base sm:text-lg text-muted max-w-xl leading-[1.55]">
                Vier Facetten, eine Community. Einzelkarten, Graded Slabs und
                ausgeglichene 1:1 Tauschdeals — geprüft von Sammlern, live
                synchronisiert mit Discord.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                {currentUser ? (
                  <Link
                    href="/create"
                    className={cn(
                      BTN_PRIMARY,
                      "inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm uppercase tracking-[0.06em]"
                    )}
                  >
                    <span>Karte einstellen</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuthModal("register")}
                    className={cn(
                      BTN_PRIMARY,
                      "inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm uppercase tracking-[0.06em]"
                    )}
                  >
                    <span>Karte einstellen</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <Link
                  href="/buy"
                  className={cn(
                    BTN_SECONDARY,
                    "inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-sm"
                  )}
                >
                  <span>Marktplatz ansehen</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Column (5/12): Architectural Crystal Stage on Hairline Crosshair */}
            <div className="hidden lg:flex lg:col-span-5 justify-end">
              <div className="relative w-full max-w-[380px] aspect-square border border-seam bg-anvil/35 flex items-center justify-center">
                {/* Crosshair hairlines */}
                <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-seam" />
                <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-seam" />

                {/* Corner Facet Coordinates matching the 4 physical crystal quadrants */}
                <span className="absolute top-3 left-3 font-mono text-[10px] tracking-[0.08em] uppercase text-seek">
                  04 // GESUCHT
                </span>
                <span className="absolute top-3 right-3 font-mono text-[10px] tracking-[0.08em] uppercase text-sell">
                  01 // VERKAUFEN
                </span>
                <span className="absolute bottom-3 left-3 font-mono text-[10px] tracking-[0.08em] uppercase text-trade">
                  03 // TAUSCHEN
                </span>
                <span className="absolute bottom-3 right-3 font-mono text-[10px] tracking-[0.08em] uppercase text-buy">
                  02 // KAUFEN
                </span>

                <CrystalMark
                  size={210}
                  variant="facets"
                  ariaLabel="Manaforge Vier-Facetten-Kristall"
                  className="relative z-10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Stats Strip — 4 hairline cells */}
        <div className="border-t border-seam">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-seam border-x border-seam">
              <div className="bg-night p-5 sm:p-6">
                <p className="font-mono text-2xl sm:text-3xl font-medium text-bone tabular-nums">
                  {counts.total}
                </p>
                <p className="mf-label text-subtle mt-1">Aktive Inserate</p>
              </div>
              <div className="bg-night p-5 sm:p-6">
                <p className="font-mono text-2xl sm:text-3xl font-medium text-bone tabular-nums">
                  {verifiedCollectorsCount}
                </p>
                <p className="mf-label text-subtle mt-1">Verifizierte Sammler</p>
              </div>
              <div className="bg-night p-5 sm:p-6">
                <p className="font-mono text-2xl sm:text-3xl font-medium text-bone tabular-nums">
                  24 STD.
                </p>
                <p className="mf-label text-subtle mt-1">Ankauf-Auszahlung</p>
              </div>
              <div className="bg-night p-5 sm:p-6">
                <p className="font-mono text-2xl sm:text-3xl font-medium text-bone tabular-nums">
                  {completedDealsCount > 0 ? completedDealsCount : "0,00 €"}
                </p>
                <p className="mf-label text-subtle mt-1">
                  {completedDealsCount > 0 ? "Bestätigte Deals" : "Käufergebühren"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 01 // VIER FACETTEN — Pillar Hairline Grid                           */}
      {/* ==================================================================== */}
      <section className="py-16 sm:py-24 border-b border-seam">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="mf-label text-muted">01 // VIER FACETTEN</p>
              <h2 className="mf-h1 text-[clamp(26px,3.6vw,44px)] text-bone">
                Ein System. Klare Farben.
              </h2>
            </div>
            <Link
              href="/tcg-index"
              className="font-mono text-xs uppercase tracking-[0.08em] text-muted hover:text-bone inline-flex items-center gap-1.5 min-h-[44px]"
            >
              <span>TCG-Index (29.000+ Karten)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-seam border border-seam">
            {PILLAR_CARDS.map((item) => {
              const theme = MODE_THEME[item.mode];
              const Icon = theme.icon;
              const liveCount = item.countKey ? counts[item.countKey] : null;
              return (
                <Link
                  key={item.mode}
                  href={item.href}
                  className="group relative bg-night hover:bg-anvil transition-colors p-6 flex flex-col justify-between min-h-[248px]"
                >
                  {/* 2px Facet Top Stripe */}
                  <span
                    aria-hidden="true"
                    className={cn("absolute inset-x-0 top-0 h-[2px]", theme.fill)}
                  />

                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "font-mono text-xs font-medium uppercase tracking-[0.08em]",
                          theme.text
                        )}
                      >
                        {`${theme.num} // ${item.headline}`}
                      </span>
                      <Icon className={cn("w-5 h-5", theme.text)} />
                    </div>

                    <div className="space-y-2">
                      <h3 className="mf-h2 text-2xl text-bone">{item.headline}</h3>
                      <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                    </div>
                  </div>

                  <div className="pt-6 mt-6 border-t border-seam flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em]">
                    <span className="text-subtle">
                      {liveCount !== null
                        ? `${liveCount} ${liveCount === 1 ? "INSERAT" : "INSERATE"}`
                        : item.fallbackMetric}
                    </span>
                    <span className="text-bone inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Öffnen</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 02 // FRISCH EINGESTELLT — Preserved Collector Slabs in Hairline Grid */}
      {/* ==================================================================== */}
      <section className="py-16 sm:py-24 border-b border-seam">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="mf-label text-muted">02 // MARKTPLATZ</p>
              <h2 className="mf-h1 text-[clamp(26px,3.6vw,44px)] text-bone">
                Frisch eingestellt
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between md:justify-end gap-3 sm:gap-4">
              {/* Segmented Hairline Pillar Filter Group (2x2 grid on <sm so zero clipping) */}
              <div
                role="group"
                aria-label="Inserate nach Bereich filtern"
                className="grid grid-cols-2 sm:inline-flex gap-px sm:gap-0 bg-seam sm:bg-night border border-seam sm:divide-x sm:divide-seam w-full sm:w-auto"
              >
                {filterTabs.map((tab) => {
                  const active = showcaseFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setShowcaseFilter(tab.id)}
                      className={cn(
                        "relative px-3 sm:px-3.5 min-h-[44px] font-mono text-xs uppercase tracking-[0.06em] flex sm:inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap",
                        active ? "bg-anvil text-bone font-bold" : "bg-night text-muted hover:text-bone"
                      )}
                    >
                      <span>{tab.label}</span>
                      <span className="text-[10px] text-subtle tabular-nums">{tab.count}</span>
                      {active && (
                        <span
                          aria-hidden="true"
                          className={cn("absolute inset-x-0 bottom-0 h-0.5", tab.barClass)}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <Link
                href={
                  showcaseFilter === "trade"
                    ? "/trade"
                    : showcaseFilter === "looking_for"
                    ? "/looking-for"
                    : "/buy"
                }
                className="font-mono text-xs uppercase tracking-[0.08em] text-muted hover:text-bone inline-flex items-center gap-1.5 min-h-[44px]"
              >
                <span>Alle ansehen</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {showcaseCards.length === 0 ? (
            <div className="border border-seam bg-anvil p-10 text-center space-y-3">
              <p className="mf-label text-subtle">KEINE INSERATE IN DIESER ANSICHT</p>
              <p className="text-sm text-muted max-w-md mx-auto">
                Sobald Sammler neue Karten einstellen, erscheinen sie hier im Collector-Slab-Format.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile horizontal snap deck */}
              <div className="flex md:hidden gap-4 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 no-scrollbar">
                {showcaseCards.map((card) => (
                  <div
                    key={card.id}
                    className="snap-center shrink-0 w-[85vw] max-w-[330px] border border-seam bg-anvil/40 p-4"
                  >
                    <CollectorSlabCard card={card} />
                  </div>
                ))}
              </div>

              {/* Desktop / Tablet Hairline Plinth Grid */}
              <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-4 gap-px bg-seam border border-seam">
                {showcaseCards.map((card) => (
                  <div
                    key={card.id}
                    className="bg-night p-5 flex items-start justify-center"
                  >
                    <CollectorSlabCard card={card} />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 03 // SO FUNKTIONIERT'S + 1:1 TAUSCH ETV-CHECK                       */}
      {/* ==================================================================== */}
      <section className="py-16 sm:py-24 border-b border-seam">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2">
            <p className="mf-label text-muted">03 // ABLAUF</p>
            <h2 className="mf-h1 text-[clamp(26px,3.6vw,44px)] text-bone">
              Karte zuerst. Fakten sofort.
            </h2>
          </div>

          {/* 3-Step Hairline Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-seam border border-seam">
            {STEPS.map((s) => (
              <div key={s.num} className="bg-night p-6 sm:p-7 space-y-4">
                <span className="font-mono text-xs text-subtle tracking-[0.08em] block">
                  SCHRITT {s.num}
                </span>
                <h3 className="mf-h2 text-xl text-bone">{s.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* 1:1 Trade ETV Specimen (Brand Kit 07) */}
          <div className="border border-seam bg-anvil p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-seam">
              <div className="space-y-1">
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-trade">
                  03 // 1:1 TAUSCH · ETV-ABGLEICH
                </span>
                <h3 className="mf-h2 text-xl sm:text-2xl text-bone">
                  Jeder Tausch auf den Cent ausgeglichen
                </h3>
              </div>
              <Link
                href="/trade"
                className={cn(
                  BTN_SECONDARY,
                  "inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-xs font-mono uppercase tracking-[0.08em] self-start sm:self-auto"
                )}
              >
                <span>Zur Tausch-Waage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-seam border border-seam mt-6">
              <div className="bg-night p-5 space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-subtle block">
                  DU GIBST · NM HOLO RARE · SET 03
                </span>
                <p className="font-mono text-xl font-medium text-bone tabular-nums">
                  ETV 184,00 €
                </p>
              </div>
              <div className="bg-night p-5 space-y-1.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-trade block">
                  DU BEKOMMST · PSA 9 FULL ART · SET 11
                </span>
                <p className="font-mono text-xl font-medium text-trade tabular-nums">
                  ETV 201,50 €
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-muted">
              <p>
                Differenz:{" "}
                <span className="font-mono font-medium text-bone tabular-nums">
                  17,50 €
                </span>{" "}
                — Zuzahlung hinzufügen oder direkt ein Gegenangebot senden.
              </p>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-subtle">
                TRANSPARENTE BEWERTUNG OHNE KLEINGEDRUCKTES
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 04 // VERTRAUEN & DISCORD LIVE-SYNC (Brand Kit 08)                   */}
      {/* ==================================================================== */}
      <section className="py-16 sm:py-24 border-b border-seam">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <p className="mf-label text-muted">04 // VERTRAUEN &amp; DISCORD</p>
            <h2 className="mf-h1 text-[clamp(26px,3.6vw,44px)] text-bone">
              Geprüfte Sammler. Live in Discord.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-seam border border-seam">
            {/* Left: Verification System */}
            <div className="bg-night p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="mf-label text-subtle">MANAFORGE-SIEGEL</span>
                <h3 className="mf-h2 text-2xl text-bone">
                  Verifiziert ab 3 abgeschlossenen Deals
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  Jeder abgeschlossene Kauf oder Tausch wird von beiden Seiten
                  bestätigt. Ab 3 Deals — oder nach manueller Prüfung — erhält
                  dein Profil das Verifizierungs-Siegel.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-seam border border-seam">
                {VERIFICATION_TIERS.map((t) => (
                  <div key={t.level} className="bg-anvil p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <VerifiedSeal level={t.level} size={20} />
                      <span className="font-mono text-[10px] text-subtle">
                        0{t.level}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-bone">{t.label}</p>
                      <p className="font-mono text-[10px] text-muted">{t.deals}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Discord Real-Time Embed Preview */}
            <div className="bg-night p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="mf-label text-subtle inline-flex items-center gap-2">
                  <DiscordIcon className="w-3.5 h-3.5 text-bone" />
                  <span>ECHTZEIT-SYNCHRONISATION</span>
                </span>
                <h3 className="mf-h2 text-2xl text-bone">
                  Jedes Inserat direkt in den Kanälen
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  Verkäufe, Tauschangebote und Gesuche landen automatisch mit
                  Facetten-Farbe, Collector Slab und Datenfeldern in Discord.
                </p>
              </div>

              {/* Discord Embed Specimens matching Brand Kit 08 */}
              <div className="space-y-3">
                <div className="bg-anvil border border-seam border-l-[3px] border-l-buy p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                    <span className="text-buy">#KAUFEN · NEUES INSERAT</span>
                    <span className="text-subtle">LIVE</span>
                  </div>
                  <p className="text-sm font-bold text-bone">
                    Full Art Trainer · Deutsch
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
                    <div>
                      <span className="block text-[10px] text-subtle">PREIS</span>
                      <span className="text-bone">64,90 €</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-subtle">ZUSTAND</span>
                      <span className="text-bone">NM</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-subtle">SCANS</span>
                      <span className="text-bone">Vorne + Hinten</span>
                    </div>
                  </div>
                </div>

                <div className="bg-anvil border border-seam border-l-[3px] border-l-trade p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                    <span className="text-trade">#TAUSCHEN · 1:1 TAUSCH</span>
                    <span className="text-subtle">LIVE</span>
                  </div>
                  <p className="text-sm font-bold text-bone">
                    Holo Rare ⇄ Full Art
                  </p>
                  <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs">
                    <div>
                      <span className="block text-[10px] text-subtle">GIBST</span>
                      <span className="text-bone">184,00 €</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-subtle">BEKOMMST</span>
                      <span className="text-bone">201,50 €</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-subtle">AUSGLEICH</span>
                      <span className="text-trade">+ 17,50 €</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* 05 // CLOSING BAND — Anvil Surface + Single Ember CTA                */}
      {/* ==================================================================== */}
      <section className="bg-anvil border-b border-seam">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="mf-label text-sell">01 // ANKAUF &amp; MARKTPLATZ</p>
            <h2 className="mf-h1 text-[clamp(24px,3.2vw,38px)] text-bone">
              Einzelkarten listen oder ganze Sammlung verkaufen.
            </h2>
            <p className="text-sm text-muted">
              Auszahlung bei Manacards innerhalb von 24 Stunden per PayPal oder
              IBAN — oder direkt gebührenfrei in der Community handeln.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              href="/sell/bulk"
              className={cn(
                BTN_SECONDARY,
                "inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[48px] text-xs uppercase tracking-[0.06em]"
              )}
            >
              <span>Sammlung einreichen</span>
            </Link>
            <Link
              href="/create"
              className={cn(
                BTN_PRIMARY,
                "inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] text-xs uppercase tracking-[0.06em]"
              )}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Inserat erstellen</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
