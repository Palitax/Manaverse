"use client";

import React, { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { CardListing } from "@/types";
import { CollectorSlabCard } from "@/components/cards/collector-slab-card";
import { MarketHubNavigation } from "@/components/market/market-hub-navigation";
import { MobileSwipeDeck } from "@/components/market/mobile-swipe-deck";
import { CardForgeStudio } from "@/components/forms/card-forge-studio";
import { TradeBalanceDrawer } from "@/components/cards/trade-balance-drawer";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import { ArrowLeftRight, Inbox, CheckCircle2, X as XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { MarketPageHeader, MarketEmptyState } from "@/components/market/page-shell";
import { toast } from "@/components/ui/toast";
import {
  isVerifiedCollector,
  MODE_THEME,
  BTN_PRIMARY,
  BTN_SECONDARY,
  formatEuro,
} from "@/lib/design-system";

export default function TradePage() {
  const { listings, tradeOffers, currentUser, openAuthModal, respondToTradeOffer } = useStore();
  const tradeTheme = MODE_THEME.trade;
  const [activeTab, setActiveTab] = useState<"browse" | "offers">("browse");
  const [studioOpen, setStudioOpen] = useState(false);
  const [selectedTradeCard, setSelectedTradeCard] = useState<CardListing | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "deck">("grid");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
  const [selectedCondition, setSelectedCondition] = useState<string>("ALL");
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
        if (!matchesName && !matchesSet && !matchesSeller && !matchesWants) return false;
      }
      if (selectedLanguage !== "ALL" && card.language !== selectedLanguage) return false;
      if (selectedCondition !== "ALL" && card.condition !== selectedCondition) return false;
      if (onlyVerified && !isVerifiedCollector(card.user)) return false;
      return true;
    });
  }, [tradeListings, searchQuery, selectedLanguage, selectedCondition, onlyVerified]);

  const myReceivedOffers = currentUser
    ? tradeOffers.filter((o) => o.listing.userId === currentUser.id)
    : [];
  const pendingReceivedCount = myReceivedOffers.filter((o) => o.status === "pending").length;

  const handleRespond = async (offerId: string, status: "accepted" | "declined", partner: string) => {
    const ok = await respondToTradeOffer(offerId, status);
    if (!ok) {
      toast.error("Antwort konnte nicht gespeichert werden", "Bitte versuche es gleich noch einmal.");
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

  const counts = useMemo(() => {
    const sellCount = listings.filter((l) => l.type === "sell" && l.status === "active").length;
    const tradeCount = tradeListings.length;
    const wantCount = listings.filter((l) => l.type === "looking_for" && l.status === "active").length;
    return {
      sell: sellCount,
      trade: tradeCount,
      looking_for: wantCount,
      all: sellCount + tradeCount + wantCount,
    };
  }, [listings, tradeListings]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedLanguage("ALL");
    setSelectedCondition("ALL");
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
        document.getElementById("trade-create-section")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <MarketPageHeader
        theme={tradeTheme}
        title="Karten tauschen"
        description="Tausche 1:1 oder mit Wertausgleich — die ETV-Waage zeigt dir sofort auf den Cent, ob ein Deal ausgeglichen ist."
        aside={
          <div className="border border-seam bg-anvil px-4 py-3 self-start md:self-auto">
            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-subtle block">
              TAUSCH-INSERATE
            </span>
            <span className="font-mono text-xl font-medium text-trade tabular-nums">
              {filteredTrades.length} AKTIV
            </span>
          </div>
        }
      />

      <MarketHubNavigation
        activeMode="trade"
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
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onResetFilters={resetFilters}
      />

      {studioOpen && (
        <div id="trade-create-section" className="mb-8 panel-rise">
          <CardForgeStudio
            initialType="trade"
            mode="inline"
            onSuccess={() => setStudioOpen(false)}
            onCancel={() => setStudioOpen(false)}
          />
        </div>
      )}

      {/* Segmented Hairline Tabs: Browse vs My Offers */}
      <div
        role="tablist"
        className="inline-flex items-stretch bg-anvil border border-seam divide-x divide-seam mb-6"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "browse"}
          onClick={() => setActiveTab("browse")}
          className={cn(
            "relative px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors min-h-[44px] flex items-center gap-2 cursor-pointer",
            activeTab === "browse" ? "bg-night text-bone font-bold" : "text-muted hover:text-bone"
          )}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          <span>Tauschkarten</span>
          <span className="text-[10px] text-subtle tabular-nums">{filteredTrades.length}</span>
          {activeTab === "browse" && (
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-trade" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "offers"}
          onClick={() => setActiveTab("offers")}
          className={cn(
            "relative px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors flex items-center gap-2 min-h-[44px] cursor-pointer",
            activeTab === "offers" ? "bg-night text-bone font-bold" : "text-muted hover:text-bone"
          )}
        >
          <Inbox className="w-3.5 h-3.5" />
          <span>Gegenangebote</span>
          {pendingReceivedCount > 0 ? (
            <span className="min-w-[18px] h-[18px] px-1 bg-trade text-night text-[10px] font-bold flex items-center justify-center tabular-nums">
              {pendingReceivedCount}
            </span>
          ) : (
            <span className="text-[10px] text-subtle tabular-nums">{myReceivedOffers.length}</span>
          )}
          {activeTab === "offers" && (
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-trade" />
          )}
        </button>
      </div>

      {activeTab === "browse" && (
        <>
          {filteredTrades.length === 0 ? (
            <MarketEmptyState
              theme={tradeTheme}
              title={tradeListings.length === 0 ? "Noch keine Tauschkarten" : "Keine passenden Tauschkarten"}
              description={
                tradeListings.length === 0
                  ? "Biete deine erste Karte zum 1:1 Tausch an."
                  : "Für deine Filter gibt es keine Tauschkarten. Passe die Suche an oder setze die Filter zurück."
              }
              primaryLabel="Tauschkarte einstellen"
              onPrimary={handleOpenCreate}
              secondaryLabel={tradeListings.length > 0 ? "Filter zurücksetzen" : undefined}
              onSecondary={resetFilters}
            />
          ) : viewMode === "deck" ? (
            <MobileSwipeDeck cards={filteredTrades} onTradeClick={setSelectedTradeCard} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-seam border border-seam">
              {filteredTrades.map((card) => (
                <div key={card.id} className="bg-night p-4 sm:p-5 flex items-start justify-center">
                  <CollectorSlabCard card={card} onTradeClick={setSelectedTradeCard} />
                </div>
              ))}
            </div>
          )}
        </>
      )}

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
              description="Sobald ein Sammler über die Tausch-Waage ein Angebot für deine Karten einreicht, erscheint es hier."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-seam border border-seam">
              {myReceivedOffers.map((offer) => (
                <div key={offer.id} className="p-5 bg-anvil space-y-4">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-seam">
                    <div className="flex items-center gap-3 min-w-0">
                      <HoloAvatarFrame
                        avatarUrl={offer.fromUser.avatarUrl}
                        username={offer.fromUser.username}
                        role={offer.fromUser.role}
                        verified={offer.fromUser.verified}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-bone truncate">{offer.fromUser.username}</p>
                        <p className="text-[11px] text-subtle truncate">
                          für <span className="font-semibold text-trade">{offer.listing.name}</span>
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-medium text-bone bg-night px-2.5 py-1 border border-seam tabular-nums shrink-0">
                      {formatEuro(offer.estimatedValue)}
                    </span>
                  </div>

                  <div className="text-xs bg-night p-3.5 border border-seam space-y-1">
                    <span className="font-mono text-[10px] text-subtle uppercase tracking-[0.08em] block">
                      ANGEBOTEN
                    </span>
                    <p className="text-bone">{offer.offeredCardsDescription}</p>
                    {offer.message && (
                      <p className="text-muted italic pt-1.5 mt-1.5 border-t border-seam">
                        „{offer.message}“
                      </p>
                    )}
                  </div>

                  {offer.status === "pending" ? (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleRespond(offer.id, "accepted", offer.fromUser.username)}
                        className={cn(
                          BTN_PRIMARY,
                          "flex-1 py-2.5 text-xs uppercase tracking-[0.06em] min-h-[44px] flex items-center justify-center gap-1.5"
                        )}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Annehmen</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRespond(offer.id, "declined", offer.fromUser.username)}
                        className={cn(
                          BTN_SECONDARY,
                          "px-4 py-2.5 text-xs min-h-[44px] flex items-center gap-1.5"
                        )}
                      >
                        <XIcon className="w-4 h-4" />
                        <span>Ablehnen</span>
                      </button>
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "flex items-center justify-center gap-1.5 py-2.5 border font-mono text-xs uppercase tracking-[0.06em]",
                        offer.status === "accepted"
                          ? "bg-night border-seek/50 text-seek"
                          : "bg-night border-seam text-subtle"
                      )}
                    >
                      {offer.status === "accepted" ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XIcon className="w-4 h-4" />
                      )}
                      <span>{offer.status === "accepted" ? "Angenommen" : "Abgelehnt"}</span>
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
