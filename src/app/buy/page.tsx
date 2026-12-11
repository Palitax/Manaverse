"use client";

import React, { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { isVerifiedCollector, MODE_THEME } from "@/lib/design-system";
import { CollapsibleHeroBanner } from "@/components/market/collapsible-hero";
import { MarketListingCard } from "@/components/cards/market-listing-card";
import { MobileSwipeDeck } from "@/components/market/mobile-swipe-deck";
import { CardForgeStudio } from "@/components/forms/card-forge-studio";
import { MarketEmptyState } from "@/components/market/page-shell";
import { ForgeCta, GoldCheckBadge } from "@/components/brand/manaforge-brand";
import { Search, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "price_asc" | "price_desc";

export default function BuyPage() {
  const { listings, currentUser, openAuthModal } = useStore();
  const [studioOpen, setStudioOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "deck">("grid");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
  const [selectedCondition, setSelectedCondition] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [showSlabs, setShowSlabs] = useState(true);

  const sellListings = useMemo(
    () => listings.filter((l) => l.type === "sell" && l.status === "active"),
    [listings]
  );

  const filteredListings = useMemo(() => {
    const base = sellListings.filter((card) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = card.name.toLowerCase().includes(q);
        const matchesSet = card.set ? card.set.toLowerCase().includes(q) : false;
        const matchesSeller = card.user.username.toLowerCase().includes(q);
        const matchesNumber = card.cardNumber
          ? card.cardNumber.toLowerCase().includes(q)
          : false;
        if (!matchesName && !matchesSet && !matchesSeller && !matchesNumber) {
          return false;
        }
      }
      if (selectedLanguage !== "ALL" && card.language !== selectedLanguage) {
        return false;
      }
      if (selectedCondition !== "ALL" && card.condition !== selectedCondition) {
        return false;
      }
      if (!showSlabs && card.condition === "Graded") {
        return false;
      }
      if (onlyVerified && !isVerifiedCollector(card.user)) {
        return false;
      }
      return true;
    });

    if (sortBy === "price_asc") {
      return [...base].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    }
    if (sortBy === "price_desc") {
      return [...base].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }
    return [...base].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [
    sellListings,
    searchQuery,
    selectedLanguage,
    selectedCondition,
    onlyVerified,
    showSlabs,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedLanguage("ALL");
    setSelectedCondition("ALL");
    setSortBy("newest");
    setOnlyVerified(false);
    setShowSlabs(true);
  };

  const handleOpenCreate = () => {
    if (!currentUser) {
      openAuthModal("register");
      return;
    }
    setStudioOpen((prev) => !prev);
    if (!studioOpen) {
      setTimeout(() => {
        document
          .getElementById("buy-create-section")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  const activeCountLabel = `${sellListings.length} ${
    sellListings.length === 1 ? "Karte" : "Karten"
  } aktiv im Marktplatz`;

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-12 space-y-6">
      {/* Collapsible Cobalt Hero Banner (Page 24) */}
      <CollapsibleHeroBanner
        storageKey="mf-hero:buy"
        surfaceClass="mf-card-buy mf-grain"
        backdrop="buy"
        title="Karten kaufen"
        collapsedHint={activeCountLabel}
        collapsedCta={
          <ForgeCta compact onClick={handleOpenCreate}>
            Karte anbieten
          </ForgeCta>
        }
        eyebrow={
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-seam text-bone text-xs font-bold">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
            <span>{activeCountLabel}</span>
          </span>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left Copy & Forge CTA */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-5 pr-12 sm:pr-0">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-seam text-bone text-xs font-bold">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
              <span>{activeCountLabel}</span>
            </span>

            <h1 className="mf-display text-[clamp(36px,5vw,56px)] text-bone leading-[1.01]">
              Karten kaufen
            </h1>

            <p className="text-[15.5px] sm:text-[17px] text-muted max-w-[520px] leading-[1.5]">
              Einzelkarten und Graded Slabs direkt aus der Community, mit klaren
              Zuständen und ohne Käufergebühren.
            </p>

            <div className="pt-1">
              <ForgeCta onClick={handleOpenCreate}>Karte anbieten</ForgeCta>
            </div>

            {/* Trust Highlights */}
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[13px] font-semibold text-bone/92">
              <li className="inline-flex items-center gap-1.5">
                <GoldCheckBadge size={16} />
                <span>Geprüfter Zustand</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <GoldCheckBadge size={16} />
                <span>Vorder- und Rückseite</span>
              </li>
              <li className="inline-flex items-center gap-1.5">
                <GoldCheckBadge size={16} />
                <span>Keine Käufergebühren</span>
              </li>
            </ul>
          </div>

          {/* Right Fanned 3-Card Visual */}
          <div
            aria-hidden="true"
            className="lg:col-span-5 flex items-center justify-center lg:justify-end pt-2 lg:pt-4 select-none"
          >
            <div className="relative flex items-center justify-center w-full max-w-[330px] sm:max-w-[390px] h-[190px] sm:h-[225px]">
              <img
                src="/redesign/card-giratina-v.png"
                alt=""
                width={260}
                height={364}
                className="w-[37%] -mr-[10%] translate-y-2 -rotate-[10deg] rounded-xl drop-shadow-[0_18px_28px_rgba(14,8,28,0.55)]"
              />
              <img
                src="/redesign/card-pikachu-ex.png"
                alt=""
                width={260}
                height={364}
                className="relative z-10 w-[40%] -translate-y-1 rounded-xl drop-shadow-[0_22px_34px_rgba(14,8,28,0.65)]"
              />
              <img
                src="/redesign/card-charizard-vstar.png"
                alt=""
                width={260}
                height={364}
                className="relative z-20 w-[39%] -ml-[10%] translate-y-2 rotate-[10deg] rounded-xl drop-shadow-[0_20px_30px_rgba(14,8,28,0.58)]"
              />
            </div>
          </div>
        </div>
      </CollapsibleHeroBanner>

      {/* Unified Rounded Filter Bar (Page 24) */}
      <section
        aria-label="Filter und Sortierung"
        className="rounded-[32px] bg-anvil border border-seam/70 p-4 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          {/* Search */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-1.5">
            <label
              htmlFor="buy-search"
              className="block text-[12px] font-semibold text-muted pl-1"
            >
              Suche
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                id="buy-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Karte, Set oder Nummer suchen"
                className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-night border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
              />
            </div>
          </div>

          {/* Sprache */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="buy-language"
              className="block text-[12px] font-semibold text-muted pl-1"
            >
              Sprache
            </label>
            <div className="relative">
              <select
                id="buy-language"
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full min-h-[44px] appearance-none pl-4 pr-9 rounded-full bg-night border border-seam focus:border-bone text-[13.5px] font-semibold text-bone outline-none cursor-pointer transition-colors"
              >
                <option value="ALL">Alle Sprachen</option>
                <option value="DE">Deutsch (DE)</option>
                <option value="EN">Englisch (EN)</option>
                <option value="JP">Japanisch (JP)</option>
                <option value="KR">Koreanisch (KR)</option>
                <option value="CN">Chinesisch (CN)</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>
          </div>

          {/* Zustand */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="buy-condition"
              className="block text-[12px] font-semibold text-muted pl-1"
            >
              Zustand
            </label>
            <div className="relative">
              <select
                id="buy-condition"
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="w-full min-h-[44px] appearance-none pl-4 pr-9 rounded-full bg-night border border-seam focus:border-bone text-[13.5px] font-semibold text-bone outline-none cursor-pointer transition-colors"
              >
                <option value="ALL">Alle Zustände</option>
                <option value="Graded">Graded / Slab</option>
                <option value="NM">Near Mint</option>
                <option value="EX">Excellent</option>
                <option value="GD">Good</option>
                <option value="LP">Light Played</option>
                <option value="PL">Played</option>
                <option value="PO">Poor</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>
          </div>

          {/* Sortieren */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="buy-sort"
              className="block text-[12px] font-semibold text-muted pl-1"
            >
              Sortieren
            </label>
            <div className="relative">
              <select
                id="buy-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="w-full min-h-[44px] appearance-none pl-4 pr-9 rounded-full bg-night border border-seam focus:border-bone text-[13.5px] font-semibold text-bone outline-none cursor-pointer transition-colors"
              >
                <option value="newest">Neueste zuerst</option>
                <option value="price_asc">Preis aufsteigend</option>
                <option value="price_desc">Preis absteigend</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
            </div>
          </div>

          {/* Checkboxes (Modern Web Guidance accessible checkboxes) */}
          <div className="sm:col-span-2 lg:col-span-2 flex flex-wrap lg:flex-nowrap items-center gap-2">
            <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-full bg-night border border-seam hover:border-seam-strong text-xs font-semibold text-bone cursor-pointer select-none whitespace-nowrap flex-1 justify-center lg:justify-start">
              <input
                type="checkbox"
                checked={onlyVerified}
                onChange={(e) => setOnlyVerified(e.target.checked)}
                className="mf-checkbox"
              />
              <span>Nur verifizierte</span>
            </label>
          </div>
        </div>

        {/* Second Row: View Switcher (Liste / Stapel) + Slabs anzeigen */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Ansichtsmodus"
              className="inline-flex items-center rounded-full bg-night border border-seam p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "px-4 min-h-[36px] rounded-full text-xs font-bold transition-colors cursor-pointer",
                  viewMode === "grid"
                    ? "bg-bone text-night"
                    : "text-muted hover:text-bone"
                )}
              >
                Liste
              </button>
              <button
                type="button"
                onClick={() => setViewMode("deck")}
                aria-pressed={viewMode === "deck"}
                className={cn(
                  "px-4 min-h-[36px] rounded-full text-xs font-bold transition-colors cursor-pointer",
                  viewMode === "deck"
                    ? "bg-bone text-night"
                    : "text-muted hover:text-bone"
                )}
              >
                Stapel
              </button>
            </div>

            <label className="inline-flex items-center gap-2.5 min-h-[44px] px-3.5 rounded-full bg-night border border-seam hover:border-seam-strong text-xs font-semibold text-bone cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showSlabs}
                onChange={(e) => setShowSlabs(e.target.checked)}
                className="mf-checkbox"
              />
              <span>Slabs anzeigen</span>
            </label>
          </div>

          {(searchQuery ||
            selectedLanguage !== "ALL" ||
            selectedCondition !== "ALL" ||
            onlyVerified ||
            !showSlabs) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-gold hover:underline min-h-[44px] px-2 cursor-pointer"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>
      </section>

      {/* Inline Create Studio */}
      {studioOpen && (
        <div id="buy-create-section" className="panel-rise">
          <CardForgeStudio
            initialType="sell"
            mode="inline"
            onSuccess={() => setStudioOpen(false)}
            onCancel={() => setStudioOpen(false)}
          />
        </div>
      )}

      {/* Results Grid / Deck / Empty */}
      {filteredListings.length === 0 ? (
        <MarketEmptyState
          theme={MODE_THEME.buy}
          title={
            sellListings.length === 0
              ? "Noch keine Karten im Marktplatz"
              : "Keine passenden Karten"
          }
          description={
            sellListings.length === 0
              ? "Sobald Sammler Karten zum Sofortkauf einstellen, erscheinen sie hier."
              : "Für deine aktuellen Filter gibt es keine Angebote. Passe die Suche an oder setze die Filter zurück."
          }
          primaryLabel="Karte anbieten"
          onPrimary={handleOpenCreate}
          secondaryLabel={
            sellListings.length > 0 ? "Filter zurücksetzen" : undefined
          }
          onSecondary={resetFilters}
        />
      ) : viewMode === "deck" ? (
        <MobileSwipeDeck cards={filteredListings} />
      ) : (
        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredListings.map((card) => (
            <MarketListingCard key={card.id} card={card} mode="buy" />
          ))}
        </div>
      )}
    </div>
  );
}
