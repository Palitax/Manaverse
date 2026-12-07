"use client";

import React, { useState } from "react";
import { CardListing } from "@/types";
import { useStore } from "@/lib/store";
import { HoloAvatarFrame } from "../frames/holo-avatar-frame";
import { X, CheckCircle2, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MODE_THEME,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_CLOSE,
  INPUT_BASE,
  MODAL_OVERLAY,
  MODAL_PANEL,
  formatBudget,
} from "@/lib/design-system";
import { Portal } from "@/components/ui/portal";
import { toast } from "@/components/ui/toast";
import { VerifiedSeal } from "@/components/ui/verified-seal";
import { getVerificationTier } from "@/components/profile/verification-shield";

const seekTheme = MODE_THEME.want;
const SeekIcon = seekTheme.icon;

interface BountyMatchModalProps {
  listing: CardListing | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BountyMatchModal({
  listing,
  isOpen,
  onClose,
}: BountyMatchModalProps) {
  const { currentUser, createDeal, openAuthModal } = useStore();

  const [myCondition, setMyCondition] = useState<string>("NM");
  const [askingPrice, setAskingPrice] = useState<number | "">("");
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

  if (!isOpen || !listing) return null;

  const handleMatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal("register");
      return;
    }

    if (listing.userId === currentUser.id) {
      toast.info("Das ist dein eigenes Gesuch.");
      return;
    }

    await createDeal(
      {
        ...listing,
        userId: currentUser.id,
        user: currentUser,
        price: Number(askingPrice) || listing.price || 0,
        description: `Gesuch-Match von ${currentUser.username}: Zustand ${myCondition}${
          message ? ` – „${message}“` : ""
        }`,
      },
      listing.user as any
    );

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2200);
  };

  const seekerTier = getVerificationTier(listing.user.dealsCount || 0);

  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Gesuch erfüllen"
        onClick={onClose}
        className={cn(MODAL_OVERLAY, "overlay-fade")}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(MODAL_PANEL, "max-w-2xl p-5 sm:p-7 panel-rise")}
        >
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-seek" />

          {/* Header */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-seam">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-night border border-seek/50 text-seek flex items-center justify-center shrink-0">
                <SeekIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="mf-label text-seek block">04 // GESUCH ERFÜLLEN</span>
                <h2 className="mf-h2 text-lg sm:text-xl text-bone">Ich habe diese Karte</h2>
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
              <h3 className="mf-h2 text-2xl text-bone">Angebot übermittelt</h3>
              <p className="text-sm text-muted max-w-md mx-auto leading-relaxed">
                Dein Angebot wurde an <b className="text-bone">{listing.user.username}</b> gesendet
                und erscheint unter „Transaktionen &amp; Deals“.
              </p>
            </div>
          ) : (
            <form onSubmit={handleMatchSubmit} className="space-y-5 pt-5 text-xs">
              {/* Target Card */}
              <div className="p-4 bg-night border border-seek/45 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-[88px] bg-anvil border border-seam overflow-hidden shrink-0 flex items-center justify-center">
                    {listing.photos[0] ? (
                      <img src={listing.photos[0]} alt={listing.name} className="w-full h-full object-contain" />
                    ) : (
                      <SeekIcon className="w-6 h-6 text-subtle" />
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-seek block">
                      GESUCHTE KARTE
                    </span>
                    <h4 className="font-bold text-bone text-base leading-tight truncate">{listing.name}</h4>
                    <p className="font-mono text-[11px] text-subtle">
                      {listing.set && `${listing.set} · `}
                      {listing.cardNumber && `#${listing.cardNumber} · `}
                      Zustand: <b className="text-muted">{listing.condition}</b>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono text-[10px] text-subtle uppercase block">BUDGET</span>
                  <span className="font-mono text-lg sm:text-xl font-medium text-seek tabular-nums">
                    {formatBudget(listing.priceRange, listing.price)}
                  </span>
                </div>
              </div>

              {/* Seeker Info */}
              <div className="flex items-center justify-between gap-3 p-3 bg-night border border-seam">
                <div className="flex items-center gap-2.5 min-w-0">
                  <HoloAvatarFrame
                    avatarUrl={listing.user.avatarUrl}
                    username={listing.user.username}
                    role={listing.user.role}
                    verified={listing.user.verified}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-bone flex items-center gap-1.5 truncate">
                      {listing.user.username}
                      {seekerTier.level > 0 && <VerifiedSeal level={seekerTier.level} size={14} />}
                    </p>
                    <p className="font-mono text-[10px] text-subtle tabular-nums">
                      {listing.user.dealsCount} DEALS
                    </p>
                  </div>
                </div>
                {listing.user.discordUsername && listing.showDiscordName !== false && (
                  <span className="text-[11px] text-muted font-mono truncate">
                    @{listing.user.discordUsername}
                  </span>
                )}
              </div>

              {/* Offer Fields */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bounty-price" className="mf-label text-muted block mb-1.5">
                      Dein Wunschpreis (€) *
                    </label>
                    <input
                      id="bounty-price"
                      type="number"
                      inputMode="decimal"
                      required
                      min="1"
                      value={askingPrice}
                      onChange={(e) => setAskingPrice(e.target.value === "" ? "" : Number(e.target.value))}
                      placeholder="85"
                      className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px] font-mono tabular-nums")}
                    />
                  </div>

                  <div>
                    <label htmlFor="bounty-cond" className="mf-label text-muted block mb-1.5">
                      Zustand deiner Karte *
                    </label>
                    <select
                      id="bounty-cond"
                      value={myCondition}
                      onChange={(e) => setMyCondition(e.target.value)}
                      className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px] font-semibold cursor-pointer")}
                    >
                      <option value="Graded">Graded</option>
                      <option value="NM">Near Mint</option>
                      <option value="EX">Excellent</option>
                      <option value="GD">Good</option>
                      <option value="LP">Light Played</option>
                      <option value="PL">Played</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="bounty-photo" className="mf-label text-muted block mb-1.5">
                    Foto-URL deiner Karte (optional)
                  </label>
                  <input
                    id="bounty-photo"
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://…"
                    className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px]")}
                  />
                </div>

                <div>
                  <label htmlFor="bounty-msg" className="mf-label text-muted block mb-1.5">
                    Nachricht an {listing.user.username}
                  </label>
                  <textarea
                    id="bounty-msg"
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="z. B. Karte liegt im Sleeve & Toploader, Versand per Einschreiben möglich."
                    className={cn(INPUT_BASE, "px-3 py-2 resize-none")}
                  />
                </div>
              </div>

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
                  <span>Angebot senden</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Portal>
  );
}
