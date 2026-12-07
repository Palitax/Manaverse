"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useStore } from "@/lib/store";
import { CollectorSlabCard } from "@/components/cards/collector-slab-card";
import { MarketHubNavigation } from "@/components/market/market-hub-navigation";
import { CardForgeStudio } from "@/components/forms/card-forge-studio";
import { Plus, ArrowRight } from "lucide-react";
import { MODE_THEME, BTN_SECONDARY, formatEuro } from "@/lib/design-system";
import { MarketPageHeader, MarketEmptyState } from "@/components/market/page-shell";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CardLanguage } from "@/types";

export default function SellPage() {
  const { currentUser, listings, openAuthModal } = useStore();
  const [studioOpen, setStudioOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
  const [selectedCondition, setSelectedCondition] = useState<string>("ALL");
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "draft" | "sold">("all");
  const [prefilledCard, setPrefilledCard] = useState<{
    name?: string;
    set?: string;
    number?: string;
    lang?: CardLanguage;
    photo?: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const name = params.get("name");
      if (name) {
        setPrefilledCard({
          name: name || undefined,
          set: params.get("set") || undefined,
          number: params.get("number") || undefined,
          lang: (params.get("lang")?.toUpperCase() || undefined) as CardLanguage | undefined,
          photo: params.get("photo") || undefined,
        });
        setStudioOpen(true);
      }
    }
  }, []);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedLanguage("ALL");
    setSelectedCondition("ALL");
    setOnlyVerified(false);
  };

  const allMySellListings = useMemo(() => {
    return currentUser
      ? listings.filter(
          (l) =>
            (l.userId === currentUser.id ||
              l.user?.id === currentUser.id ||
              (currentUser.username &&
                l.user?.username?.toLowerCase() === currentUser.username.toLowerCase())) &&
            l.type === "sell"
        )
      : [];
  }, [currentUser, listings]);

  const filteredMySellListings = useMemo(() => {
    return allMySellListings.filter((card) => {
      if (statusFilter !== "all" && card.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = card.name.toLowerCase().includes(q);
        const matchesSet = card.set?.toLowerCase().includes(q);
        const matchesNumber = card.cardNumber?.toLowerCase().includes(q);
        if (!matchesName && !matchesSet && !matchesNumber) return false;
      }
      if (selectedLanguage !== "ALL" && card.language !== selectedLanguage) return false;
      if (selectedCondition !== "ALL" && card.condition !== selectedCondition) return false;
      return true;
    });
  }, [allMySellListings, statusFilter, searchQuery, selectedLanguage, selectedCondition]);

  const activeMySellListings = useMemo(
    () => allMySellListings.filter((l) => l.status === "active"),
    [allMySellListings]
  );

  const totalValue = useMemo(
    () => activeMySellListings.reduce((acc, curr) => acc + (curr.price || 0), 0),
    [activeMySellListings]
  );

  const counts = useMemo(() => {
    const sellCount = listings.filter((l) => l.type === "sell" && l.status === "active").length;
    const tradeCount = listings.filter((l) => l.type === "trade" && l.status === "active").length;
    const wantCount = listings.filter((l) => l.type === "looking_for" && l.status === "active").length;
    return {
      sell: sellCount,
      trade: tradeCount,
      looking_for: wantCount,
      all: sellCount + tradeCount + wantCount,
    };
  }, [listings]);

  const handleOpenCreate = () => {
    if (!currentUser) {
      openAuthModal("register");
      return;
    }
    setStudioOpen((prev) => !prev);
    if (!studioOpen) {
      setTimeout(() => {
        document.getElementById("sell-create-section")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  };

  const sellTheme = MODE_THEME.sell;
  const SellIcon = sellTheme.icon;
  const statusTabs: Array<{ id: "all" | "active" | "draft" | "sold"; label: string; count: number }> = [
    { id: "all", label: "Alle", count: allMySellListings.length },
    { id: "active", label: "Aktiv", count: allMySellListings.filter((l) => l.status === "active").length },
    { id: "draft", label: "Entwürfe", count: allMySellListings.filter((l) => l.status === "draft").length },
    { id: "sold", label: "Verkauft", count: allMySellListings.filter((l) => l.status === "sold").length },
  ];

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <MarketPageHeader
        theme={sellTheme}
        title="Deine Vitrine"
        description="Verwalte deine Verkaufs-Inserate oder reiche ganze Sammlungen direkt beim Manacards Ankauf ein."
        aside={
          currentUser && activeMySellListings.length > 0 ? (
            <div className="grid grid-cols-2 gap-px bg-seam border border-seam self-start md:self-auto">
              <div className="bg-anvil px-4 py-3">
                <span className="font-mono text-[10px] text-subtle uppercase tracking-[0.08em] block">
                  VITRINENWERT
                </span>
                <span className={cn("font-mono text-lg font-medium tabular-nums", sellTheme.text)}>
                  {formatEuro(totalValue)}
                </span>
              </div>
              <div className="bg-anvil px-4 py-3">
                <span className="font-mono text-[10px] text-subtle uppercase tracking-[0.08em] block">
                  ONLINE
                </span>
                <span className="font-mono text-lg font-medium text-bone tabular-nums">
                  {activeMySellListings.length}{" "}
                  {activeMySellListings.length === 1 ? "KARTE" : "KARTEN"}
                </span>
              </div>
            </div>
          ) : undefined
        }
      />

      <MarketHubNavigation
        activeMode="own_sell"
        counts={counts}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        selectedCondition={selectedCondition}
        onConditionChange={setSelectedCondition}
        onlyVerified={onlyVerified}
        onVerifiedChange={setOnlyVerified}
        onOpenCreate={handleOpenCreate}
        onResetFilters={resetFilters}
      />

      {/* Sammlungs-Ankauf (Bulk) Band */}
      <div className="relative p-5 sm:p-6 bg-anvil border border-seam flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-sell" />
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-11 h-11 bg-night border border-sell/45 flex items-center justify-center shrink-0 text-sell">
            <SellIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-sell block">
              01 // DIREKTANKAUF · 24 STD. AUSZAHLUNG
            </span>
            <h2 className="mf-h2 text-base sm:text-lg text-bone mt-0.5">
              Ganze Sammlung verkaufen?
            </h2>
            <p className="text-xs sm:text-sm text-muted mt-0.5 leading-relaxed">
              Reiche einzelne Holos, Graded Slabs oder ganze Binder gesammelt ein — Auszahlung per
              PayPal oder IBAN.
            </p>
          </div>
        </div>

        <Link
          href="/sell/bulk"
          className={cn(
            BTN_SECONDARY,
            "px-5 py-3 bg-night text-xs font-mono uppercase tracking-[0.08em] flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px]"
          )}
        >
          <span>Sammlung einreichen</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* In-Page Inserat-Erstellung */}
      {studioOpen && (
        <div id="sell-create-section" className="mb-10 panel-rise">
          <CardForgeStudio
            initialType="sell"
            initialName={prefilledCard?.name}
            initialSet={prefilledCard?.set}
            initialNumber={prefilledCard?.number}
            initialLanguage={prefilledCard?.lang}
            initialPhoto={prefilledCard?.photo}
            mode="inline"
            onSuccess={() => {
              setStudioOpen(false);
              setPrefilledCard(null);
            }}
            onCancel={() => {
              setStudioOpen(false);
              setPrefilledCard(null);
            }}
          />
        </div>
      )}

      {!currentUser ? (
        <MarketEmptyState
          theme={sellTheme}
          title="Melde dich an für deine Vitrine"
          description="Nach der Anmeldung siehst du hier deine Verkaufskarten, Entwürfe und abgeschlossenen Verkäufe."
          primaryLabel="Jetzt anmelden"
          onPrimary={() => openAuthModal("login")}
          secondaryLabel="Zum Marktplatz"
          secondaryHref="/buy"
        />
      ) : allMySellListings.length === 0 ? (
        <MarketEmptyState
          theme={sellTheme}
          title="Noch keine Karten in deiner Vitrine"
          description="Stelle deine erste Karte als Collector Slab ein, um Kaufanfragen und Preisvorschläge zu erhalten."
          primaryLabel="Erste Karte einstellen"
          onPrimary={handleOpenCreate}
          secondaryLabel={counts.sell > 0 ? `Marktplatz ansehen (${counts.sell})` : "Zum Marktplatz"}
          secondaryHref="/buy"
        />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              role="tablist"
              className="inline-flex items-stretch bg-anvil border border-seam divide-x divide-seam overflow-x-auto no-scrollbar self-start"
            >
              {statusTabs.map((t) => {
                const active = statusFilter === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStatusFilter(t.id)}
                    className={cn(
                      "relative px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors min-h-[44px] flex items-center gap-2 whitespace-nowrap cursor-pointer",
                      active ? "bg-night text-bone font-bold" : "text-muted hover:text-bone"
                    )}
                  >
                    <span>{t.label}</span>
                    <span className="text-[10px] text-subtle tabular-nums">{t.count}</span>
                    {active && (
                      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-sell" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="font-mono text-xs uppercase tracking-[0.08em] text-sell hover:text-bone flex items-center gap-1.5 min-h-[44px] self-start sm:self-auto cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Weitere Karte hinzufügen</span>
            </button>
          </div>

          {filteredMySellListings.length === 0 ? (
            <div className="py-12 text-center font-mono text-xs uppercase text-subtle bg-anvil border border-seam p-6">
              Keine Karten für diesen Filter gefunden.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-seam border border-seam">
              {filteredMySellListings.map((card) => (
                <div key={card.id} className="bg-night p-4 sm:p-5 flex items-start justify-center">
                  <CollectorSlabCard card={card} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
