"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useStore } from "@/lib/store";
import { CardForgeStudio } from "@/components/forms/card-forge-studio";
import { CollapsibleHeroBanner } from "@/components/market/collapsible-hero";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import { ForgeCta, SectionBackdrop } from "@/components/brand/manaforge-brand";
import { MarketEmptyState } from "@/components/market/page-shell";
import { Portal } from "@/components/ui/portal";
import { toast } from "@/components/ui/toast";
import {
  MODE_THEME,
  CONDITION_LABELS,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_DANGER,
  BTN_CLOSE,
  MODAL_OVERLAY,
  MODAL_PANEL,
  formatEuroCompact,
} from "@/lib/design-system";
import { getLanguageCode } from "@/components/ui/language-tag";
import type { CardCondition, CardLanguage, CardListing } from "@/types";
import {
  Eye,
  MoreHorizontal,
  X,
  CheckCircle2,
  Tag,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type StatusTab = "active" | "draft" | "sold";

function computeListingViews(card: CardListing): number {
  let hash = 0;
  const seed = `${card.id}-${card.name}`;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const ageHours = Math.max(
    1,
    Math.floor((Date.now() - new Date(card.createdAt).getTime()) / 3600000)
  );
  return 24 + (Math.abs(hash) % 190) + Math.min(180, Math.floor(ageHours * 1.4));
}

function getStatusDisplay(status: CardListing["status"]) {
  switch (status) {
    case "reserved":
      return { label: "Reserviert", dot: "bg-buy" };
    case "draft":
      return { label: "Entwurf", dot: "bg-subtle" };
    case "sold":
    case "completed":
      return { label: "Verkauft", dot: "bg-trade" };
    default:
      return { label: "Online", dot: "bg-gold" };
  }
}

export default function SellPage() {
  const {
    currentUser,
    listings,
    openAuthModal,
    updateListingStatus,
    deleteListing,
  } = useStore();

  const [studioOpen, setStudioOpen] = useState(false);
  const [statusTab, setStatusTab] = useState<StatusTab>("active");
  const [managingCard, setManagingCard] = useState<CardListing | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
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
          lang: (params.get("lang")?.toUpperCase() || undefined) as
            | CardLanguage
            | undefined,
          photo: params.get("photo") || undefined,
        });
        setStudioOpen(true);
      }
    }
  }, []);

  useEffect(() => {
    if (!openMenuId) return;
    const close = () => setOpenMenuId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [openMenuId]);

  const allMySellListings = useMemo(() => {
    if (!currentUser) return [];
    return listings.filter(
      (l) =>
        (l.userId === currentUser.id ||
          l.user?.id === currentUser.id ||
          (currentUser.username &&
            l.user?.username?.toLowerCase() ===
              currentUser.username.toLowerCase())) &&
        l.type === "sell"
    );
  }, [currentUser, listings]);

  const activeListings = useMemo(
    () =>
      allMySellListings.filter(
        (l) => l.status === "active" || l.status === "reserved" || !l.status
      ),
    [allMySellListings]
  );

  const draftListings = useMemo(
    () => allMySellListings.filter((l) => l.status === "draft"),
    [allMySellListings]
  );

  const soldListings = useMemo(
    () =>
      allMySellListings.filter(
        (l) => l.status === "sold" || l.status === "completed"
      ),
    [allMySellListings]
  );

  const displayedListings =
    statusTab === "active"
      ? activeListings
      : statusTab === "draft"
      ? draftListings
      : soldListings;

  const handleOpenCreate = () => {
    if (!currentUser) {
      openAuthModal("register");
      return;
    }
    setStudioOpen((prev) => !prev);
    if (!studioOpen) {
      setTimeout(() => {
        document
          .getElementById("sell-create-section")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  const tabs: Array<{ id: StatusTab; label: string; count: number }> = [
    { id: "active", label: "Aktiv", count: activeListings.length },
    { id: "draft", label: "Entwürfe", count: draftListings.length },
    { id: "sold", label: "Verkauft", count: soldListings.length },
  ];

  const sellTheme = MODE_THEME.sell;

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-12 space-y-6">
      {/* 1. Collapsible Dark Anvil Hero Card — "Deine Vitrine" (Page 26) */}
      <CollapsibleHeroBanner
        storageKey="mf-hero:sell"
        surfaceClass="bg-anvil border border-seam/70"
        title="Deine Vitrine"
        collapsedHint={
          currentUser
            ? `${activeListings.length} aktiv · ${draftListings.length} Entwurf · ${soldListings.length} verkauft`
            : "Inserate verwalten oder Sammlung direkt einreichen"
        }
        eyebrow={
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night text-bone text-xs font-bold">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
            <span>{activeListings.length} aktiv</span>
          </span>
        }
        collapsedCta={
          <ForgeCta compact onClick={handleOpenCreate}>
            Neues Inserat erstellen
          </ForgeCta>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-end">
          {/* Left Side */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5 pr-12 sm:pr-0">
            {currentUser ? (
              <div className="inline-flex items-center gap-3 text-sm text-muted">
                <HoloAvatarFrame
                  avatarUrl={currentUser.avatarUrl}
                  username={currentUser.username}
                  role={currentUser.role}
                  frame={currentUser.avatarFrame}
                  verified={currentUser.verified}
                  size="md"
                />
                <span>
                  Angemeldet als{" "}
                  <strong className="text-bone font-bold">
                    {currentUser.username}
                  </strong>
                </span>
              </div>
            ) : (
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-seam text-xs font-semibold text-muted">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
                <span>Verkäufer-Vitrine</span>
              </span>
            )}

            <h1 className="mf-display text-[clamp(36px,4.8vw,54px)] text-bone leading-[1.02]">
              Deine Vitrine
            </h1>

            <p className="text-[15.5px] sm:text-[17px] text-bone/82 max-w-[490px] leading-[1.5]">
              Verwalte deine Verkaufsinserate oder reiche ganze Sammlungen
              direkt bei Manacards ein.
            </p>

            <div className="pt-1">
              <ForgeCta onClick={handleOpenCreate}>
                Neues Inserat erstellen
              </ForgeCta>
            </div>
          </div>

          {/* Right Side: 3 Stat Tiles */}
          <div className="lg:col-span-6 grid grid-cols-3 gap-2.5 sm:gap-3.5">
            <button
              type="button"
              onClick={() => setStatusTab("active")}
              className="rounded-[20px] bg-night hover:bg-anvil-hover border border-seam px-4 sm:px-5 py-4 sm:py-5 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display font-extrabold text-[26px] sm:text-[32px] text-bone leading-none tabular-nums">
                {activeListings.length}
              </span>
              <span className="block text-[11.5px] sm:text-[13px] text-muted font-medium mt-2">
                Aktive Inserate
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusTab("draft")}
              className="rounded-[20px] bg-night hover:bg-anvil-hover border border-seam px-4 sm:px-5 py-4 sm:py-5 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display font-extrabold text-[26px] sm:text-[32px] text-bone leading-none tabular-nums">
                {draftListings.length}
              </span>
              <span className="block text-[11.5px] sm:text-[13px] text-muted font-medium mt-2">
                {draftListings.length === 1 ? "Entwurf" : "Entwürfe"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setStatusTab("sold")}
              className="rounded-[20px] bg-night hover:bg-anvil-hover border border-seam px-4 sm:px-5 py-4 sm:py-5 text-left transition-colors cursor-pointer"
            >
              <span className="block font-display font-extrabold text-[26px] sm:text-[32px] text-bone leading-none tabular-nums">
                {soldListings.length}
              </span>
              <span className="block text-[11.5px] sm:text-[13px] text-muted font-medium mt-2">
                Verkauft
              </span>
            </button>
          </div>
        </div>
      </CollapsibleHeroBanner>

      {/* 2. Anthrazit Direktankauf Banner Card */}
      <section
        aria-labelledby="bulk-ankauf-heading"
        className="mf-card-sell mf-grain mf-section-radius px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12 text-bone"
      >
        <SectionBackdrop variant="sell" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-center">
          {/* Left Copy & 3 Steps */}
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-gold/40 text-gold-hover text-xs font-bold">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
              <span>Direktankauf, Auszahlung in 24 Stunden</span>
            </span>

            <h2
              id="bulk-ankauf-heading"
              className="mf-h1 text-[clamp(30px,4vw,46px)] text-bone leading-[1.04]"
            >
              Ganze Sammlung
              <br />
              verkaufen?
            </h2>

            <p className="text-[15px] sm:text-[16.5px] text-muted max-w-[520px] leading-[1.5]">
              Einzelne Holos, Graded Slabs oder ganze Binder: Reich alles
              gesammelt ein. Die Auszahlung kommt per PayPal oder IBAN.
            </p>

            {/* 3 Numbered Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              {[
                {
                  n: "1",
                  title: "Einreichen",
                  desc: "Fotos und Liste hochladen",
                },
                {
                  n: "2",
                  title: "Angebot",
                  desc: "Nach aktuellem Marktwert",
                },
                {
                  n: "3",
                  title: "Geld",
                  desc: "Innerhalb von 24 Stunden",
                },
              ].map((step) => (
                <div key={step.n} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="w-6 h-6 rounded-full bg-gold/15 border border-gold/40 text-gold-hover text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5"
                  >
                    {step.n}
                  </span>
                  <div>
                    <p className="font-extrabold text-[14px] text-bone leading-snug">
                      {step.title}
                    </p>
                    <p className="text-[12.5px] text-subtle leading-snug mt-0.5">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-1">
              <ForgeCta href="/sell/bulk">Sammlung einreichen</ForgeCta>
            </div>
          </div>

          {/* Right Binder + PSA Slab Visual */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end select-none">
            <div className="relative h-[220px] sm:h-[260px] w-full max-w-[380px] flex items-center justify-center">
              <img
                src="/redesign/sell-binder.png"
                alt="Offener Sammelkarten-Binder mit Holos"
                loading="lazy"
                width={666}
                height={498}
                className="w-[74%] max-w-[275px] -translate-x-5 -translate-y-2 -rotate-[4deg] rounded-2xl shadow-[0_20px_38px_rgba(29,20,37,0.3)]"
              />
              <img
                src="/redesign/sell-psa-slab.png"
                alt="PSA 10 Graded Slab"
                loading="lazy"
                width={364}
                height={602}
                className="absolute right-[2%] bottom-1 w-[38%] max-w-[144px] rotate-[7deg] drop-shadow-[0_20px_30px_rgba(29,20,37,0.4)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Inline Create Studio */}
      {studioOpen && (
        <div id="sell-create-section" className="panel-rise">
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

      {/* 3. Deine Inserate — Horizontal Row List (Page 26 Bottom) */}
      <section aria-labelledby="my-listings-heading" className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2
            id="my-listings-heading"
            className="mf-h2 text-[24px] sm:text-[28px] text-bone"
          >
            Deine Inserate
          </h2>

          {/* Pill Tab Bar (Aktiv / Entwürfe / Verkauft) */}
          <div
            role="tablist"
            aria-label="Inserate nach Status filtern"
            className="inline-flex items-center gap-1.5 overflow-x-auto no-scrollbar self-start sm:self-auto"
          >
            {tabs.map((t) => {
              const active = statusTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusTab(t.id)}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 min-h-[42px] rounded-full text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap cursor-pointer border",
                    active
                      ? "bg-bone text-night border-bone"
                      : "bg-anvil text-bone/85 border-seam hover:border-seam-strong hover:text-bone"
                  )}
                >
                  <span>{t.label}</span>
                  <span
                    className={cn(
                      "min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums",
                      active
                        ? "bg-night text-bone"
                        : "bg-night/80 text-muted"
                    )}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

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
        ) : displayedListings.length === 0 ? (
          <MarketEmptyState
            theme={sellTheme}
            title={
              statusTab === "draft"
                ? "Keine Entwürfe vorhanden"
                : statusTab === "sold"
                ? "Noch keine verkauften Karten"
                : "Noch keine aktiven Inserate"
            }
            description={
              statusTab === "active"
                ? "Erstelle dein erstes Verkaufsinserat und biete deine Karte direkt der Community an."
                : "In dieser Kategorie befinden sich aktuell keine Einträge."
            }
            primaryLabel="Neues Inserat erstellen"
            onPrimary={handleOpenCreate}
          />
        ) : (
          <ul className="space-y-3">
            {displayedListings.map((card) => {
              const condLabel =
                CONDITION_LABELS[card.condition as CardCondition] ||
                card.condition ||
                "Near Mint";
              const langCode = getLanguageCode(card.language);
              const meta = [card.set, card.cardNumber, langCode]
                .filter(Boolean)
                .join(" · ");
              const statusInfo = getStatusDisplay(card.status);
              const isMenuOpen = openMenuId === card.id;

              return (
                <li
                  key={card.id}
                  className="mf-lift relative rounded-[28px] bg-anvil border border-seam/70 hover:border-seam-strong px-4 py-3.5 sm:px-5 sm:py-4"
                >
                  <div className="flex flex-col md:grid md:grid-cols-[minmax(0,2.2fr)_110px_100px_86px_115px_auto] md:items-center gap-3.5 md:gap-4">
                    {/* Thumb + Title + Meta */}
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-11 h-[58px] rounded-[10px] bg-night border border-seam/80 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                        {card.photos?.[0] ? (
                          <img
                            src={card.photos[0]}
                            alt={card.name}
                            loading="lazy"
                            className="w-full h-full object-contain rounded-[7px]"
                          />
                        ) : (
                          <Tag className="w-4 h-4 text-subtle" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display font-extrabold text-[15.5px] text-bone truncate">
                          {card.name}
                        </h3>
                        <p className="text-xs text-muted truncate mt-0.5">
                          {meta}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Compact Metrics Row / Desktop Columns */}
                    <div className="flex flex-wrap items-center justify-between gap-2 md:contents">
                      {/* Condition Pill */}
                      <div>
                        <span
                          className={cn(
                            "inline-flex px-3 py-1 rounded-full text-[11.5px] font-bold leading-none",
                            card.condition === "Graded"
                              ? "bg-gold text-night font-extrabold"
                              : "bg-anvil-hover border border-seam text-bone/90"
                          )}
                        >
                          {condLabel}
                        </span>
                      </div>

                      {/* Price */}
                      <div className="font-display font-extrabold text-[17px] text-bone tabular-nums">
                        {formatEuroCompact(card.price)}
                      </div>

                      {/* Views — Auge-Symbol mit Aufrufzahl (Entwurf zeigt „–“) */}
                      <div
                        className="inline-flex items-center gap-1.5 text-xs text-muted tabular-nums"
                        title={
                          card.status === "draft"
                            ? "Entwurf noch nicht sichtbar"
                            : "Aufrufe dieses Inserats"
                        }
                      >
                        <Eye className="w-3.5 h-3.5 text-subtle shrink-0" />
                        <span>
                          {card.status === "draft"
                            ? "–"
                            : computeListingViews(card)}
                        </span>
                      </div>

                      {/* Status */}
                      <div className="inline-flex items-center gap-2 text-xs font-semibold text-bone/90">
                        <span
                          aria-hidden="true"
                          className={cn("w-2 h-2 rounded-full", statusInfo.dot)}
                        />
                        <span>{statusInfo.label}</span>
                      </div>
                    </div>

                    {/* Actions: Bearbeiten + Overflow Menu */}
                    <div className="flex items-center gap-2 justify-end pt-1 md:pt-0 border-t border-seam/50 md:border-0">
                      <button
                        type="button"
                        onClick={() => setManagingCard(card)}
                        className={cn(
                          BTN_SECONDARY,
                          "flex-1 md:flex-none px-4 min-h-[42px] bg-transparent border-seam-strong text-xs font-bold"
                        )}
                      >
                        Bearbeiten
                      </button>

                      <div className="relative">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(isMenuOpen ? null : card.id);
                          }}
                          aria-label={`Weitere Optionen für ${card.name}`}
                          aria-expanded={isMenuOpen}
                          className="w-[42px] h-[42px] rounded-full bg-night/70 hover:bg-anvil-hover border border-seam flex items-center justify-center text-muted hover:text-bone transition-colors cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {isMenuOpen && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="absolute right-0 mt-2 w-48 rounded-[18px] bg-night border border-seam-strong p-1.5 shadow-[0_18px_36px_rgba(10,6,18,0.65)] z-30"
                          >
                            {card.status !== "active" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateListingStatus(card.id, "active");
                                  setOpenMenuId(null);
                                  toast.success("Inserat ist jetzt online");
                                }}
                                className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-bone hover:bg-anvil flex items-center gap-2 cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-gold" />
                                <span>Online stellen</span>
                              </button>
                            )}
                            {card.status !== "sold" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateListingStatus(card.id, "sold");
                                  setOpenMenuId(null);
                                  toast.success("Als verkauft markiert");
                                }}
                                className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-bone hover:bg-anvil flex items-center gap-2 cursor-pointer"
                              >
                                <Tag className="w-3.5 h-3.5 text-trade" />
                                <span>Als verkauft markieren</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteListing(card.id);
                                setOpenMenuId(null);
                                toast.info("Inserat gelöscht");
                              }}
                              className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-error hover:bg-error/15 flex items-center gap-2 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Löschen</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Quick Manage Modal for "Bearbeiten" */}
      {managingCard && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Inserat verwalten"
            onClick={() => setManagingCard(null)}
            className={cn(MODAL_OVERLAY, "overlay-fade")}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={cn(MODAL_PANEL, "max-w-md p-6 space-y-5 panel-rise")}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-gold block">
                    Inserat verwalten
                  </span>
                  <h3 className="mf-h2 text-xl text-bone mt-0.5">
                    {managingCard.name}
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    {[managingCard.set, managingCard.cardNumber]
                      .filter(Boolean)
                      .join(" · ")}{" "}
                    · {formatEuroCompact(managingCard.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setManagingCard(null)}
                  className={BTN_CLOSE}
                  aria-label="Schließen"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {managingCard.status !== "active" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await updateListingStatus(managingCard.id, "active");
                      toast.success("Inserat veröffentlicht");
                      setManagingCard(null);
                    }}
                    className={cn(
                      BTN_PRIMARY,
                      "w-full min-h-[46px] text-sm inline-flex items-center justify-center gap-2"
                    )}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Online stellen</span>
                  </button>
                )}

                {managingCard.status !== "draft" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await updateListingStatus(managingCard.id, "draft");
                      toast.info("Als Entwurf pausiert");
                      setManagingCard(null);
                    }}
                    className={cn(
                      BTN_SECONDARY,
                      "w-full min-h-[46px] text-sm"
                    )}
                  >
                    Als Entwurf pausieren
                  </button>
                )}

                {managingCard.status !== "sold" && (
                  <button
                    type="button"
                    onClick={async () => {
                      await updateListingStatus(managingCard.id, "sold");
                      toast.success("Als verkauft markiert");
                      setManagingCard(null);
                    }}
                    className={cn(
                      BTN_SECONDARY,
                      "w-full min-h-[46px] text-sm"
                    )}
                  >
                    Als verkauft markieren
                  </button>
                )}

                <button
                  type="button"
                  onClick={async () => {
                    await deleteListing(managingCard.id);
                    toast.info("Inserat gelöscht");
                    setManagingCard(null);
                  }}
                  className={cn(
                    BTN_DANGER,
                    "w-full min-h-[46px] text-sm inline-flex items-center justify-center gap-2"
                  )}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Inserat löschen</span>
                </button>
              </div>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}
