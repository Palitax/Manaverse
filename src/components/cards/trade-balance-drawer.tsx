"use client";

import React, { useState } from "react";
import { CardListing } from "@/types";
import { useStore } from "@/lib/store";
import { HoloAvatarFrame } from "../frames/holo-avatar-frame";
import {
  X,
  ArrowLeftRight,
  Scale,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MODE_THEME,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_CLOSE,
  INPUT_BASE,
  MODAL_OVERLAY,
  MODAL_PANEL,
  formatEuro,
} from "@/lib/design-system";
import { Portal } from "@/components/ui/portal";
import { toast } from "@/components/ui/toast";

const tradeTheme = MODE_THEME.trade;

interface TradeBalanceDrawerProps {
  listing: CardListing | null;
  isOpen: boolean;
  onClose: () => void;
}

export function TradeBalanceDrawer({
  listing,
  isOpen,
  onClose,
}: TradeBalanceDrawerProps) {
  const { currentUser, listings, addTradeOffer, openAuthModal } = useStore();

  const [selectedMyCardId, setSelectedMyCardId] = useState<string>("");
  const [offeredDescription, setOfferedDescription] = useState("");
  const [offeredValue, setOfferedValue] = useState<number | "">("");
  const [offeredImage, setOfferedImage] = useState("");
  const [tradeMessage, setTradeMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !listing) return null;

  const myCards = currentUser
    ? listings.filter((l) => l.userId === currentUser.id && l.id !== listing.id)
    : [];

  const targetETV = listing.estimatedTradeValue || listing.price || 0;
  const currentOfferValue =
    typeof offeredValue === "number" && offeredValue > 0
      ? offeredValue
      : selectedMyCardId
      ? myCards.find((c) => c.id === selectedMyCardId)?.estimatedTradeValue ||
        myCards.find((c) => c.id === selectedMyCardId)?.price ||
        0
      : 0;

  const diff = currentOfferValue - targetETV;
  const percentDiff = targetETV > 0 ? (diff / targetETV) * 100 : 0;

  let balanceStatus: { text: string; color: string; border: string; icon: typeof Scale } = {
    text: "Noch kein Gegenangebot gewählt",
    color: "text-muted",
    border: "border-seam",
    icon: Scale,
  };

  if (currentOfferValue > 0) {
    if (Math.abs(percentDiff) <= 10) {
      balanceStatus = {
        text: `Ausgeglichener Tausch (±${Math.abs(Math.round(percentDiff))} %)`,
        color: "text-seek",
        border: "border-seek/50",
        icon: CheckCircle2,
      };
    } else if (diff < 0) {
      balanceStatus = {
        text: `Differenz ${formatEuro(Math.abs(diff))} — Zuzahlung nötig`,
        color: "text-sell",
        border: "border-sell/50",
        icon: AlertTriangle,
      };
    } else {
      balanceStatus = {
        text: `Dein Angebot liegt +${formatEuro(diff)} über dem Tauschwert`,
        color: "text-trade",
        border: "border-trade/50",
        icon: TrendingUp,
      };
    }
  }

  const handleSelectMyCard = (cardId: string) => {
    setSelectedMyCardId(cardId);
    const selectedCard = myCards.find((c) => c.id === cardId);
    if (selectedCard) {
      setOfferedDescription(`${selectedCard.name} (${selectedCard.condition} · ${selectedCard.language})`);
      setOfferedValue(selectedCard.estimatedTradeValue || selectedCard.price || 0);
      setOfferedImage(selectedCard.photos[0] || "");
    }
  };

  const handleSendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal("register");
      return;
    }

    if (!offeredDescription.trim()) {
      toast.error("Bitte gib an, welche Karte(n) du zum Tausch anbietest.");
      return;
    }

    if (listing.userId === currentUser.id) {
      toast.info("Das ist dein eigenes Tausch-Inserat.");
      return;
    }

    addTradeOffer(listing.id, {
      offeredCardsDescription: offeredDescription,
      offeredImages: offeredImage ? [offeredImage] : [],
      estimatedValue: Number(offeredValue) || 0,
      message: tradeMessage,
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  const BalanceIcon = balanceStatus.icon;

  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="1:1 Tausch-Waage"
        onClick={onClose}
        className={cn(MODAL_OVERLAY, "overlay-fade")}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(MODAL_PANEL, "max-w-3xl p-5 sm:p-7 panel-rise")}
        >
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-trade" />

          {/* Header */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-seam">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-night border border-trade/50 text-trade flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <span className="mf-label text-trade block">03 // 1:1 TAUSCH · ETV-ABGLEICH</span>
                <h2 className="mf-h2 text-lg sm:text-xl text-bone">Tausch vorschlagen</h2>
              </div>
            </div>
            <button type="button" aria-label="Schließen" onClick={onClose} className={BTN_CLOSE}>
              <X className="w-4 h-4" />
            </button>
          </div>

          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-14 h-14 bg-night text-seek border border-seek/50 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="mf-h2 text-2xl text-bone">Tauschangebot übermittelt</h3>
              <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
                Dein Angebot wurde an <b className="text-bone">{listing.user.username}</b> gesendet
                und erscheint dort unter „Gegenangebote“.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSendOffer} className="space-y-5 pt-5 text-xs">
              {/* 1. Side-by-Side ETV Comparison (Brand Kit 07) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-seam border border-seam">
                {/* Target Card */}
                <div className="p-4 bg-night space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-trade">
                      DU BEKOMMST
                    </span>
                    <div className="flex items-center gap-2 min-w-0">
                      <HoloAvatarFrame
                        avatarUrl={listing.user.avatarUrl}
                        username={listing.user.username}
                        role={listing.user.role}
                        verified={listing.user.verified}
                        size="sm"
                      />
                      <span className="font-semibold text-bone truncate max-w-[110px]">
                        {listing.user.username}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-3 items-center">
                    <div className="w-18 h-24 bg-anvil border border-seam overflow-hidden shrink-0 flex items-center justify-center">
                      {listing.photos[0] ? (
                        <img src={listing.photos[0]} alt={listing.name} className="w-full h-full object-contain" />
                      ) : (
                        <ArrowLeftRight className="w-5 h-5 text-subtle" />
                      )}
                    </div>
                    <div className="space-y-1 min-w-0">
                      <h4 className="font-bold text-bone text-sm line-clamp-2">{listing.name}</h4>
                      <p className="font-mono text-[11px] text-subtle">
                        {listing.condition} · {listing.language}
                      </p>
                      <div className="pt-1">
                        <span className="font-mono text-[10px] text-subtle uppercase block">ETV</span>
                        <span className="font-mono text-base font-medium text-trade tabular-nums">
                          {targetETV > 0 ? formatEuro(targetETV) : "VB"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {listing.lookingForWants && (
                    <div className="p-2.5 bg-anvil border border-seam text-[11px] text-muted">
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-subtle block mb-0.5">
                        SUCHT IM TAUSCH
                      </span>
                      <span className="text-bone">{listing.lookingForWants}</span>
                    </div>
                  )}
                </div>

                {/* Your Offer */}
                <div className="p-4 bg-night space-y-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-subtle block">
                    DU GIBST
                  </span>

                  <div className="flex gap-3 items-center">
                    <div className="w-18 h-24 bg-anvil border border-seam overflow-hidden shrink-0 flex items-center justify-center">
                      {offeredImage ? (
                        <img src={offeredImage} alt="Dein Angebot" className="w-full h-full object-contain" />
                      ) : (
                        <Upload className="w-5 h-5 text-subtle" />
                      )}
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <p className="font-bold text-bone text-sm truncate">
                        {offeredDescription || "Wähle deine Karte …"}
                      </p>
                      <div className="pt-1">
                        <span className="font-mono text-[10px] text-subtle uppercase block">DEIN ETV</span>
                        <span className="font-mono text-base font-medium text-bone tabular-nums">
                          {currentOfferValue > 0 ? formatEuro(currentOfferValue) : "—"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {myCards.length > 0 && (
                    <div>
                      <label htmlFor="trade-my-card" className="font-mono text-[10px] uppercase text-subtle block mb-1">
                        Aus deinen Inseraten wählen
                      </label>
                      <select
                        id="trade-my-card"
                        value={selectedMyCardId}
                        onChange={(e) => handleSelectMyCard(e.target.value)}
                        className={cn(INPUT_BASE, "px-3 py-2 text-xs min-h-[44px] cursor-pointer")}
                      >
                        <option value="">Eigene Karte auswählen</option>
                        {myCards.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.condition} · {formatEuro(c.estimatedTradeValue || c.price || 0)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Balance Readout */}
              <div className={cn("p-3.5 bg-night border flex items-center justify-between gap-3", balanceStatus.border)}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <BalanceIcon className={cn("w-4 h-4 shrink-0", balanceStatus.color)} />
                  <span className={cn("font-semibold text-xs sm:text-sm", balanceStatus.color)}>
                    {balanceStatus.text}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-[10px] uppercase text-subtle block">DIFFERENZ</span>
                  <span className={cn("font-mono font-medium text-xs sm:text-sm tabular-nums", diff >= 0 ? "text-seek" : "text-sell")}>
                    {diff > 0 ? `+${formatEuro(diff)}` : formatEuro(diff)}
                  </span>
                </div>
              </div>

              {/* 3. Input Fields */}
              <div className="space-y-3">
                <div>
                  <label htmlFor="trade-offer-desc" className="mf-label text-muted block mb-1.5">
                    Beschreibung deines Tauschangebots *
                  </label>
                  <input
                    id="trade-offer-desc"
                    type="text"
                    required
                    value={offeredDescription}
                    onChange={(e) => setOfferedDescription(e.target.value)}
                    placeholder="z. B. Glurak VMAX Secret Rare (NM, DE) + 20 € Ausgleich"
                    className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px]")}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="trade-offer-etv" className="mf-label text-muted block mb-1.5">
                      Geschätzter ETV (€) *
                    </label>
                    <input
                      id="trade-offer-etv"
                      type="number"
                      inputMode="decimal"
                      required
                      min="1"
                      value={offeredValue}
                      onChange={(e) => setOfferedValue(e.target.value === "" ? "" : Number(e.target.value))}
                      placeholder="120"
                      className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px] font-mono tabular-nums")}
                    />
                  </div>

                  <div>
                    <label htmlFor="trade-offer-photo" className="mf-label text-muted block mb-1.5">
                      Foto-URL (optional)
                    </label>
                    <input
                      id="trade-offer-photo"
                      type="url"
                      value={offeredImage}
                      onChange={(e) => setOfferedImage(e.target.value)}
                      placeholder="https://…"
                      className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px]")}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="trade-offer-msg" className="mf-label text-muted block mb-1.5">
                    Nachricht an {listing.user.username} (optional)
                  </label>
                  <textarea
                    id="trade-offer-msg"
                    rows={2}
                    value={tradeMessage}
                    onChange={(e) => setTradeMessage(e.target.value)}
                    placeholder="Ein paar Worte zu deinem Angebot …"
                    className={cn(INPUT_BASE, "px-3 py-2 resize-none")}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className={cn(BTN_SECONDARY, "px-5 py-3 text-xs min-h-[46px]")}
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className={cn(
                    BTN_PRIMARY,
                    "flex-1 py-3 px-5 text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[46px]"
                  )}
                >
                  <Send className="w-4 h-4" />
                  <span>Tauschangebot senden</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Portal>
  );
}
