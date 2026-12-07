"use client";

import React, { useState } from "react";
import { CardListing } from "@/types";
import { useStore } from "@/lib/store";
import { X, ArrowLeftRight, CheckCircle2 } from "lucide-react";
import { PokemonSearchInput } from "./pokemon-search-input";
import {
  BTN_PRIMARY,
  BTN_CLOSE,
  INPUT_BASE,
  MODAL_OVERLAY,
  MODAL_PANEL,
  formatEuro,
} from "@/lib/design-system";
import { Portal } from "@/components/ui/portal";
import { cn } from "@/lib/utils";

interface TradeProposalModalProps {
  listing: CardListing;
  isOpen: boolean;
  onClose: () => void;
}

export function TradeProposalModal({
  listing,
  isOpen,
  onClose,
}: TradeProposalModalProps) {
  const { addTradeOffer } = useStore();
  const [offeredCardName, setOfferedCardName] = useState("");
  const [estimatedValue, setEstimatedValue] = useState<number>(listing.estimatedTradeValue || 50);
  const [photoUrl, setPhotoUrl] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offeredCardName) return;

    addTradeOffer(listing.id, {
      offeredCardsDescription: offeredCardName,
      offeredImages: photoUrl ? [photoUrl] : ["https://images.pokemontcg.io/base1/4_hires.png"],
      estimatedValue: Number(estimatedValue),
      message,
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1500);
  };

  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Gegenangebot vorschlagen"
        onClick={onClose}
        className={cn(MODAL_OVERLAY, "overlay-fade")}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(MODAL_PANEL, "max-w-lg p-6 panel-rise")}
        >
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-trade" />

          <button
            type="button"
            aria-label="Schließen"
            onClick={onClose}
            className={cn(BTN_CLOSE, "absolute top-4 right-4")}
          >
            <X className="w-4 h-4" />
          </button>

          {submitted ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 bg-night text-seek border border-seek/50 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="mf-h2 text-xl text-bone">Tauschangebot gesendet</h3>
              <p className="text-sm text-muted">
                {listing.user.username} wurde benachrichtigt und kann dein Angebot prüfen.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-trade mf-label pr-12">
                <ArrowLeftRight className="w-4 h-4" />
                <span>03 // Gegenangebot vorschlagen</span>
              </div>

              <div className="p-3 bg-night border border-seam flex items-center gap-3">
                <img
                  src={listing.photos[0]}
                  alt={listing.name}
                  className="w-12 h-16 object-contain bg-anvil p-1"
                />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase text-subtle">TAUSCH FÜR</p>
                  <p className="text-sm font-bold text-bone truncate">{listing.name}</p>
                  <p className="font-mono text-xs text-trade tabular-nums">
                    ETV {formatEuro(listing.estimatedTradeValue)}
                  </p>
                </div>
              </div>

              <div>
                <label className="mf-label text-muted block mb-1.5">
                  Deine angebotene Karte *
                </label>
                <PokemonSearchInput
                  value={offeredCardName}
                  onChange={setOfferedCardName}
                  onSelectCard={(card) => {
                    const setName = card.set?.name || "";
                    setOfferedCardName(setName ? `${card.name} (${setName})` : card.name);
                    if (card.images?.large || card.images?.small) {
                      setPhotoUrl(card.images.large || card.images.small);
                    }
                  }}
                  placeholder="z. B. Rayquaza VMAX Alt Art …"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mf-label text-muted block mb-1.5">
                    Geschätzter ETV (€) *
                  </label>
                  <input
                    type="number"
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(Number(e.target.value))}
                    required
                    className={cn(INPUT_BASE, "px-3 py-2.5 text-sm font-mono tabular-nums min-h-[44px]")}
                  />
                </div>

                <div>
                  <label className="mf-label text-muted block mb-1.5">
                    Foto-URL (optional)
                  </label>
                  <input
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://…"
                    className={cn(INPUT_BASE, "px-3 py-2.5 text-sm min-h-[44px]")}
                  />
                </div>
              </div>

              <div>
                <label className="mf-label text-muted block mb-1.5">
                  Nachricht an {listing.user.username} (optional)
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="z. B. Karte ist Near Mint, frisch gesleevt …"
                  rows={3}
                  className={cn(INPUT_BASE, "p-3 text-sm")}
                />
              </div>

              <button
                type="submit"
                className={cn(BTN_PRIMARY, "w-full py-3 text-xs uppercase tracking-[0.06em] min-h-[46px]")}
              >
                Tauschangebot abschicken
              </button>
            </form>
          )}
        </div>
      </div>
    </Portal>
  );
}
