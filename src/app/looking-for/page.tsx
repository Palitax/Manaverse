"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useStore } from "@/lib/store";
import type {
  CardCondition,
  CardLanguage,
  CardListing,
  PokemonApiCard,
} from "@/types";
import { CollapsibleHeroBanner } from "@/components/market/collapsible-hero";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import { BountyMatchModal } from "@/components/cards/bounty-match-modal";
import { PokemonSearchInput } from "@/components/forms/pokemon-search-input";
import { MarketEmptyState } from "@/components/market/page-shell";
import {
  CircularFlagBadge,
  getLanguageCode,
} from "@/components/ui/language-tag";
import { ForgeCta, SwirlMark, ManaCardsWordmark } from "@/components/brand/manaforge-brand";
import { Portal } from "@/components/ui/portal";
import { toast } from "@/components/ui/toast";
import {
  MODE_THEME,
  CONDITION_LABELS,
  BTN_PRIMARY,
  BTN_CLOSE,
  MODAL_OVERLAY,
  MODAL_PANEL,
  formatBudget,
} from "@/lib/design-system";
import { ChevronDown, Plus, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "budget_desc" | "budget_asc";

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return "gerade eben";
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return mins <= 1 ? "gerade eben" : `vor ${mins} Min.`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `vor ${hours} Std.`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "gestern";
  return `vor ${days} Tagen`;
}

function extractNumericBudget(card: CardListing): number {
  if (typeof card.price === "number" && !Number.isNaN(card.price)) {
    return card.price;
  }
  const match = card.priceRange?.replace(/\./g, "").match(/\d+/);
  return match ? Number(match[0]) : 0;
}

interface WantFormProps {
  cardName: string;
  setCardName: (v: string) => void;
  selectedSet: string;
  setSelectedSet: (v: string) => void;
  selectedNumber: string;
  setSelectedNumber: (v: string) => void;
  selectedPhoto: string;
  setSelectedPhoto: (v: string) => void;
  language: CardLanguage;
  setLanguage: (v: CardLanguage) => void;
  condition: CardCondition;
  setCondition: (v: CardCondition) => void;
  maxBudget: string;
  setMaxBudget: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  collapsiblePreview?: boolean;
}

function WantFormFields({
  cardName,
  setCardName,
  setSelectedSet,
  setSelectedNumber,
  selectedPhoto,
  setSelectedPhoto,
  language,
  setLanguage,
  condition,
  setCondition,
  maxBudget,
  setMaxBudget,
  notes,
  setNotes,
  isSubmitting,
  onSubmit,
  collapsiblePreview = false,
}: WantFormProps) {
  const handleSelectSuggestion = (card: PokemonApiCard) => {
    setCardName(card.name);
    setSelectedSet(card.set?.name || "");
    setSelectedNumber(card.number || "");
    setSelectedPhoto(card.images?.large || card.images?.small || "");
    if (card.language) {
      setLanguage(card.language);
    }
  };

  const previewTitle = cardName.trim() || "Glurak VSTAR";
  const previewLang = getLanguageCode(language);
  const previewCond =
    condition === "Graded"
      ? "Graded"
      : condition === "Egal"
      ? "Beliebig"
      : `ab ${CONDITION_LABELS[condition] || condition}`;
  const previewBudget = maxBudget.trim() ? `${maxBudget.trim()} €` : "60 €";

  const previewCard = (
    <div className="rounded-[18px] bg-night border border-seam/70 p-3.5 space-y-2.5">
      <div className="flex items-center gap-2">
        <SwirlMark size={20} variant="light" />
        <ManaCardsWordmark className="text-xs font-extrabold text-bone" />
      </div>
      <div className="rounded-[14px] bg-anvil/90 p-2.5 flex items-center gap-3">
        <img
          src={selectedPhoto || "/redesign/card-charizard-vstar.png"}
          alt=""
          aria-hidden="true"
          className="w-10 h-14 object-cover rounded-md shrink-0 bg-night"
        />
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-bone truncate">
            Gesucht: {previewTitle} ({previewLang})
          </p>
          <p className="text-[11.5px] text-muted mt-0.5 truncate">
            {previewCond}, bis {previewBudget}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="want-card-input"
          className="block text-xs font-bold text-bone/90"
        >
          Karte
        </label>
        <PokemonSearchInput
          value={cardName}
          onChange={(v) => {
            setCardName(v);
            if (!v.trim()) {
              setSelectedSet("");
              setSelectedNumber("");
              setSelectedPhoto("");
            }
          }}
          onSelectCard={handleSelectSuggestion}
          language={language}
          keepCleanNameOnSelect
          placeholder="z. B. Glurak ex 134/108"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="want-lang"
            className="block text-xs font-bold text-bone/90"
          >
            Sprache
          </label>
          <div className="relative">
            <select
              id="want-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value as CardLanguage)}
              className="w-full min-h-[44px] appearance-none pl-3.5 pr-8 rounded-full bg-night border border-seam focus:border-bone text-xs font-semibold text-bone outline-none cursor-pointer"
            >
              <option value="DE">Deutsch (DE)</option>
              <option value="EN">Englisch (EN)</option>
              <option value="JP">Japanisch (JP)</option>
              <option value="KR">Koreanisch (KR)</option>
              <option value="CN">Chinesisch (CN)</option>
              <option value="Egal">Beliebig</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="w-4 h-4 text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="want-condition"
            className="block text-xs font-bold text-bone/90"
          >
            Mindestzustand
          </label>
          <div className="relative">
            <select
              id="want-condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as CardCondition)}
              className="w-full min-h-[44px] appearance-none pl-3.5 pr-8 rounded-full bg-night border border-seam focus:border-bone text-xs font-semibold text-bone outline-none cursor-pointer"
            >
              <option value="NM">Near Mint</option>
              <option value="EX">Excellent</option>
              <option value="GD">Good</option>
              <option value="LP">Light Played</option>
              <option value="Graded">Graded / Slab</option>
              <option value="Egal">Beliebig</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="w-4 h-4 text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="want-budget"
          className="block text-xs font-bold text-bone/90"
        >
          Maximalbudget
        </label>
        <div className="relative">
          <input
            id="want-budget"
            type="number"
            min={1}
            step="1"
            required
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="60"
            className="w-full min-h-[44px] pl-4 pr-10 rounded-full bg-night border border-seam focus:border-bone text-sm font-semibold text-bone placeholder:text-subtle outline-none tabular-nums"
          />
          <span
            aria-hidden="true"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-muted"
          >
            €
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="want-notes"
          className="block text-xs font-bold text-bone/90"
        >
          Notiz (optional)
        </label>
        <textarea
          id="want-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Zum Beispiel: nur mit Rückseiten-Foto"
          className="w-full p-3.5 rounded-[18px] bg-night border border-seam focus:border-bone text-xs sm:text-sm text-bone placeholder:text-subtle outline-none resize-none"
        />
      </div>

      <ForgeCta
        type="submit"
        disabled={isSubmitting}
        className="w-full min-h-[48px]"
      >
        {isSubmitting ? "Wird gepostet …" : "Gesuch posten"}
      </ForgeCta>

      {collapsiblePreview ? (
        <details className="rounded-[18px] bg-night/50 border border-seam/70 p-3">
          <summary className="text-xs font-bold text-muted cursor-pointer list-none flex items-center justify-between min-h-[32px]">
            <span>Discord-Vorschau (#gesucht) anzeigen</span>
            <ChevronDown className="w-4 h-4" />
          </summary>
          <div className="pt-3">{previewCard}</div>
        </details>
      ) : (
        <div className="space-y-2 pt-2">
          <p className="text-xs font-bold text-muted">
            So erscheint es in #gesucht
          </p>
          {previewCard}
        </div>
      )}
    </form>
  );
}

export default function LookingForPage() {
  const { listings, currentUser, openAuthModal, addListing } = useStore();

  const [selectedLanguage, setSelectedLanguage] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortKey>("newest");
  const [matchingCard, setMatchingCard] = useState<CardListing | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);

  // Single shared form state (mounted once: aside on desktop, sheet on mobile)
  const [cardName, setCardName] = useState("");
  const [selectedSet, setSelectedSet] = useState("");
  const [selectedNumber, setSelectedNumber] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState("");
  const [language, setLanguage] = useState<CardLanguage>("DE");
  const [condition, setCondition] = useState<CardCondition>("NM");
  const [maxBudget, setMaxBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const lookingForListings = useMemo(
    () =>
      listings.filter((l) => l.type === "looking_for" && l.status === "active"),
    [listings]
  );

  const filteredListings = useMemo(() => {
    const base = lookingForListings.filter((card) => {
      if (selectedLanguage !== "ALL" && card.language !== selectedLanguage) {
        return false;
      }
      return true;
    });

    if (sortBy === "budget_desc") {
      return [...base].sort(
        (a, b) => extractNumericBudget(b) - extractNumericBudget(a)
      );
    }
    if (sortBy === "budget_asc") {
      return [...base].sort(
        (a, b) => extractNumericBudget(a) - extractNumericBudget(b)
      );
    }
    return [...base].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [lookingForListings, selectedLanguage, sortBy]);

  const handleHeroCta = () => {
    if (!isDesktop) {
      setMobileSheetOpen(true);
      return;
    }
    const formEl = document.getElementById("want-form-aside");
    formEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      formEl?.querySelector<HTMLInputElement>("input")?.focus();
    }, 300);
  };

  const handleSubmitWant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal("register");
      return;
    }
    if (!cardName.trim()) {
      toast.error("Bitte gib den Namen deiner gesuchten Karte ein.");
      return;
    }
    const budgetNum = Number(maxBudget.replace(",", "."));
    if (!budgetNum || budgetNum <= 0) {
      toast.error("Bitte gib ein gültiges Maximalbudget ein.");
      return;
    }

    setIsSubmitting(true);
    try {
      await addListing({
        type: "looking_for",
        name: cardName.trim(),
        set: selectedSet || undefined,
        cardNumber: selectedNumber || undefined,
        language,
        condition,
        photos: selectedPhoto ? [selectedPhoto] : [],
        description: notes.trim(),
        price: budgetNum,
        priceRange: String(budgetNum),
        allowOffers: true,
        postToDiscord: true,
        showDiscordName: true,
      });

      toast.success(
        "Gesuch veröffentlicht",
        `${cardName.trim()} ist jetzt live in den offenen Gesuchen und in #gesucht.`
      );
      setCardName("");
      setSelectedSet("");
      setSelectedNumber("");
      setSelectedPhoto("");
      setMaxBudget("");
      setNotes("");
      setMobileSheetOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeCountLabel = `${lookingForListings.length} ${
    lookingForListings.length === 1 ? "offenes Gesuch" : "offene Gesuche"
  }`;

  const formProps: WantFormProps = {
    cardName,
    setCardName,
    selectedSet,
    setSelectedSet,
    selectedNumber,
    setSelectedNumber,
    selectedPhoto,
    setSelectedPhoto,
    language,
    setLanguage,
    condition,
    setCondition,
    maxBudget,
    setMaxBudget,
    notes,
    setNotes,
    isSubmitting,
    onSubmit: handleSubmitWant,
  };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-24 lg:pb-12 space-y-6">
      {/* 1. Collapsible Plum/Coral Hero Banner (Page 29) */}
      <CollapsibleHeroBanner
        storageKey="mf-hero:seek"
        surfaceClass="mf-card-seek mf-grain"
        backdrop="seek"
        title="Gesuchte Karten"
        collapsedHint={activeCountLabel}
        collapsedCta={
          <ForgeCta compact onClick={handleHeroCta}>
            Gesuch aufgeben
          </ForgeCta>
        }
        eyebrow={
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-seam text-bone text-xs font-bold">
            <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
            <span>{activeCountLabel}</span>
          </span>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Copy & Forge CTA */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-5 pr-12 sm:pr-0">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-night border border-seam text-bone text-xs font-bold">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-gold" />
              <span>{activeCountLabel}</span>
            </span>

            <h1 className="mf-display text-[clamp(36px,4.8vw,54px)] text-bone leading-[1.02]">
              Gesuchte Karten
            </h1>

            <p className="text-[15.5px] sm:text-[17px] text-muted max-w-[490px] leading-[1.5]">
              Fehlt dir eine Karte fürs Set? Schreib ein Gesuch mit
              Maximalbudget. Es landet live im Discord-Kanal #gesucht.
            </p>

            <div className="pt-1">
              <ForgeCta onClick={handleHeroCta}>Gesuch aufgeben</ForgeCta>
            </div>
          </div>

          {/* Right Visual: Tilted Cream Wanted Card + Floating #gesucht Reply */}
          <div
            aria-hidden="true"
            className="lg:col-span-6 flex items-center justify-center lg:justify-end pt-2 select-none"
          >
            <div className="relative flex items-center gap-3 sm:gap-4">
              <div className="w-[155px] sm:w-[178px] -rotate-[4deg] rounded-[22px] bg-night border border-seam-strong text-bone p-3 shadow-[0_20px_38px_rgba(0,0,0,0.48)]">
                <p className="text-center font-extrabold text-[17px] tracking-[-0.02em] text-bone mb-2">
                  Gesucht
                </p>
                <img
                  src="/redesign/card-charizard-vstar.png"
                  alt=""
                  width={220}
                  height={308}
                  className="w-full h-auto rounded-lg"
                />
                <p className="text-center font-extrabold text-[13px] text-gold-hover mt-2 tabular-nums">
                  bis 60 €
                </p>
              </div>

              <div className="rounded-[18px] bg-night border border-seam p-3.5 sm:p-4 shadow-[0_18px_36px_rgba(0,0,0,0.42)] max-w-[200px]">
                <p className="text-xs font-extrabold text-bone mb-2">
                  <span className="text-gold">#</span>gesucht
                </p>
                <div className="rounded-xl bg-anvil border border-seam px-3 py-2 text-[11.5px] text-muted leading-snug">
                  Hab ich doppelt! Schreib mir.
                </div>
              </div>
            </div>
          </div>
        </div>
      </CollapsibleHeroBanner>

      {/* 2. 2-Column Main Area: 8-Col Open Wants List + 4-Col Sticky Form (Page 29) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Offene Gesuche */}
        <section
          aria-labelledby="open-wants-heading"
          className="lg:col-span-8 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h2
              id="open-wants-heading"
              className="mf-h2 text-[24px] sm:text-[28px] text-bone"
            >
              Offene Gesuche
            </h2>

            <div className="flex flex-wrap items-end gap-2.5">
              <div className="space-y-1">
                <label
                  htmlFor="wants-filter-lang"
                  className="block text-[11.5px] font-semibold text-muted pl-1"
                >
                  Sprache
                </label>
                <div className="relative">
                  <select
                    id="wants-filter-lang"
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    className="min-h-[42px] appearance-none pl-4 pr-9 rounded-full bg-anvil border border-seam focus:border-bone text-xs font-semibold text-bone outline-none cursor-pointer"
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
                    className="w-4 h-4 text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="wants-filter-sort"
                  className="block text-[11.5px] font-semibold text-muted pl-1"
                >
                  Sortieren
                </label>
                <div className="relative">
                  <select
                    id="wants-filter-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className="min-h-[42px] appearance-none pl-4 pr-9 rounded-full bg-anvil border border-seam focus:border-bone text-xs font-semibold text-bone outline-none cursor-pointer"
                  >
                    <option value="newest">Neueste zuerst</option>
                    <option value="budget_desc">Höchstes Budget</option>
                    <option value="budget_asc">Niedrigstes Budget</option>
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="w-4 h-4 text-muted absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {filteredListings.length === 0 ? (
            <MarketEmptyState
              theme={MODE_THEME.want}
              title={
                lookingForListings.length === 0
                  ? "Aktuell keine Gesuche"
                  : "Keine passenden Gesuche"
              }
              description={
                lookingForListings.length === 0
                  ? "Erstelle das erste Gesuch und zeige der Community, welche Karte dir noch fehlt."
                  : "Für deine Filter gibt es keine offenen Gesuche."
              }
              primaryLabel="Gesuch aufgeben"
              onPrimary={handleHeroCta}
              secondaryLabel={
                selectedLanguage !== "ALL" ? "Filter zurücksetzen" : undefined
              }
              onSecondary={() => setSelectedLanguage("ALL")}
            />
          ) : (
            <ul className="space-y-3">
              {filteredListings.map((card) => {
                const condLabel =
                  card.condition === "Graded"
                    ? "Graded"
                    : card.condition === "Egal"
                    ? "Beliebig"
                    : `ab ${
                        CONDITION_LABELS[card.condition as CardCondition] ||
                        card.condition
                      }`;
                const setMeta = [card.set, card.cardNumber]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <li
                    key={card.id}
                    className="mf-lift rounded-[28px] bg-anvil border border-seam/70 hover:border-seam-strong p-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Card Thumb + Title + Flag + Condition */}
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="w-[54px] h-[74px] rounded-[11px] bg-night border border-seam/80 overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                          {card.photos?.[0] ? (
                            <img
                              src={card.photos[0]}
                              alt={card.name}
                              loading="lazy"
                              className="w-full h-full object-contain rounded-[8px]"
                            />
                          ) : (
                            <Search className="w-4 h-4 text-subtle" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display font-extrabold text-[16.5px] text-bone leading-snug truncate">
                            {card.name}
                          </h3>
                          {setMeta && (
                            <p className="text-xs text-muted truncate mt-0.5">
                              {setMeta}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <CircularFlagBadge lang={card.language} size="sm" />
                            <span className="px-2.5 py-0.5 rounded-full bg-anvil-hover border border-seam text-bone/90 text-[11px] font-bold">
                              {condLabel}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Budget + Seeker + Action */}
                      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-4 sm:gap-6 pt-2.5 sm:pt-0 border-t border-seam/50 sm:border-0">
                        <div className="min-w-[84px]">
                          <span className="block text-[11px] text-subtle font-medium">
                            Budget bis
                          </span>
                          <span className="font-display font-extrabold text-[19px] text-bone tabular-nums leading-tight">
                            {formatBudget(card.priceRange, card.price)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5 min-w-[125px]">
                          <HoloAvatarFrame
                            avatarUrl={card.user.avatarUrl}
                            username={card.user.username}
                            role={card.user.role}
                            frame={card.user.avatarFrame}
                            verified={card.user.verified}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-bone truncate max-w-[110px]">
                              {card.user.username}
                            </p>
                            <p className="text-[11px] text-subtle">
                              {formatRelativeTime(card.createdAt)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setMatchingCard(card)}
                          className={cn(
                            BTN_PRIMARY,
                            "px-5 min-h-[42px] text-[13px] font-extrabold whitespace-nowrap shrink-0"
                          )}
                        >
                          Ich hab sie
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Right Column (Desktop >= 1024px): Sticky "Gesuch aufgeben" Panel */}
        {isDesktop && (
          <aside
            id="want-form-aside"
            aria-labelledby="want-form-heading"
            className="lg:col-span-4 lg:sticky lg:top-24 rounded-[32px] bg-anvil border border-seam/70 p-6 space-y-5"
          >
            <h2
              id="want-form-heading"
              className="mf-h2 text-[24px] text-bone leading-tight"
            >
              Gesuch aufgeben
            </h2>
            <WantFormFields {...formProps} />
          </aside>
        )}
      </div>

      {/* Mobile Extralocke: Sticky Bottom Trigger Bar above Mobile Nav */}
      {!isDesktop && (
        <div className="lg:hidden fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-40 px-4 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <ForgeCta
              onClick={() => setMobileSheetOpen(true)}
              className="w-full min-h-[48px] shadow-[0_14px_30px_rgba(10,6,18,0.65)]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Gesuch aufgeben</span>
              </span>
            </ForgeCta>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet for "Gesuch aufgeben" */}
      {!isDesktop && mobileSheetOpen && (
        <Portal>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Gesuch aufgeben"
            onClick={() => setMobileSheetOpen(false)}
            className={cn(MODAL_OVERLAY, "overlay-fade")}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className={cn(MODAL_PANEL, "max-w-lg p-5 sm:p-6 space-y-5 panel-rise")}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="mf-h2 text-xl text-bone">Gesuch aufgeben</h2>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className={BTN_CLOSE}
                  aria-label="Schließen"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <WantFormFields {...formProps} collapsiblePreview />
            </div>
          </div>
        </Portal>
      )}

      <BountyMatchModal
        listing={matchingCard}
        isOpen={Boolean(matchingCard)}
        onClose={() => setMatchingCard(null)}
      />
    </div>
  );
}
