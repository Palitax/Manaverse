"use client";

import React, { useState, useRef, useEffect } from "react";
import { CardListing, CardCondition } from "@/types";
import { HoloAvatarFrame } from "../frames/holo-avatar-frame";
import {
  Tag,
  ArrowLeftRight,
  Scale,
  Eye,
  Play,
  CheckCircle2,
  Send,
  Trash2,
  X,
  MessageSquare,
  Check,
  Copy,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TradeBalanceDrawer } from "./trade-balance-drawer";
import { BountyMatchModal } from "./bounty-match-modal";
import { VerificationShield } from "../profile/verification-shield";
import { formatSlabTitle } from "@/lib/pokemon-names";
import { SlabTopSigil } from "./slab-top-sigil";
import { useStore } from "@/lib/store";
import {
  listingTheme,
  formatEuro,
  formatBudget,
  CONDITION_LABELS,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_DANGER,
  BTN_CLOSE,
  INPUT_BASE,
  MODAL_OVERLAY,
  MODAL_PANEL,
} from "@/lib/design-system";
import { LanguageTag, getLanguageCode } from "@/components/ui/language-tag";
import { Portal } from "@/components/ui/portal";
import { toast } from "@/components/ui/toast";
import { DiscordIcon } from "@/components/brand/manaforge-brand";

interface CollectorSlabCardProps {
  card: CardListing;
  onTradeClick?: (card: CardListing) => void;
  className?: string;
}

export function CollectorSlabCard({
  card,
  onTradeClick,
  className,
}: CollectorSlabCardProps) {
  const { currentUser, users, createDeal, openAuthModal, deleteListing, updateListingStatus } = useStore();
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [tradeDrawerOpen, setTradeDrawerOpen] = useState(false);
  const [bountyModalOpen, setBountyModalOpen] = useState(false);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [isSendingContact, setIsSendingContact] = useState(false);
  const [offerAmount, setOfferAmount] = useState<string>("");
  const [offerMessage, setOfferMessage] = useState<string>("");
  const [isSendingOffer, setIsSendingOffer] = useState(false);
  const [copiedDiscord, setCopiedDiscord] = useState(false);

  // Collapsible bottom drawer state (default collapsed)
  const [isBottomCollapsed, setIsBottomCollapsed] = useState(true);

  // Multilingual original title toggle
  const [showOriginalTitle, setShowOriginalTitle] = useState(false);

  // Hold-to-Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteHoldProgress, setDeleteHoldProgress] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletedSuccess, setIsDeletedSuccess] = useState(false);
  const holdIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const holdStartRef = useRef<number | null>(null);

  const startDeleteHold = () => {
    if (isDeletedSuccess || holdIntervalRef.current) return;
    holdStartRef.current = Date.now();
    holdIntervalRef.current = setInterval(() => {
      if (!holdStartRef.current) return;
      const elapsed = Date.now() - holdStartRef.current;
      const progress = Math.min(100, (elapsed / 1600) * 100);
      setDeleteHoldProgress(progress);
      if (progress >= 100) {
        if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
        holdIntervalRef.current = null;
        holdStartRef.current = null;
        setIsDeletedSuccess(true);
        setTimeout(() => {
          setIsDeleting(true);
          setTimeout(() => {
            deleteListing(card.id);
            setDeleteModalOpen(false);
            setIsDeleting(false);
            setIsDeletedSuccess(false);
            setDeleteHoldProgress(0);
          }, 260);
        }, 600);
      }
    }, 25);
  };

  const cancelDeleteHold = () => {
    if (isDeletedSuccess) return;
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    holdStartRef.current = null;
    setDeleteHoldProgress(0);
  };

  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (contactModalOpen) setContactModalOpen(false);
        if (offerModalOpen) setOfferModalOpen(false);
        if (deleteModalOpen) {
          cancelDeleteHold();
          setDeleteModalOpen(false);
        }
        if (detailModalOpen) setDetailModalOpen(false);
        if (tradeDrawerOpen) setTradeDrawerOpen(false);
        if (bountyModalOpen) setBountyModalOpen(false);
      }
    };
    if (
      detailModalOpen ||
      offerModalOpen ||
      contactModalOpen ||
      deleteModalOpen ||
      tradeDrawerOpen ||
      bountyModalOpen
    ) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [
    detailModalOpen,
    offerModalOpen,
    contactModalOpen,
    deleteModalOpen,
    tradeDrawerOpen,
    bountyModalOpen,
  ]);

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
        (card.user?.username && u.username.toLowerCase() === card.user.username.toLowerCase())
    );
    if (matched) return { ...card.user, ...matched };
    return card.user;
  }, [card.user, card.userId, currentUser, users]);

  const isOwnCard = Boolean(
    currentUser &&
      (card.userId === currentUser.id ||
        card.user?.id === currentUser.id ||
        (currentUser.username &&
          card.user?.username?.toLowerCase() === currentUser.username.toLowerCase()))
  );

  const slabTitle = formatSlabTitle(card.name, card.language, card.cardNumber, showOriginalTitle);

  const listingDate = card.createdAt
    ? new Date(card.createdAt).toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : new Date().toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

  const conditionLabel = CONDITION_LABELS[card.condition as CardCondition] || card.condition || "Beliebig";
  const languageCode = getLanguageCode(card.language);

  // Brand Kit v1.0 Pillar Facets: Buy = #5CC2E4, Trade = #B6A2F2, Seek = #74D39A
  const theme = listingTheme(card.type);
  const facetKey: "buy" | "trade" | "seek" =
    card.type === "trade" ? "trade" : card.type === "looking_for" ? "seek" : "buy";

  const PillarIcon = theme.icon;
  const valueLabel =
    card.type === "trade"
      ? "Tauschwert (ETV)"
      : card.type === "looking_for"
      ? "Max. Budget"
      : "Kaufpreis";
  const actionLabel =
    card.type === "trade" ? "Tauschen" : card.type === "looking_for" ? "Habe ich" : "Kaufen";

  const displayValue =
    card.type === "sell" && card.price !== undefined
      ? formatEuro(card.price)
      : card.type === "trade" && card.estimatedTradeValue
      ? formatEuro(card.estimatedTradeValue)
      : card.type === "looking_for"
      ? formatBudget(card.priceRange, card.price)
      : "VB";

  const copyDiscordName = async () => {
    if (!seller.discordUsername) return;
    try {
      await navigator.clipboard.writeText(seller.discordUsername);
      setCopiedDiscord(true);
      setTimeout(() => setCopiedDiscord(false), 2000);
    } catch {
      toast.error("Kopieren nicht möglich", "Bitte markiere den Discord-Namen manuell.");
    }
  };

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (card.type === "trade") {
      if (onTradeClick) {
        onTradeClick(card);
      } else {
        setTradeDrawerOpen(true);
      }
    } else if (card.type === "looking_for") {
      setBountyModalOpen(true);
    } else {
      setDetailModalOpen(true);
    }
  };

  return (
    <>
      {/* ==================================================================== */}
      {/* PRESERVED ACRYLIC DISPLAY SLAB + BRAND KIT v1.0 INTERNALS            */}
      {/* ==================================================================== */}
      <div className="acrylic-slab-container">
        <article
          className={cn(
            "acrylic-display-slab group select-none",
            className
          )}
        >
          {/* Physical Acrylic Chamfered Bevel & Specular Glare */}
          <div className="slab-edge-bevel" />
          <div className="slab-glare-effect" />

          {/* Rectangular 0px Grader Label Plate with 3px Top Facet Band */}
          <div className="slab-header-plate overflow-hidden">
            <span
              aria-hidden="true"
              className={cn("absolute inset-x-0 top-0 h-[3px]", theme.fill)}
            />
            <div className="plate-top-row pt-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="collection-tag">
                  {`${theme.num} // ${theme.badge.toUpperCase()}`}
                </span>

                {card.status === "sold" && (
                  <span className="px-1.5 py-0.5 bg-night text-bone font-mono text-[10px] font-bold uppercase tracking-[0.06em] shrink-0">
                    Verkauft
                  </span>
                )}
                {card.status === "draft" && (
                  <span className="px-1.5 py-0.5 bg-transparent text-night border border-night/40 font-mono text-[10px] font-bold uppercase tracking-[0.06em] shrink-0">
                    Entwurf
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <span className="foil-badge shrink-0">
                  {conditionLabel.toUpperCase()} · {languageCode}
                </span>

                {/* Owner Delete Button — 44x44 hit target with compact visual */}
                {isOwnCard && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setDeleteModalOpen(true);
                    }}
                    aria-label={`${card.name} vom Marktplatz entfernen`}
                    className="-my-3 -mr-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer group/del"
                  >
                    <span className="w-5 h-5 border border-night/30 bg-night/10 group-hover/del:bg-error group-hover/del:border-error group-hover/del:text-bone flex items-center justify-center text-night transition-colors">
                      <X className="w-3 h-3 stroke-[2.5]" />
                    </span>
                  </button>
                )}
              </div>
            </div>

            <div className="plate-main-row">
              <div className="w-full flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => setDetailModalOpen(true)}
                  className="-my-1.5 py-1.5 text-left min-w-0 flex-1 min-h-[44px] flex flex-col justify-center cursor-pointer hover:underline decoration-night/40 underline-offset-2"
                >
                  <h3 className="card-name truncate">{slabTitle.fullLabel}</h3>
                  <p className="set-info truncate">
                    {card.set || "Edition / Set"} · {conditionLabel}
                  </p>
                </button>
                {slabTitle.canToggle && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowOriginalTitle((prev) => !prev);
                    }}
                    aria-label="Zwischen übersetztem und originalem Namen wechseln"
                    title="Original-Schreibweise umschalten"
                    className="-my-2 -mr-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center text-night/65 hover:text-night cursor-pointer shrink-0"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Recessed Physical Card Window (Interactive Trigger for Detail Modal) */}
          <button
            type="button"
            onClick={() => setDetailModalOpen(true)}
            aria-label={`Details und Großansicht für ${slabTitle.fullLabel} öffnen`}
            className="slab-card-window block w-full text-left cursor-pointer"
          >
            {card.photos[0] ? (
              <img
                src={card.photos[0]}
                alt={card.name}
                className="card-img aspect-[2.5/3.5] object-contain"
                loading="lazy"
              />
            ) : (
              <div className="aspect-[2.5/3.5] flex flex-col items-center justify-center text-subtle gap-1.5 bg-night rounded-[7px]">
                <PillarIcon className="w-8 h-8 opacity-40 text-subtle" />
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-subtle">
                  Kein Foto
                </span>
              </div>
            )}
            <div className="holo-foil-layer" />

            {/* Subtle Hover Inspect Indicator */}
            <div className="absolute inset-0 bg-night/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-3 pointer-events-none z-20">
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] font-medium text-bone bg-night px-3 py-1.5 border border-seam-strong">
                <Eye className="w-3.5 h-3.5" /> Details &amp; Zoom
              </span>
            </div>

            {card.videoUrl && (
              <div className="absolute top-2.5 right-2.5 bg-night p-1.5 text-bone border border-seam-strong z-20">
                <Play className="w-3 h-3 fill-current" />
              </div>
            )}
          </button>

          {/* Sharp 0px Value & Action Strip */}
          <div className="mt-3 space-y-2 relative z-10">
            <div className="p-2.5 rounded-none bg-night border border-seam flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono text-[10px] text-subtle uppercase tracking-[0.08em] block truncate">
                  {valueLabel}
                </span>
                <span
                  className={cn(
                    "font-mono text-base font-medium leading-tight truncate block tabular-nums",
                    card.status === "sold" ? "text-subtle line-through" : theme.text
                  )}
                >
                  {displayValue}
                </span>
              </div>

              {card.status === "sold" ? (
                <span className="px-2.5 py-1.5 rounded-none font-mono text-[10px] uppercase tracking-[0.08em] bg-anvil text-muted border border-seam shrink-0">
                  Verkauft
                </span>
              ) : card.status === "draft" ? (
                <span className="px-2.5 py-1.5 rounded-none font-mono text-[10px] uppercase tracking-[0.08em] bg-anvil text-muted border border-dashed border-seam-strong shrink-0">
                  Entwurf
                </span>
              ) : isOwnCard ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-none font-mono text-[10px] uppercase tracking-[0.06em] text-bone bg-anvil border border-seam-strong shrink-0">
                  <span className={cn("w-1.5 h-1.5", theme.dot)} />
                  <span>Eigenes</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleActionClick}
                  className={cn(
                    BTN_PRIMARY,
                    "px-3.5 py-2 text-xs uppercase tracking-[0.06em] flex items-center gap-1.5 min-h-[44px] shrink-0"
                  )}
                >
                  <span>{actionLabel}</span>
                </button>
              )}
            </div>

            {/* Secondary Quick Actions for Buy Cards (min 44px touch targets) */}
            {card.type === "sell" && !isOwnCard && card.status !== "sold" && (
              <div className={cn("grid gap-1.5", card.allowOffers ? "grid-cols-2" : "grid-cols-1")}>
                {card.allowOffers && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!currentUser) {
                        openAuthModal("login");
                        return;
                      }
                      setOfferAmount(card.price ? String(Math.round(card.price * 0.9)) : "");
                      setOfferModalOpen(true);
                    }}
                    className={cn(
                      BTN_SECONDARY,
                      "w-full py-2 px-2.5 text-[11px] flex items-center justify-center gap-1.5 min-h-[44px]"
                    )}
                  >
                    <Tag className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Preisvorschlag</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!currentUser) {
                      openAuthModal("login");
                      return;
                    }
                    setContactModalOpen(true);
                  }}
                  className={cn(
                    BTN_SECONDARY,
                    "w-full py-2 px-2.5 text-[11px] flex items-center justify-center gap-1.5 min-h-[44px]"
                  )}
                >
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Kontakt</span>
                </button>
              </div>
            )}

            {/* Centered Faceted Crystal Sigil Trigger (——◆——) */}
            <div className="pt-0.5">
              <SlabTopSigil
                interactive
                facet={facetKey}
                isExpanded={!isBottomCollapsed}
                controlsId={`slab-drawer-${card.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setIsBottomCollapsed((prev) => !prev);
                }}
              />
            </div>

            {/* Collapsible Collector & Meta Drawer */}
            <div
              id={`slab-drawer-${card.id}`}
              inert={isBottomCollapsed}
              aria-hidden={isBottomCollapsed}
              className={cn(
                "overflow-hidden transition-all duration-300 ease-out space-y-2.5",
                isBottomCollapsed
                  ? "max-h-0 opacity-0 pointer-events-none mt-0 pt-0"
                  : "max-h-[400px] opacity-100 mt-1 pt-2.5 border-t border-seam"
              )}
            >
              {/* Mono Meta Date */}
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-subtle">
                <span>EINGESTELLT</span>
                <span className="text-muted tabular-nums">{listingDate}</span>
              </div>

              {card.type === "trade" && card.lookingForWants && (
                <div className={cn("p-2.5 rounded-none border text-[11px] bg-night", theme.border)}>
                  <span className={cn("font-mono text-[10px] uppercase tracking-[0.08em] block mb-0.5", theme.text)}>
                    SUCHT IM TAUSCH
                  </span>
                  <p className="truncate text-bone">{card.lookingForWants}</p>
                </div>
              )}

              {/* Collector Row */}
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <HoloAvatarFrame
                    avatarUrl={seller.avatarUrl}
                    username={seller.username}
                    role={seller.role}
                    verified={seller.verified}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-bone text-xs leading-tight truncate">
                        {seller.username}
                      </span>
                      <VerificationShield
                        dealsCount={seller.dealsCount || 0}
                        size="sm"
                        className="inline-flex shrink-0"
                      />
                    </div>
                    <p className="font-mono text-[10px] text-subtle tabular-nums mt-0.5">
                      {seller.dealsCount || 0} {seller.dealsCount === 1 ? "DEAL" : "DEALS"}
                    </p>
                  </div>
                </div>

                {card.showDiscordName !== false && seller.discordUsername && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyDiscordName();
                    }}
                    title="Discord-Namen kopieren"
                    className={cn(
                      BTN_SECONDARY,
                      "w-full px-2.5 py-1.5 min-h-[44px] bg-night text-[11px] font-mono inline-flex items-center justify-between gap-2"
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate text-muted">
                      <DiscordIcon className="w-3.5 h-3.5 text-bone shrink-0" />
                      <span className="truncate">@{seller.discordUsername}</span>
                    </span>
                    {copiedDiscord ? (
                      <Check className="w-3.5 h-3.5 text-bone shrink-0" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-subtle shrink-0" />
                    )}
                  </button>
                )}
              </div>

              {/* Owner Quick Status Action */}
              {isOwnCard && (
                <div className="pt-1">
                  {card.status === "sold" || card.status === "draft" ? (
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await updateListingStatus(card.id, "active");
                        toast.success(
                          card.status === "draft" ? "Inserat veröffentlicht" : "Inserat wieder aktiv",
                          "Deine Karte ist jetzt im Marktplatz sichtbar."
                        );
                      }}
                      className={cn(
                        BTN_PRIMARY,
                        "w-full py-2.5 px-3 text-xs uppercase tracking-[0.06em] min-h-[44px] flex items-center justify-center gap-1.5"
                      )}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{card.status === "draft" ? "Veröffentlichen" : "Wieder aktivieren"}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        await updateListingStatus(card.id, "sold");
                        toast.success(
                          "Als verkauft markiert",
                          "Die Karte wird nicht mehr im Marktplatz angezeigt."
                        );
                      }}
                      className={cn(
                        BTN_SECONDARY,
                        "w-full py-2.5 px-3 text-xs min-h-[44px] flex items-center justify-center gap-1.5"
                      )}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>Als verkauft markieren</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Physical Bottom Acrylic Rim */}
          <div className="slab-bottom-rim">
            <div className="rim-reflection" />
          </div>
        </article>
      </div>

      {/* TRADE BALANCE DRAWER */}
      <TradeBalanceDrawer
        listing={card}
        isOpen={tradeDrawerOpen}
        onClose={() => setTradeDrawerOpen(false)}
      />

      {/* BOUNTY MATCH MODAL */}
      <BountyMatchModal
        listing={card}
        isOpen={bountyModalOpen}
        onClose={() => setBountyModalOpen(false)}
      />

      {/* ==================================================================== */}
      {/* DETAIL MODAL (0px · Anvil · Seam · Single Ember CTA)                 */}
      {/* ==================================================================== */}
      {detailModalOpen && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`detail-title-${card.id}`}
            onClick={() => setDetailModalOpen(false)}
            className={cn(MODAL_OVERLAY, "overlay-fade")}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={cn(MODAL_PANEL, "max-w-3xl p-5 sm:p-8 panel-rise")}
            >
              <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[2px]", theme.fill)} />

              <button
                type="button"
                aria-label="Details schließen"
                onClick={() => setDetailModalOpen(false)}
                className={cn(BTN_CLOSE, "absolute top-4 right-4 z-20")}
              >
                <X className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                {/* Left Column: Full Card Scan */}
                <div className="space-y-2.5">
                  <div className="relative aspect-[3/4] rounded-none overflow-hidden bg-night border border-seam flex items-center justify-center p-3">
                    {card.photos[0] ? (
                      <img
                        src={card.photos[0]}
                        alt={slabTitle.fullLabel}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-subtle">
                        <PillarIcon className="w-8 h-8 opacity-50" />
                        <span className="font-mono text-xs uppercase">Kein Foto</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-subtle px-0.5">
                    <span>EINGESTELLT {listingDate}</span>
                    {card.cardNumber && <span>NR. {card.cardNumber}</span>}
                  </div>
                </div>

                {/* Right Column: Structured Data & Actions */}
                <div className="flex flex-col justify-between space-y-5">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 pr-12">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] px-2 py-1 border bg-night",
                          theme.border,
                          theme.text
                        )}
                      >
                        <PillarIcon className="w-3.5 h-3.5" />
                        <span>
                          {`${theme.num} // ${theme.badge}`}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] px-2 py-1 border border-seam bg-night text-bone">
                        {conditionLabel}
                      </span>
                      <LanguageTag lang={card.language} showLabel />
                    </div>

                    <div>
                      <h2
                        id={`detail-title-${card.id}`}
                        className="mf-h2 text-2xl sm:text-3xl text-bone break-words"
                      >
                        {slabTitle.cleanName} {slabTitle.cleanCode}
                      </h2>
                      {card.set && (
                        <p className="font-mono text-xs text-muted mt-1.5">
                          {card.set} {slabTitle.cleanCode && `· ${slabTitle.cleanCode}`}
                        </p>
                      )}
                      {slabTitle.canToggle && (
                        <button
                          type="button"
                          onClick={() => setShowOriginalTitle((prev) => !prev)}
                          className="mt-2 font-mono text-[11px] text-subtle hover:text-bone inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3 h-3" />
                          <span>
                            {showOriginalTitle
                              ? "Übersetzten Namen anzeigen"
                              : "Original-Schreibweise anzeigen"}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Value & Collector Data Block */}
                    <div className="p-4 rounded-none bg-night border border-seam flex items-center justify-between gap-4">
                      <div>
                        <span className="font-mono text-[10px] text-subtle uppercase tracking-[0.08em] block mb-0.5">
                          {valueLabel}
                        </span>
                        <span className={cn("font-mono text-2xl font-medium tabular-nums", theme.text)}>
                          {displayValue}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="text-right min-w-0">
                          <span className="font-mono text-[10px] text-subtle uppercase block">
                            {card.type === "looking_for" ? "Gesucht von" : "Anbieter"}
                          </span>
                          <span className="text-sm font-bold text-bone truncate block max-w-[140px]">
                            {seller.username}
                          </span>
                        </div>
                        <HoloAvatarFrame
                          avatarUrl={seller.avatarUrl}
                          username={seller.username}
                          role={seller.role}
                          verified={seller.verified}
                          size="sm"
                        />
                      </div>
                    </div>

                    {card.description && (
                      <div>
                        <h4 className="mf-label text-subtle mb-1.5">Beschreibung</h4>
                        <p className="text-sm text-muted bg-night p-3.5 border border-seam leading-relaxed whitespace-pre-line">
                          {card.description}
                        </p>
                      </div>
                    )}

                    {card.type === "trade" && card.lookingForWants && (
                      <div className={cn("p-3.5 border bg-night text-xs", theme.border)}>
                        <span className={cn("font-mono text-[10px] uppercase tracking-[0.08em] block mb-1", theme.text)}>
                          Sucht im Tausch
                        </span>
                        <span className="text-bone">{card.lookingForWants}</span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Actions */}
                  <div className="pt-4 border-t border-seam space-y-2.5">
                    {isOwnCard ? (
                      <div className="p-4 bg-night border border-seam space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-bone">
                          <UserRound className="w-4 h-4 text-muted" />
                          <span>Dein eigenes Inserat</span>
                          {card.status === "sold" && (
                            <span className="ml-auto px-2 py-0.5 bg-anvil text-muted border border-seam font-mono text-[10px] uppercase">
                              Verkauft
                            </span>
                          )}
                          {card.status === "draft" && (
                            <span className="ml-auto px-2 py-0.5 bg-anvil text-muted border border-dashed border-seam-strong font-mono text-[10px] uppercase">
                              Entwurf
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted leading-relaxed">
                          {card.status === "sold"
                            ? "Diese Karte ist als verkauft markiert und nicht mehr aktiv."
                            : card.status === "draft"
                            ? "Dieser Entwurf ist nur für dich in deinem Profil sichtbar."
                            : "Dieses Inserat ist online und für alle Sammler sichtbar."}
                        </p>

                        <div className="flex flex-col sm:flex-row items-stretch gap-2 pt-1">
                          {card.status === "sold" || card.status === "draft" ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateListingStatus(card.id, "active");
                                toast.success(
                                  card.status === "draft" ? "Inserat veröffentlicht" : "Inserat wieder aktiv",
                                  "Deine Karte ist jetzt im Marktplatz sichtbar."
                                );
                              }}
                              className={cn(
                                BTN_PRIMARY,
                                "w-full sm:flex-1 py-2.5 px-4 text-xs uppercase tracking-[0.06em] flex items-center justify-center gap-1.5 min-h-[44px]"
                              )}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>{card.status === "draft" ? "Veröffentlichen" : "Wieder aktivieren"}</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={async () => {
                                await updateListingStatus(card.id, "sold");
                                toast.success("Als verkauft markiert");
                              }}
                              className={cn(
                                BTN_SECONDARY,
                                "w-full sm:flex-1 py-2.5 px-4 text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                              )}
                            >
                              <Tag className="w-4 h-4" />
                              <span>Als verkauft markieren</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setDetailModalOpen(false);
                              setDeleteModalOpen(true);
                            }}
                            className={cn(
                              BTN_DANGER,
                              "w-full sm:w-auto py-2.5 px-4 text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                            )}
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Löschen</span>
                          </button>
                        </div>
                      </div>
                    ) : card.type === "trade" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDetailModalOpen(false);
                          setTradeDrawerOpen(true);
                        }}
                        className={cn(
                          BTN_PRIMARY,
                          "w-full py-3.5 text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[48px]"
                        )}
                      >
                        <Scale className="w-4 h-4" />
                        <span>Tausch-Waage öffnen</span>
                      </button>
                    ) : card.type === "looking_for" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setDetailModalOpen(false);
                          setBountyModalOpen(true);
                        }}
                        className={cn(
                          BTN_PRIMARY,
                          "w-full py-3.5 text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[48px]"
                        )}
                      >
                        <span>Ich habe diese Karte</span>
                      </button>
                    ) : card.status === "sold" ? (
                      <div className="p-3 bg-night border border-seam text-center font-mono text-xs text-muted uppercase">
                        Diese Karte wurde bereits verkauft.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={async () => {
                            if (!currentUser) {
                              openAuthModal("register");
                              return;
                            }
                            await createDeal(card, currentUser);
                            toast.success(
                              `Kaufanfrage an ${seller.username} gesendet`,
                              "Du findest den Deal in deinem Profil unter „Transaktionen & Deals“."
                            );
                            setDetailModalOpen(false);
                          }}
                          className={cn(
                            BTN_PRIMARY,
                            "w-full py-3.5 text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[48px]"
                          )}
                        >
                          <span>Kaufanfrage senden</span>
                        </button>

                        <div className={cn("grid gap-2", card.allowOffers ? "grid-cols-2" : "grid-cols-1")}>
                          {card.allowOffers && (
                            <button
                              type="button"
                              onClick={() => {
                                if (!currentUser) {
                                  openAuthModal("login");
                                  return;
                                }
                                setDetailModalOpen(false);
                                setOfferAmount(card.price ? String(Math.round(card.price * 0.9)) : "");
                                setOfferModalOpen(true);
                              }}
                              className={cn(
                                BTN_SECONDARY,
                                "w-full py-2.5 text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                              )}
                            >
                              <Tag className="w-4 h-4" />
                              <span>Preisvorschlag</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setDetailModalOpen(false);
                              if (!currentUser) {
                                openAuthModal("login");
                                return;
                              }
                              setContactModalOpen(true);
                            }}
                            className={cn(
                              BTN_SECONDARY,
                              "w-full py-2.5 text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                            )}
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>Kontaktieren</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* ==================================================================== */}
      {/* CONTACT SELLER MODAL                                                 */}
      {/* ==================================================================== */}
      {contactModalOpen && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${seller.username} kontaktieren`}
            className={cn(MODAL_OVERLAY, "overlay-fade")}
            onClick={() => setContactModalOpen(false)}
          >
            <div
              className={cn(MODAL_PANEL, "max-w-md p-6 sm:p-7 space-y-5 panel-rise")}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-seam">
                <div>
                  <span className="mf-label text-subtle block">DIREKTKONTAKT</span>
                  <h3 className="mf-h2 text-lg text-bone mt-0.5">{seller.username} kontaktieren</h3>
                </div>
                <button
                  type="button"
                  aria-label="Schließen"
                  onClick={() => setContactModalOpen(false)}
                  className={BTN_CLOSE}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 p-3 bg-night border border-seam">
                {card.photos[0] && (
                  <img
                    src={card.photos[0]}
                    alt={slabTitle.fullLabel}
                    className="w-12 h-16 object-contain shrink-0 bg-anvil"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-bone truncate">{slabTitle.fullLabel}</p>
                  <p className="font-mono text-[11px] text-subtle mt-0.5">
                    {valueLabel}: <span className={cn("font-medium", theme.text)}>{displayValue}</span>
                  </p>
                </div>
              </div>

              {seller.discordUsername && card.showDiscordName !== false ? (
                <>
                  <div className="p-3 bg-night border border-seam flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-subtle uppercase block">Discord</span>
                      <span className="text-xs font-mono text-bone truncate block">
                        @{seller.discordUsername}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={copyDiscordName}
                      className={cn(
                        BTN_SECONDARY,
                        "px-3 min-h-[40px] text-[11px] font-mono uppercase inline-flex items-center gap-1.5"
                      )}
                    >
                      {copiedDiscord ? (
                        <Check className="w-3.5 h-3.5 text-seek" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedDiscord ? "Kopiert" : "Kopieren"}</span>
                    </button>
                  </div>

                  <div>
                    <label htmlFor={`contact-msg-${card.id}`} className="mf-label text-muted block mb-1.5">
                      Nachricht (Vorlage)
                    </label>
                    <textarea
                      id={`contact-msg-${card.id}`}
                      rows={4}
                      value={contactMessage}
                      onChange={(e) => setContactMessage(e.target.value)}
                      placeholder={`Hallo ${seller.username}, ich interessiere mich für deine Karte „${slabTitle.cleanName}“ auf ManaCards+. Ist sie noch verfügbar?`}
                      className={cn(INPUT_BASE, "p-3 text-xs")}
                    />
                    <p className="text-[11px] text-subtle mt-1.5">
                      Deine Nachricht wird kopiert und Discord im neuen Tab geöffnet.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setContactModalOpen(false)}
                      className={cn(BTN_SECONDARY, "px-4 py-3 text-xs min-h-[44px]")}
                    >
                      Abbrechen
                    </button>
                    <button
                      type="button"
                      disabled={isSendingContact}
                      onClick={async () => {
                        setIsSendingContact(true);
                        const text =
                          contactMessage.trim() ||
                          `Hallo ${seller.username}, ich interessiere mich für deine Karte „${slabTitle.cleanName}“ auf ManaCards+. Ist sie noch verfügbar?`;
                        try {
                          await navigator.clipboard.writeText(text);
                        } catch {
                          // ignore clipboard fallback
                        }
                        window.open("https://discord.com/channels/@me", "_blank", "noopener,noreferrer");
                        toast.success(
                          "Nachricht kopiert",
                          `Suche in Discord nach @${seller.discordUsername} und füge die Nachricht ein.`
                        );
                        setIsSendingContact(false);
                        setContactModalOpen(false);
                        setContactMessage("");
                      }}
                      className={cn(
                        BTN_PRIMARY,
                        "flex-1 py-3 px-4 text-xs uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[44px]"
                      )}
                    >
                      <DiscordIcon className="w-4 h-4" />
                      <span>Kopieren &amp; Discord öffnen</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-night border border-seam text-xs text-muted leading-relaxed">
                    {seller.username} hat keinen Discord-Namen freigegeben. Sende stattdessen eine
                    unverbindliche Kaufanfrage — sie erscheint direkt in den Deals.
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!currentUser) {
                        openAuthModal("login");
                        return;
                      }
                      await createDeal(card, currentUser);
                      toast.success(`Anfrage an ${seller.username} gesendet`);
                      setContactModalOpen(false);
                    }}
                    className={cn(
                      BTN_PRIMARY,
                      "w-full py-3 text-xs uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[44px]"
                    )}
                  >
                    <span>Kaufanfrage senden</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </Portal>
      )}

      {/* ==================================================================== */}
      {/* OFFER MODAL (Preisvorschlag senden)                                  */}
      {/* ==================================================================== */}
      {offerModalOpen && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Preisvorschlag senden"
            className={cn(MODAL_OVERLAY, "overlay-fade")}
            onClick={() => setOfferModalOpen(false)}
          >
            <div
              className={cn(MODAL_PANEL, "max-w-md p-6 sm:p-7 space-y-5 panel-rise")}
              onClick={(e) => e.stopPropagation()}
            >
              <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[2px]", theme.fill)} />
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-seam">
                <div className="min-w-0">
                  <span className={cn("mf-label block", theme.text)}>PREISVORSCHLAG</span>
                  <h3 className="mf-h2 text-lg text-bone truncate mt-0.5">{slabTitle.fullLabel}</h3>
                </div>
                <button
                  type="button"
                  aria-label="Schließen"
                  onClick={() => setOfferModalOpen(false)}
                  className={BTN_CLOSE}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 p-3 bg-night border border-seam">
                {card.photos[0] && (
                  <img
                    src={card.photos[0]}
                    alt={slabTitle.fullLabel}
                    className="w-12 h-16 object-contain shrink-0 bg-anvil"
                  />
                )}
                <div className="min-w-0 flex-1 font-mono text-[11px] text-subtle space-y-0.5">
                  <p>
                    PREIS: <span className={cn("font-medium", theme.text)}>{displayValue}</span>
                  </p>
                  <p>
                    ANBIETER: <span className="text-bone">{seller.username}</span>
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor={`offer-amount-${card.id}`} className="mf-label text-muted block mb-1.5">
                  Dein Preisvorschlag (€) *
                </label>
                <div className="relative">
                  <input
                    id={`offer-amount-${card.id}`}
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    min="1"
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    placeholder="85,00"
                    className={cn(INPUT_BASE, "px-4 py-3 pr-10 text-base font-mono font-medium tabular-nums")}
                    required
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-subtle font-mono font-bold">
                    €
                  </span>
                </div>
                {card.price !== undefined && offerAmount && Number(offerAmount) > 0 && (
                  <p className="font-mono text-[11px] text-subtle mt-1.5 tabular-nums">
                    {Math.round((Number(offerAmount) / card.price) * 100)} % des Kaufpreises
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`offer-msg-${card.id}`} className="mf-label text-muted block mb-1.5">
                  Nachricht an {seller.username} (optional)
                </label>
                <textarea
                  id={`offer-msg-${card.id}`}
                  rows={3}
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  placeholder="z. B. Schnelle Abwicklung heute per PayPal möglich …"
                  className={cn(INPUT_BASE, "p-3 text-xs")}
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOfferModalOpen(false)}
                  className={cn(BTN_SECONDARY, "px-4 py-3 text-xs min-h-[44px]")}
                >
                  Abbrechen
                </button>
                <button
                  type="button"
                  disabled={!offerAmount || Number(offerAmount) <= 0 || isSendingOffer}
                  onClick={async () => {
                    if (!currentUser) {
                      openAuthModal("register");
                      return;
                    }
                    setIsSendingOffer(true);
                    try {
                      const amount = Number(offerAmount);
                      await createDeal({ ...card, price: amount }, currentUser);
                      toast.success(
                        `Preisvorschlag über ${formatEuro(amount)} gesendet`,
                        `${seller.username} sieht dein Angebot in den eigenen Deals.`
                      );
                      setOfferModalOpen(false);
                      setOfferMessage("");
                    } catch (err) {
                      console.error("Fehler beim Senden des Angebots:", err);
                      toast.error("Preisvorschlag konnte nicht gesendet werden");
                    } finally {
                      setIsSendingOffer(false);
                    }
                  }}
                  className={cn(
                    BTN_PRIMARY,
                    "flex-1 py-3 px-4 text-xs uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[44px]"
                  )}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSendingOffer ? "Wird gesendet …" : "Angebot senden"}</span>
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}

      {/* ==================================================================== */}
      {/* HOLD-TO-CONFIRM DELETE MODAL (Keyboard + Pointer Accessible)         */}
      {/* ==================================================================== */}
      {deleteModalOpen && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Inserat endgültig entfernen"
            onClick={(e) => {
              e.stopPropagation();
              cancelDeleteHold();
              setDeleteModalOpen(false);
            }}
            className={cn(MODAL_OVERLAY, "overlay-fade")}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={cn(
                MODAL_PANEL,
                "max-w-md p-6 sm:p-7 overflow-hidden transition-opacity duration-200 panel-rise",
                isDeleting ? "opacity-0" : "opacity-100"
              )}
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-error" />
              <div className="space-y-5 text-center">
                <div className="w-12 h-12 bg-night border border-error/50 text-error flex items-center justify-center mx-auto">
                  <Trash2 className="w-5 h-5" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="mf-h2 text-xl text-bone">Inserat endgültig entfernen?</h3>
                  <p className="text-xs text-muted max-w-sm mx-auto leading-relaxed">
                    <strong className="text-bone font-semibold">{card.name}</strong> wird dauerhaft
                    gelöscht. Dies kann nicht rückgängig gemacht werden.
                  </p>
                </div>

                <div className="flex items-center gap-3 p-3 bg-night border border-seam text-left">
                  {card.photos[0] ? (
                    <img
                      src={card.photos[0]}
                      alt={card.name}
                      className="w-12 h-16 object-contain shrink-0 bg-anvil"
                    />
                  ) : (
                    <div className="w-12 h-16 bg-anvil flex items-center justify-center shrink-0">
                      <PillarIcon className="w-5 h-5 text-subtle" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-bone truncate">{slabTitle.fullLabel}</p>
                    <p className="font-mono text-[11px] text-subtle truncate">
                      {card.set || "Edition"} · {conditionLabel}
                    </p>
                    <p className={cn("font-mono text-xs font-medium mt-0.5 tabular-nums", theme.text)}>
                      {displayValue}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onMouseDown={startDeleteHold}
                    onMouseUp={cancelDeleteHold}
                    onMouseLeave={cancelDeleteHold}
                    onTouchStart={startDeleteHold}
                    onTouchEnd={cancelDeleteHold}
                    onTouchCancel={cancelDeleteHold}
                    onKeyDown={(e) => {
                      if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
                        e.preventDefault();
                        startDeleteHold();
                      }
                    }}
                    onKeyUp={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        cancelDeleteHold();
                      }
                    }}
                    onBlur={cancelDeleteHold}
                    className={cn(
                      "relative overflow-hidden w-full min-h-[52px] rounded-none border border-error/60 bg-night flex items-center justify-center select-none cursor-pointer transition-colors",
                      isDeletedSuccess && "border-seek bg-night"
                    )}
                  >
                    {!isDeletedSuccess && (
                      <div
                        className="absolute inset-y-0 left-0 bg-error transition-[width] ease-linear pointer-events-none"
                        style={{ width: `${deleteHoldProgress}%` }}
                      />
                    )}

                    <div className="relative z-10 font-bold text-xs uppercase tracking-[0.06em] text-bone flex items-center justify-center gap-2 px-4">
                      {isDeletedSuccess ? (
                        <div className="flex items-center gap-2 text-seek">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Gelöscht</span>
                        </div>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4" />
                          <span>Gedrückt halten zum Löschen</span>
                        </>
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isDeletedSuccess}
                    onClick={() => {
                      cancelDeleteHold();
                      setDeleteModalOpen(false);
                    }}
                    className={cn(BTN_SECONDARY, "w-full py-2.5 text-xs min-h-[44px]")}
                  >
                    Abbrechen
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}
