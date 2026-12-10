"use client";

import React, { useState, useEffect } from "react";
import { CardListing, CardCondition } from "@/types";
import { useStore } from "@/lib/store";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import { CircularFlagBadge, getLanguageMeta } from "@/components/ui/language-tag";
import { GoldCheckBadge, DiscordIcon, ForgeCta } from "@/components/brand/manaforge-brand";
import { TradeBalanceDrawer } from "./trade-balance-drawer";
import { BountyMatchModal } from "./bounty-match-modal";
import { Portal } from "@/components/ui/portal";
import { toast } from "@/components/ui/toast";
import { formatSlabTitle } from "@/lib/pokemon-names";
import {
  CONDITION_LABELS,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_DANGER,
  BTN_CLOSE,
  INPUT_BASE,
  MODAL_OVERLAY,
  MODAL_PANEL,
  formatEuroCompact,
  formatEuro,
  isVerifiedCollector,
  listingTheme,
} from "@/lib/design-system";
import {
  X,
  Tag,
  MessageSquare,
  Check,
  Copy,
  CheckCircle2,
  Send,
  Trash2,
  ArrowLeftRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface MarketListingCardProps {
  card: CardListing;
  mode: "buy" | "trade";
  onTradeClick?: (card: CardListing) => void;
  className?: string;
}

/**
 * Parst Freitext aus `lookingForWants` in kompakte Such-Chips (max. 2 sichtbar).
 */
function parseWantTags(wants?: string): string[] {
  if (!wants || !wants.trim()) return ["Angebote"];
  const parts = wants
    .split(/[,;/|•]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.slice(0, 2) : ["Angebote"];
}

/**
 * Manaforge Marktplatz-Karte (Redesign v2.1 — Seiten 24–25 & 27–28).
 * Abgerundete Anvil-Karte, dunkle Night-Bühne, runde Flaggen-Badge, Gold-Slab/ETV-Pill,
 * Creme-CTA und Sammler-Fußzeile mit goldenem Verifizierungs-Siegel.
 */
export function MarketListingCard({
  card,
  mode,
  onTradeClick,
  className,
}: MarketListingCardProps) {
  const {
    currentUser,
    users,
    createDeal,
    openAuthModal,
    deleteListing,
    updateListingStatus,
  } = useStore();

  const [detailOpen, setDetailOpen] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [tradeDrawerOpen, setTradeDrawerOpen] = useState(false);
  const [bountyOpen, setBountyOpen] = useState(false);
  const [offerMode, setOfferMode] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [offerMessage, setOfferMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [copiedDiscord, setCopiedDiscord] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!detailOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDetailOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detailOpen]);

  const seller = React.useMemo(() => {
    if (
      currentUser &&
      (card.userId === currentUser.id ||
        card.user?.id === currentUser.id ||
        (currentUser.username &&
          card.user?.username?.toLowerCase() === currentUser.username.toLowerCase()))
    ) {
      return { ...card.user, ...currentUser };
    }
    const matched = users?.find(
      (u) =>
        u.id === card.userId ||
        u.id === card.user?.id ||
        (card.user?.username &&
          u.username.toLowerCase() === card.user.username.toLowerCase())
    );
    return matched ? { ...card.user, ...matched } : card.user;
  }, [card.user, card.userId, currentUser, users]);

  const isOwnCard = Boolean(
    currentUser &&
      (card.userId === currentUser.id ||
        card.user?.id === currentUser.id ||
        (currentUser.username &&
          card.user?.username?.toLowerCase() === currentUser.username.toLowerCase()))
  );

  const slabTitle = formatSlabTitle(card.name, card.language, card.cardNumber, false);
  const conditionLabel =
    CONDITION_LABELS[card.condition as CardCondition] || card.condition || "Near Mint";
  const isSlab = card.condition === "Graded";
  const langMeta = getLanguageMeta(card.language);
  const sellerVerified = isVerifiedCollector(seller);
  const theme = listingTheme(card.type);

  const setMeta = [card.set, card.cardNumber].filter(Boolean).join(" · ");
  const wantTags = parseWantTags(card.lookingForWants);

  const handlePrimaryAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (mode === "trade") {
      if (onTradeClick) {
        onTradeClick(card);
      } else {
        setTradeDrawerOpen(true);
      }
      return;
    }
    setOfferMode(false);
    setDetailOpen(true);
  };

  const handleBuyDirect = async () => {
    if (!currentUser) {
      openAuthModal("login");
      return;
    }
    if (isOwnCard) {
      toast.info("Das ist dein eigenes Inserat.");
      return;
    }
    setIsSending(true);
    try {
      await createDeal(card, currentUser);
      toast.success(
        "Kaufanfrage gesendet",
        `Dein Deal mit ${seller.username} wurde im Profil angelegt.`
      );
      setDetailOpen(false);
    } finally {
      setIsSending(false);
    }
  };

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal("login");
      return;
    }
    const parsed = Number(offerAmount.replace(",", "."));
    if (!parsed || parsed <= 0) {
      toast.error("Bitte gib einen gültigen Preisvorschlag ein.");
      return;
    }
    setIsSending(true);
    try {
      await createDeal(
        {
          ...card,
          price: parsed,
          description: `Preisvorschlag (${formatEuro(parsed)})${
            offerMessage.trim() ? `: „${offerMessage.trim()}“` : ""
          }`,
        },
        currentUser
      );
      toast.success(
        `Preisvorschlag über ${formatEuroCompact(parsed)} gesendet`,
        `${seller.username} kann das Angebot jetzt bestätigen.`
      );
      setOfferMode(false);
      setDetailOpen(false);
    } finally {
      setIsSending(false);
    }
  };

  const copyDiscord = async () => {
    if (!seller.discordUsername) return;
    try {
      await navigator.clipboard.writeText(seller.discordUsername);
      setCopiedDiscord(true);
      setTimeout(() => setCopiedDiscord(false), 2000);
    } catch {
      toast.error("Kopieren fehlgeschlagen");
    }
  };

  const photos = card.photos?.length ? card.photos : [];
  const activePhoto = photos[activePhotoIdx] || photos[0] || "";

  return (
    <>
      <article
        className={cn(
          "mf-lift group relative rounded-[32px] bg-anvil border border-seam/70 hover:border-seam-strong p-4 flex flex-col",
          className
        )}
      >
        {/* Card Stage — 4:5 mit farbigem radialem Verlauf & 24 px Radius */}
        <button
          type="button"
          onClick={() => {
            setActivePhotoIdx(0);
            setOfferMode(false);
            setDetailOpen(true);
          }}
          aria-label={`Details für ${slabTitle.cleanName} öffnen`}
          style={{
            background: isSlab
              ? "radial-gradient(circle at 50% 44%, rgba(244,198,103,0.22) 0%, rgba(122,42,85,0.22) 48%, #1D1426 88%)"
              : mode === "trade"
              ? "radial-gradient(circle at 50% 44%, rgba(122,211,184,0.24) 0%, rgba(56,112,126,0.20) 48%, #1D1426 88%)"
              : "radial-gradient(circle at 50% 44%, rgba(142,160,255,0.26) 0%, rgba(75,58,154,0.24) 48%, #1D1426 88%)",
          }}
          className="relative w-full rounded-[24px] aspect-[4/5] flex items-center justify-center p-4 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-gold"
        >
          {/* Top-Left Circular Flag */}
          <CircularFlagBadge
            lang={card.language}
            size="md"
            className="absolute top-3 left-3 z-10"
          />
          <span className="sr-only">Sprache: {langMeta.label}</span>

          {/* Top-Right Gold Pill (Slab on /buy, ETV on /trade) */}
          {mode === "buy" && isSlab && (
            <span className="absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full bg-gold text-night text-[11px] font-extrabold leading-tight shadow-xs">
              Slab
            </span>
          )}
          {mode === "trade" && (
            <span className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-gold text-night text-[11px] font-extrabold leading-none tabular-nums shadow-xs">
              ETV {formatEuroCompact(card.estimatedTradeValue || card.price)}
            </span>
          )}

          {photos[0] ? (
            <img
              src={photos[0]}
              alt={slabTitle.cleanName}
              loading="lazy"
              className="max-h-full max-w-full w-auto h-full object-contain rounded-[10px] drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)] transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1.5 text-subtle">
              <theme.icon className="w-8 h-8 opacity-45" />
              <span className="text-[11px] font-mono uppercase">Kein Foto</span>
            </div>
          )}
        </button>

        {/* Card Body */}
        <div className="mt-3.5 flex-1 flex flex-col">
          <button
            type="button"
            onClick={() => {
              setActivePhotoIdx(0);
              setOfferMode(false);
              setDetailOpen(true);
            }}
            className="text-left cursor-pointer group/title"
          >
            <h3 className="font-display font-extrabold text-[17px] text-bone leading-snug truncate group-hover/title:text-white">
              {slabTitle.cleanName}
            </h3>
          </button>

          {mode === "buy" ? (
            <>
              <p className="text-[12.5px] text-muted mt-0.5 truncate">
                {setMeta || langMeta.label}
              </p>

              {/* Condition Pill */}
              <div className="mt-2.5">
                <span
                  className={cn(
                    "inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold leading-none",
                    isSlab
                      ? "bg-gold text-night font-extrabold"
                      : "bg-[#352745] text-bone/90"
                  )}
                >
                  {isSlab ? "PSA / Graded" : conditionLabel}
                </span>
              </div>

              {/* Price + Kaufen Pill Row */}
              <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                <span className="font-display font-extrabold text-[20px] sm:text-[21px] text-bone tracking-[-0.02em] tabular-nums">
                  {formatEuroCompact(card.price)}
                </span>

                {card.status === "sold" ? (
                  <span className="px-3.5 py-2 rounded-full bg-night border border-seam text-xs font-semibold text-subtle">
                    Verkauft
                  </span>
                ) : isOwnCard ? (
                  <button
                    type="button"
                    onClick={() => setDetailOpen(true)}
                    className={cn(
                      BTN_SECONDARY,
                      "px-4 min-h-[42px] text-xs font-bold"
                    )}
                  >
                    Verwalten
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className={cn(
                      BTN_PRIMARY,
                      "px-5 min-h-[42px] text-[13px] font-extrabold shrink-0"
                    )}
                  >
                    Kaufen
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="text-[12.5px] text-muted mt-0.5 truncate">
                {[setMeta, conditionLabel].filter(Boolean).join(" · ")}
              </p>

              {/* Sucht Chips Row (Page 27) */}
              <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                <span className="text-[11.5px] text-subtle font-medium">Sucht</span>
                {wantTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-full bg-[#352745] text-bone/90 text-[11px] font-semibold leading-none max-w-[140px] truncate"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Full-Width Cream CTA */}
              <div className="mt-auto pt-3.5">
                {isOwnCard ? (
                  <button
                    type="button"
                    onClick={() => setDetailOpen(true)}
                    className={cn(
                      BTN_SECONDARY,
                      "w-full min-h-[44px] text-[13px] font-bold"
                    )}
                  >
                    Eigenes Tausch-Inserat
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className={cn(
                      BTN_PRIMARY,
                      "w-full min-h-[44px] text-[13.5px] font-extrabold"
                    )}
                  >
                    Tausch vorschlagen
                  </button>
                )}
              </div>
            </>
          )}

          {/* Seller Footer */}
          <div className="mt-3.5 pt-3 border-t border-seam/60 flex items-center gap-2 min-w-0">
            <HoloAvatarFrame
              avatarUrl={seller.avatarUrl}
              username={seller.username}
              role={seller.role}
              frame={seller.avatarFrame}
              verified={seller.verified}
              size="sm"
            />
            <span className="text-[12.5px] font-semibold text-bone/90 truncate">
              {seller.username}
            </span>
            {sellerVerified && (
              <GoldCheckBadge size={15} title="Verifizierter Sammler" />
            )}
          </div>
        </div>
      </article>

      {/* Trade Balance Drawer (Fallback if parent didn't pass onTradeClick) */}
      <TradeBalanceDrawer
        listing={card}
        isOpen={tradeDrawerOpen}
        onClose={() => setTradeDrawerOpen(false)}
      />

      <BountyMatchModal
        listing={card}
        isOpen={bountyOpen}
        onClose={() => setBountyOpen(false)}
      />

      {/* Detail & Kauf-/Verwaltungs-Modal */}
      {detailOpen && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`market-detail-title-${card.id}`}
            onClick={() => setDetailOpen(false)}
            className={cn(MODAL_OVERLAY, "overlay-fade")}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={cn(MODAL_PANEL, "max-w-3xl p-5 sm:p-8 panel-rise")}
            >
              <button
                type="button"
                aria-label="Details schließen"
                onClick={() => setDetailOpen(false)}
                className={cn(BTN_CLOSE, "absolute top-4 right-4 z-20")}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                {/* Left: Photo Stage + Front/Back Switcher */}
                <div className="space-y-3">
                  <div className="relative rounded-[22px] bg-night border border-seam aspect-[3/4] flex items-center justify-center p-4 overflow-hidden">
                    <CircularFlagBadge
                      lang={card.language}
                      size="md"
                      className="absolute top-3.5 left-3.5 z-10"
                    />
                    {activePhoto ? (
                      <img
                        src={activePhoto}
                        alt={slabTitle.cleanName}
                        className="w-full h-full object-contain rounded-xl"
                      />
                    ) : (
                      <span className="text-xs text-subtle">Kein Foto vorhanden</span>
                    )}
                  </div>

                  {photos.length > 1 && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {photos.map((src, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActivePhotoIdx(idx)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-xs font-semibold min-h-[38px] cursor-pointer transition-colors border",
                            activePhotoIdx === idx
                              ? "bg-bone text-night border-bone"
                              : "bg-night text-muted border-seam hover:text-bone"
                          )}
                        >
                          {idx === 0 ? "Vorderseite" : idx === 1 ? "Rückseite" : `Foto ${idx + 1}`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Structured Details & Actions */}
                <div className="flex flex-col justify-between space-y-5 pr-0 md:pr-4">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 pr-10">
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-xs font-extrabold",
                          isSlab ? "bg-gold text-night" : "bg-[#352745] text-bone"
                        )}
                      >
                        {isSlab ? "Graded Slab" : conditionLabel}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-night border border-seam text-xs font-semibold text-muted">
                        {langMeta.label}
                      </span>
                    </div>

                    <div>
                      <h2
                        id={`market-detail-title-${card.id}`}
                        className="mf-h2 text-2xl sm:text-3xl text-bone"
                      >
                        {slabTitle.cleanName}
                      </h2>
                      {setMeta && (
                        <p className="text-sm text-muted mt-1">{setMeta}</p>
                      )}
                    </div>

                    {/* Price & Seller Card */}
                    <div className="rounded-[20px] bg-night border border-seam p-4 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-semibold text-subtle block">
                          {mode === "trade" ? "Tauschwert (ETV)" : "Sofortkaufpreis"}
                        </span>
                        <span className="font-display font-extrabold text-2xl text-bone tabular-nums">
                          {mode === "trade"
                            ? formatEuroCompact(card.estimatedTradeValue || card.price)
                            : formatEuroCompact(card.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="text-right min-w-0">
                          <div className="flex items-center justify-end gap-1">
                            <span className="text-sm font-bold text-bone truncate max-w-[130px]">
                              {seller.username}
                            </span>
                            {sellerVerified && <GoldCheckBadge size={15} />}
                          </div>
                          <span className="text-[11px] text-subtle">
                            {seller.dealsCount || 0}{" "}
                            {seller.dealsCount === 1 ? "Abschluss" : "Abschlüsse"}
                          </span>
                        </div>
                        <HoloAvatarFrame
                          avatarUrl={seller.avatarUrl}
                          username={seller.username}
                          role={seller.role}
                          frame={seller.avatarFrame}
                          verified={seller.verified}
                          size="md"
                        />
                      </div>
                    </div>

                    {card.description && (
                      <div className="rounded-[18px] bg-night/70 border border-seam/70 p-3.5 text-sm text-muted leading-relaxed whitespace-pre-line">
                        {card.description}
                      </div>
                    )}

                    {mode === "trade" && card.lookingForWants && (
                      <div className="rounded-[18px] bg-night/70 border border-trade/35 p-3.5">
                        <span className="text-[11px] font-bold text-trade block mb-1">
                          Sucht im Tausch
                        </span>
                        <p className="text-sm text-bone">{card.lookingForWants}</p>
                      </div>
                    )}

                    {card.showDiscordName !== false && seller.discordUsername && (
                      <button
                        type="button"
                        onClick={copyDiscord}
                        className={cn(
                          BTN_SECONDARY,
                          "w-full px-4 min-h-[44px] bg-night text-xs inline-flex items-center justify-between gap-2"
                        )}
                      >
                        <span className="inline-flex items-center gap-2 text-bone/90 truncate">
                          <DiscordIcon className="w-4 h-4 shrink-0" />
                          <span className="truncate">Discord: @{seller.discordUsername}</span>
                        </span>
                        {copiedDiscord ? (
                          <Check className="w-4 h-4 text-gold shrink-0" />
                        ) : (
                          <Copy className="w-4 h-4 text-subtle shrink-0" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Bottom Action Zone */}
                  <div className="pt-4 border-t border-seam space-y-2.5">
                    {isOwnCard ? (
                      <div className="space-y-2.5">
                        {card.status === "sold" || card.status === "draft" ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await updateListingStatus(card.id, "active");
                              toast.success("Inserat ist jetzt online");
                              setDetailOpen(false);
                            }}
                            className={cn(
                              BTN_PRIMARY,
                              "w-full min-h-[46px] text-sm inline-flex items-center justify-center gap-2"
                            )}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Veröffentlichen</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={async () => {
                              await updateListingStatus(card.id, "sold");
                              toast.success("Als verkauft markiert");
                              setDetailOpen(false);
                            }}
                            className={cn(
                              BTN_SECONDARY,
                              "w-full min-h-[46px] text-sm inline-flex items-center justify-center gap-2"
                            )}
                          >
                            <Tag className="w-4 h-4" />
                            <span>Als verkauft markieren</span>
                          </button>
                        )}

                        {!confirmDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(true)}
                            className={cn(
                              BTN_DANGER,
                              "w-full min-h-[44px] text-xs inline-flex items-center justify-center gap-2"
                            )}
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Inserat entfernen</span>
                          </button>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(false)}
                              className={cn(BTN_SECONDARY, "flex-1 min-h-[44px] text-xs")}
                            >
                              Abbrechen
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteListing(card.id);
                                toast.info("Inserat entfernt");
                                setDetailOpen(false);
                              }}
                              className={cn(BTN_DANGER, "flex-1 min-h-[44px] text-xs")}
                            >
                              Endgültig löschen
                            </button>
                          </div>
                        )}
                      </div>
                    ) : mode === "trade" ? (
                      <ForgeCta
                        compact
                        onClick={() => {
                          setDetailOpen(false);
                          if (onTradeClick) onTradeClick(card);
                          else setTradeDrawerOpen(true);
                        }}
                        className="w-full min-h-[48px]"
                      >
                        Tausch über ETV-Waage vorschlagen
                      </ForgeCta>
                    ) : offerMode ? (
                      <form onSubmit={handleSendOffer} className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            min={1}
                            step="0.5"
                            required
                            value={offerAmount}
                            onChange={(e) => setOfferAmount(e.target.value)}
                            placeholder="Vorschlag in €"
                            className={cn(INPUT_BASE, "px-3.5 py-2.5 text-sm min-h-[44px]")}
                          />
                          <input
                            type="text"
                            value={offerMessage}
                            onChange={(e) => setOfferMessage(e.target.value)}
                            placeholder="Kurze Nachricht (optional)"
                            className={cn(INPUT_BASE, "px-3.5 py-2.5 text-sm min-h-[44px]")}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setOfferMode(false)}
                            className={cn(BTN_SECONDARY, "px-4 min-h-[44px] text-xs")}
                          >
                            Zurück
                          </button>
                          <button
                            type="submit"
                            disabled={isSending}
                            className={cn(
                              BTN_PRIMARY,
                              "flex-1 min-h-[44px] text-sm inline-flex items-center justify-center gap-2"
                            )}
                          >
                            <Send className="w-4 h-4" />
                            <span>Vorschlag senden</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="space-y-2.5">
                        <ForgeCta
                          compact
                          onClick={handleBuyDirect}
                          disabled={isSending}
                          className="w-full min-h-[48px]"
                        >
                          {isSending
                            ? "Anfrage wird gesendet …"
                            : `Jetzt kaufen (${formatEuroCompact(card.price)})`}
                        </ForgeCta>
                        {card.allowOffers && (
                          <button
                            type="button"
                            onClick={() => {
                              setOfferAmount(
                                card.price ? String(Math.round(card.price * 0.9)) : ""
                              );
                              setOfferMode(true);
                            }}
                            className={cn(
                              BTN_SECONDARY,
                              "w-full min-h-[44px] text-xs inline-flex items-center justify-center gap-2"
                            )}
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                            <span>Preisvorschlag senden</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
