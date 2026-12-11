"use client";

import React, { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import type { CardListing } from "@/types";
import { CollapsibleHeroBanner } from "@/components/market/collapsible-hero";
import { MarketListingCard } from "@/components/cards/market-listing-card";
import { MobileSwipeDeck } from "@/components/market/mobile-swipe-deck";
import { CardForgeStudio } from "@/components/forms/card-forge-studio";
import { TradeBalanceDrawer } from "@/components/cards/trade-balance-drawer";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import { MarketEmptyState } from "@/components/market/page-shell";
import { ForgeCta } from "@/components/brand/manaforge-brand";
import { toast } from "@/components/ui/toast";
import {
  isVerifiedCollector,
  MODE_THEME,
  BTN_PRIMARY,
  BTN_SECONDARY,
  formatEuroCompact,
} from "@/lib/design-system";
import {
  Search,
  ChevronDown,
  Inbox,
  CheckCircle2,
  X as XIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ItemKindFilter = "ALL" | "single" | "slab" | "sealed";

export default function TradePage() {
  const {
    listings,
    tradeOffers,
    currentUser,
    openAuthModal,
    respondToTradeOffer,
  } = useStore();

  const tradeTheme = MODE_THEME.trade;
  const [activeTab, setActiveTab] = useState<"browse" | "offers">("browse");
  const [studioOpen, setStudioOpen] = useState(false);
  const [selectedTradeCard, setSelectedTradeCard] =
    useState<CardListing | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "deck">("grid");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
  const [selectedCondition, setSelectedCondition] = useState<string>("ALL");
  const [selectedKind, setSelectedKind] = useState<ItemKindFilter>("ALL");
  const [onlyVerified, setOnlyVerified] = useState(false);

  const tradeListings = useMemo(
    () => listings.filter((l) => l.type === "trade" && l.status === "active"),
    [listings]
  );

  const filteredTrades = useMemo(() => {
    return tradeListings.filter((card) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = card.name.toLowerCase().includes(q);
        const matchesSet = card.set ? card.set.toLowerCase().includes(q) : false;
        const matchesSeller =
          card.user.username.toLowerCase().includes(q) ||
          (card.cardNumber ? card.cardNumber.toLowerCase().includes(q) : false);
        const matchesWants = card.lookingForWants
          ? card.lookingForWants.toLowerCase().includes(q)
          : false;
        if (!matchesName && !matchesSet && !matchesSeller && !matchesWants) {
          return false;
        }
      }
      if (selectedLanguage !== "ALL" && card.language !== selectedLanguage) {
        return false;
      }
      if (selectedCondition !== "ALL" && card.condition !== selectedCondition) {
        return false;
      }
      if (selectedKind === "slab" && card.condition !== "Graded") return false;
      if (selectedKind === "single" && card.condition === "Graded") return false;
      if (
        selectedKind === "sealed" &&
        !/sealed|display|booster|etb|box/i.test(
          `${card.name} ${card.description || ""}`
        )
      ) {
        return false;
      }
      if (onlyVerified && !isVerifiedCollector(card.user)) return false;
      return true;
    });
  }, [
    tradeListings,
    searchQuery,
    selectedLanguage,
    selectedCondition,
    selectedKind,
    onlyVerified,
  ]);

  const myReceivedOffers = currentUser
    ? tradeOffers.filter((o) => o.listing.userId === currentUser.id)
    : [];
  const pendingReceivedOffers = myReceivedOffers.filter(
    (o) => o.status === "pending"
  );
  const featuredOffer = pendingReceivedOffers[0] || null;

  const handleRespond = async (
    offerId: string,
    status: "accepted" | "declined",
    partner: string
  ) => {
    const ok = await respondToTradeOffer(offerId, status);
    if (!ok) {
      toast.error(
        "Antwort konnte nicht gespeichert werden",
        "Bitte versuche es gleich noch einmal."
      );
      return;
    }
    if (status === "accepted") {
      toast.success(
        `Tausch mit ${partner} angenommen`,
        "Kontaktiert euch jetzt per Discord, um den Versand abzustimmen."
      );
    } else {
      toast.info(`Angebot von ${partner} abgelehnt`);
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedLanguage("ALL");
    setSelectedCondition("ALL");
    setSelectedKind("ALL");
    setOnlyVerified(false);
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
          .getElementById("trade-create-section")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  const activeCountLabel = `${tradeListings.length} ${
    tradeListings.length === 1 ? "Tausch-Inserat" : "Tausch-Inserate"
  } aktiv`;

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-12 space-y-6">
      {/* 1. Collapsible Anthracite Hero Banner */}
      <CollapsibleHeroBanner
        storageKey="mf-hero:trade"
        surfaceClass="mf-card-trade mf-grain"
        backdrop="trade"
        title="Karten tauschen"
        collapsedHint={activeCountLabel}
        collapsedCta={
          <ForgeCta compact onClick={handleOpenCreate}>
            Tausch anbieten
          </ForgeCta>
        }
        eyebrow={
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-seam text-bone text-xs font-bold">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
            <span>{activeCountLabel}</span>
          </span>
        }
      >
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy + Forge CTA */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5 pr-12 sm:pr-0">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-seam text-bone text-xs font-bold">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
                <span>{activeCountLabel}</span>
              </span>

              <h1 className="mf-display text-[clamp(36px,4.8vw,54px)] text-bone leading-[1.02]">
                Karten tauschen
              </h1>

              <p className="text-[15.5px] sm:text-[17px] text-muted max-w-[490px] leading-[1.5]">
                Tausche Karten, Slabs und Sealed-Produkte 1:1 oder mit
                Wertausgleich. Die ETV-Waage zeigt dir sofort auf den Cent, ob
                ein Deal ausgeglichen ist.
              </p>

              <div className="pt-1">
                <ForgeCta onClick={handleOpenCreate}>Tausch anbieten</ForgeCta>
              </div>
            </div>

            {/* Right Visual: Balanced ETV Scale with Glurak ex + Pikachu AR + +50 € Coin */}
            <div
              aria-hidden="true"
              className="lg:col-span-6 flex flex-col items-center justify-center pt-2 lg:pt-4 select-none"
            >
              <div className="w-full max-w-[400px]">
                <div className="grid grid-cols-2 items-end gap-8 px-4 pb-2 relative">
                  <div className="flex justify-center">
                    <img
                      src="/redesign/card-charizard-ex.png"
                      alt=""
                      width={180}
                      height={252}
                      className="w-[106px] sm:w-[122px] h-auto rounded-lg drop-shadow-[0_14px_24px_rgba(0,0,0,0.52)]"
                    />
                  </div>
                  <div className="flex justify-center relative">
                    <img
                      src="/redesign/card-pikachu-ar.png"
                      alt=""
                      width={180}
                      height={252}
                      className="w-[106px] sm:w-[122px] h-auto rounded-lg drop-shadow-[0_14px_24px_rgba(0,0,0,0.52)]"
                    />
                    <span className="absolute -left-5 bottom-2 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gold border-[2.5px] border-night text-night font-extrabold text-xs sm:text-[13px] flex items-center justify-center tabular-nums shadow-[0_0_20px_rgba(242,122,51,0.38)]">
                      +50 €
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full bg-seam-strong rounded-full" />
                <div className="flex justify-center -mt-0.5">
                  <svg width="48" height="28" viewBox="0 0 58 36" fill="none">
                    <path
                      d="M25.5 3.5 C27.2 0.8, 30.8 0.8, 32.5 3.5 L53.5 30.5 C55.2 32.9, 53.5 36, 50.5 36 L7.5 36 C4.5 36, 2.8 32.9, 4.5 30.5 Z"
                      fill="#2F323B"
                      stroke="#3B3F4A"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Dark Anthracite ETV Explanation Steps inside Hero */}
          <div className="space-y-3">
            <p className="text-xs sm:text-[13.5px] font-extrabold text-muted">
              So funktioniert der ETV-Wertausgleich
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  n: "1",
                  title: "Wert ermitteln",
                  desc: "Jede Karte bekommt einen ETV: ihren aktuellen Marktwert in Euro.",
                },
                {
                  n: "2",
                  title: "Differenz sehen",
                  desc: "Die Waage zeigt dir auf den Cent, wie weit beide Karten auseinanderliegen.",
                },
                {
                  n: "3",
                  title: "Fair ausgleichen",
                  desc: "Wer die günstigere Karte gibt, legt die Differenz in Euro drauf.",
                },
              ].map((step) => (
                <div
                  key={step.n}
                  className="rounded-[18px] bg-night border border-seam p-4 flex items-start gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="w-6 h-6 rounded-full bg-gold/15 border border-gold/40 text-gold-hover text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5"
                  >
                    {step.n}
                  </span>
                  <div>
                    <h2 className="font-extrabold text-[14px] text-bone leading-snug">
                      {step.title}
                    </h2>
                    <p className="text-[12.5px] text-muted leading-[1.42] mt-0.5">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CollapsibleHeroBanner>

      {/* 2. Featured Pending Counter-Offer Banner (Page 27 Middle — Real Data) */}
      {featuredOffer && (
        <section
          aria-label="Neues Gegenangebot"
          className="rounded-[32px] bg-anvil border-2 border-gold/60 p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-3.5">
              <span className="inline-flex px-3 py-1 rounded-full bg-gold text-night text-xs font-extrabold">
                Neues Gegenangebot
              </span>
              <h2 className="mf-h2 text-xl sm:text-2xl text-bone leading-snug">
                {featuredOffer.fromUser.username} bietet dir{" "}
                {featuredOffer.offeredCardsDescription} für dein{" "}
                {featuredOffer.listing.name}
              </h2>
              <p className="text-sm text-muted">
                Die ETV-Waage zeigt: Mit dem Ausgleich ist der Tausch fair.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <ForgeCta onClick={() => setActiveTab("offers")}>
                  Angebot ansehen
                </ForgeCta>
                <button
                  type="button"
                  onClick={() =>
                    handleRespond(
                      featuredOffer.id,
                      "declined",
                      featuredOffer.fromUser.username
                    )
                  }
                  className={cn(
                    BTN_SECONDARY,
                    "px-5 min-h-[46px] bg-transparent border-seam-strong text-sm"
                  )}
                >
                  Ablehnen
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[24px] bg-night border border-seam p-4 sm:p-5 text-bone flex flex-col items-center">
                <span className="px-3.5 py-1 rounded-full bg-gold/15 border border-gold/40 text-gold-hover text-xs font-bold mb-3">
                  Ausgeglichen
                </span>
                <div className="w-full max-w-[340px]">
                  <div className="grid grid-cols-2 items-end gap-6 px-3 pb-2 relative">
                    <div className="flex justify-center">
                      <img
                        src={
                          featuredOffer.offeredImages?.[0] ||
                          "/redesign/card-charizard-vstar.png"
                        }
                        alt={featuredOffer.offeredCardsDescription}
                        className="w-[84px] sm:w-[96px] h-auto rounded-lg shadow-md"
                      />
                    </div>
                    <div className="flex justify-center">
                      <img
                        src={
                          featuredOffer.listing.photos?.[0] ||
                          "/redesign/card-charizard-ex.png"
                        }
                        alt={featuredOffer.listing.name}
                        className="w-[84px] sm:w-[96px] h-auto rounded-lg shadow-md"
                      />
                    </div>
                    {Math.abs(
                      (featuredOffer.listing.estimatedTradeValue ||
                        featuredOffer.listing.price ||
                        0) - featuredOffer.estimatedValue
                    ) > 0 && (
                      <span className="absolute left-1/2 -translate-x-1/2 bottom-3 w-11 h-11 rounded-full bg-gold border-2 border-night text-night text-[11px] font-extrabold flex items-center justify-center tabular-nums">
                        +
                        {Math.round(
                          Math.abs(
                            (featuredOffer.listing.estimatedTradeValue ||
                              featuredOffer.listing.price ||
                              0) - featuredOffer.estimatedValue
                          )
                        )}{" "}
                        €
                      </span>
                    )}
                  </div>
                  <div className="h-2 w-full bg-seam-strong rounded-full" />
                  <div className="flex justify-center -mt-0.5">
                    <svg width="38" height="22" viewBox="0 0 58 36" fill="none">
                      <path
                        d="M25.5 3.5 C27.2 0.8, 30.8 0.8, 32.5 3.5 L53.5 30.5 C55.2 32.9, 53.5 36, 50.5 36 L7.5 36 C4.5 36, 2.8 32.9, 4.5 30.5 Z"
                        fill="#2F323B"
                        stroke="#3B3F4A"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Inline Create Studio */}
      {studioOpen && (
        <div id="trade-create-section" className="panel-rise">
          <CardForgeStudio
            initialType="trade"
            mode="inline"
            onSuccess={() => setStudioOpen(false)}
            onCancel={() => setStudioOpen(false)}
          />
        </div>
      )}

      {/* 3. Tauschbörse Header & Tabs (Page 27) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <h2 className="mf-h2 text-[26px] sm:text-[30px] text-bone">
          Tauschbörse
        </h2>

        <div
          role="tablist"
          aria-label="Tauschbörse Ansichten"
          className="inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "browse"}
            onClick={() => setActiveTab("browse")}
            className={cn(
              "inline-flex items-center gap-2 px-4 min-h-[42px] rounded-full text-xs sm:text-[13px] font-bold transition-colors cursor-pointer border",
              activeTab === "browse"
                ? "bg-bone text-night border-bone"
                : "bg-anvil text-bone/85 border-seam hover:border-seam-strong"
            )}
          >
            <span>Tauschkarten</span>
            <span
              className={cn(
                "min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums",
                activeTab === "browse"
                  ? "bg-night text-bone"
                  : "bg-night/80 text-muted"
              )}
            >
              {filteredTrades.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "offers"}
            onClick={() => setActiveTab("offers")}
            className={cn(
              "inline-flex items-center gap-2 px-4 min-h-[42px] rounded-full text-xs sm:text-[13px] font-bold transition-colors cursor-pointer border",
              activeTab === "offers"
                ? "bg-bone text-night border-bone"
                : "bg-anvil text-bone/85 border-seam hover:border-seam-strong"
            )}
          >
            <span>Gegenangebote</span>
            <span
              className={cn(
                "min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums",
                pendingReceivedOffers.length > 0
                  ? "bg-gold text-night"
                  : activeTab === "offers"
                  ? "bg-night text-bone"
                  : "bg-night/80 text-muted"
              )}
            >
              {pendingReceivedOffers.length > 0
                ? pendingReceivedOffers.length
                : myReceivedOffers.length}
            </span>
          </button>
        </div>
      </div>

      {/* 4. Filter Bar (only in browse tab) */}
      {activeTab === "browse" && (
        <section
          aria-label="Tauschkarten filtern"
          className="rounded-[32px] bg-anvil border border-seam/70 p-4 sm:p-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-2 lg:col-span-3 space-y-1.5">
              <label
                htmlFor="trade-search"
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
                  id="trade-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Karte, Set oder Nummer suchen"
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-night border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
                />
              </div>
            </div>

            <div className="lg:col-span-2 space-y-1.5">
              <label
                htmlFor="trade-language"
                className="block text-[12px] font-semibold text-muted pl-1"
              >
                Sprache
              </label>
              <div className="relative">
                <select
                  id="trade-language"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full min-h-[44px] appearance-none pl-4 pr-9 rounded-full bg-night border border-seam focus:border-bone text-[13px] font-semibold text-bone outline-none cursor-pointer"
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

            <div className="lg:col-span-2 space-y-1.5">
              <label
                htmlFor="trade-condition"
                className="block text-[12px] font-semibold text-muted pl-1"
              >
                Zustand
              </label>
              <div className="relative">
                <select
                  id="trade-condition"
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="w-full min-h-[44px] appearance-none pl-4 pr-9 rounded-full bg-night border border-seam focus:border-bone text-[13px] font-semibold text-bone outline-none cursor-pointer"
                >
                  <option value="ALL">Alle Zustände</option>
                  <option value="Graded">Graded / Slab</option>
                  <option value="NM">Near Mint</option>
                  <option value="EX">Excellent</option>
                  <option value="GD">Good</option>
                  <option value="LP">Light Played</option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>
            </div>

            <div className="lg:col-span-2 space-y-1.5">
              <label
                htmlFor="trade-kind"
                className="block text-[12px] font-semibold text-muted pl-1"
              >
                Art
              </label>
              <div className="relative">
                <select
                  id="trade-kind"
                  value={selectedKind}
                  onChange={(e) =>
                    setSelectedKind(e.target.value as ItemKindFilter)
                  }
                  className="w-full min-h-[44px] appearance-none pl-4 pr-9 rounded-full bg-night border border-seam focus:border-bone text-[13px] font-semibold text-bone outline-none cursor-pointer"
                >
                  <option value="ALL">Alle Arten</option>
                  <option value="single">Einzelkarten</option>
                  <option value="slab">Graded Slabs</option>
                  <option value="sealed">Sealed-Produkte</option>
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-2 justify-between lg:justify-end">
              <label className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-full bg-night border border-seam hover:border-seam-strong text-xs font-semibold text-bone cursor-pointer select-none whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={onlyVerified}
                  onChange={(e) => setOnlyVerified(e.target.checked)}
                  className="mf-checkbox"
                />
                <span>Nur verifizierte</span>
              </label>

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
                    "px-3.5 min-h-[34px] rounded-full text-xs font-bold transition-colors cursor-pointer",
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
                    "px-3.5 min-h-[34px] rounded-full text-xs font-bold transition-colors cursor-pointer",
                    viewMode === "deck"
                      ? "bg-bone text-night"
                      : "text-muted hover:text-bone"
                  )}
                >
                  Stapel
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Browse Grid / Deck */}
      {activeTab === "browse" && (
        <>
          {filteredTrades.length === 0 ? (
            <MarketEmptyState
              theme={tradeTheme}
              title={
                tradeListings.length === 0
                  ? "Noch keine Tauschkarten"
                  : "Keine passenden Tauschkarten"
              }
              description={
                tradeListings.length === 0
                  ? "Biete deine erste Karte zum 1:1 Tausch an."
                  : "Für deine Filter gibt es keine Tauschkarten. Passe die Suche an oder setze die Filter zurück."
              }
              primaryLabel="Tausch anbieten"
              onPrimary={handleOpenCreate}
              secondaryLabel={
                tradeListings.length > 0 ? "Filter zurücksetzen" : undefined
              }
              onSecondary={resetFilters}
            />
          ) : viewMode === "deck" ? (
            <MobileSwipeDeck
              cards={filteredTrades}
              onTradeClick={setSelectedTradeCard}
            />
          ) : (
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {filteredTrades.map((card) => (
                <MarketListingCard
                  key={card.id}
                  card={card}
                  mode="trade"
                  onTradeClick={setSelectedTradeCard}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* 6. Received Offers Tab */}
      {activeTab === "offers" && (
        <div className="space-y-4">
          {!currentUser ? (
            <MarketEmptyState
              theme={tradeTheme}
              icon={Inbox}
              title="Melde dich an"
              description="Eingehende Tauschangebote für deine Karten siehst du nach der Anmeldung."
              primaryLabel="Jetzt anmelden"
              onPrimary={() => openAuthModal("login")}
            />
          ) : myReceivedOffers.length === 0 ? (
            <MarketEmptyState
              theme={tradeTheme}
              icon={Inbox}
              title="Noch keine Gegenangebote"
              description="Sobald ein Sammler über die ETV-Waage ein Angebot für deine Karten einreicht, erscheint es hier."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myReceivedOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-[24px] p-5 bg-anvil border border-seam/70 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-seam/60">
                    <div className="flex items-center gap-3 min-w-0">
                      <HoloAvatarFrame
                        avatarUrl={offer.fromUser.avatarUrl}
                        username={offer.fromUser.username}
                        role={offer.fromUser.role}
                        frame={offer.fromUser.avatarFrame}
                        verified={offer.fromUser.verified}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-bone truncate">
                          {offer.fromUser.username}
                        </p>
                        <p className="text-xs text-muted truncate">
                          für{" "}
                          <span className="font-semibold text-trade">
                            {offer.listing.name}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-gold text-night text-xs font-extrabold tabular-nums shrink-0">
                      ETV {formatEuroCompact(offer.estimatedValue)}
                    </span>
                  </div>

                  <div className="rounded-[16px] bg-night p-3.5 border border-seam/60 space-y-1 text-sm">
                    <span className="text-[11px] font-bold text-subtle block">
                      Angeboten
                    </span>
                    <p className="text-bone">{offer.offeredCardsDescription}</p>
                    {offer.message && (
                      <p className="text-muted italic pt-1.5 mt-1.5 border-t border-seam/60 text-xs">
                        „{offer.message}“
                      </p>
                    )}
                  </div>

                  {offer.status === "pending" ? (
                    <div className="flex items-center gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleRespond(
                            offer.id,
                            "accepted",
                            offer.fromUser.username
                          )
                        }
                        className={cn(
                          BTN_PRIMARY,
                          "flex-1 min-h-[44px] text-sm inline-flex items-center justify-center gap-1.5"
                        )}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Annehmen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleRespond(
                            offer.id,
                            "declined",
                            offer.fromUser.username
                          )
                        }
                        className={cn(
                          BTN_SECONDARY,
                          "px-5 min-h-[44px] text-sm inline-flex items-center gap-1.5"
                        )}
                      >
                        <XIcon className="w-4 h-4" />
                        <span>Ablehnen</span>
                      </button>
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "flex items-center justify-center gap-1.5 py-2.5 rounded-full border text-xs font-bold",
                        offer.status === "accepted"
                          ? "bg-night border-trade/50 text-trade"
                          : "bg-night border-seam text-subtle"
                      )}
                    >
                      {offer.status === "accepted" ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XIcon className="w-4 h-4" />
                      )}
                      <span>
                        {offer.status === "accepted"
                          ? "Angenommen"
                          : "Abgelehnt"}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <TradeBalanceDrawer
        listing={selectedTradeCard}
        isOpen={Boolean(selectedTradeCard)}
        onClose={() => setSelectedTradeCard(null)}
      />
    </div>
  );
}
