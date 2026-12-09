"use client";

import React, { useState } from "react";
import { CardListing } from "@/types";
import { CollectorSlabCard } from "../cards/collector-slab-card";
import { ChevronLeft, ChevronRight, Layers } from "lucide-react";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/lib/design-system";
import { cn } from "@/lib/utils";

interface MobileSwipeDeckProps {
  cards: CardListing[];
  onTradeClick?: (card: CardListing) => void;
}

export function MobileSwipeDeck({ cards, onTradeClick }: MobileSwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!cards || cards.length === 0) {
    return (
      <div className="p-8 text-center rounded-[24px] bg-anvil border border-seam text-xs space-y-2 max-w-md mx-auto">
        <p className="font-bold text-bone">Keine Karten gefunden</p>
        <p className="text-muted">Passe deine Filter an oder stelle selbst eine Karte ein.</p>
      </div>
    );
  }

  const safeIndex = Math.min(currentIndex, cards.length - 1);
  const currentCard = cards[safeIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : cards.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < cards.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="space-y-4 max-w-md mx-auto">
      <div className="flex items-center justify-between px-1 text-xs">
        <div className="flex items-center gap-1.5 font-mono uppercase tracking-[0.08em] text-muted">
          <Layers className="w-4 h-4 text-subtle" />
          <span>Kartenstapel</span>
        </div>
        <div className="font-mono text-xs text-subtle tabular-nums">
          <b className="text-bone">{safeIndex + 1}</b> / {cards.length}
        </div>
      </div>

      <div className="h-1 rounded-full bg-seam overflow-hidden">
        <div
          className="h-full bg-gold transition-all duration-300"
          style={{ width: `${((safeIndex + 1) / cards.length) * 100}%` }}
        />
      </div>

      <div className="rounded-[26px] border border-seam bg-anvil/60 p-4 sm:p-5">
        <CollectorSlabCard
          key={currentCard.id}
          card={currentCard}
          onTradeClick={onTradeClick}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={handlePrev}
          className={cn(
            BTN_SECONDARY,
            "py-3 px-4 text-sm flex items-center justify-center gap-1.5 min-h-[48px]"
          )}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Zurück</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className={cn(
            BTN_PRIMARY,
            "py-3 px-4 text-sm flex items-center justify-center gap-1.5 min-h-[48px]"
          )}
        >
          <span>Nächste</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
