"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ListingType } from "@/types";
import {
  Search,
  SlidersHorizontal,
  Plus,
  RotateCcw,
  X,
  ChevronDown,
  Languages,
  Gauge,
  Layers,
  LayoutGrid,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MODE_THEME,
  BTN_PRIMARY,
  BTN_SECONDARY,
  INPUT_BASE,
  type ModeKey,
} from "@/lib/design-system";
import { VerifiedSeal } from "@/components/ui/verified-seal";

interface MarketHubNavigationProps {
  activeMode: ListingType | "all" | "own_sell";
  counts: {
    sell: number;
    trade: number;
    looking_for: number;
    all: number;
  };
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedLanguage: string;
  onLanguageChange: (lang: string) => void;
  selectedCondition: string;
  onConditionChange: (cond: string) => void;
  onlyVerified: boolean;
  onVerifiedChange: (v: boolean) => void;
  onOpenCreate: () => void;
  viewMode?: "grid" | "deck";
  onViewModeChange?: (mode: "grid" | "deck") => void;
  onResetFilters: () => void;
}

const LANGUAGE_OPTIONS = [
  { value: "ALL", label: "Alle Sprachen" },
  { value: "DE", label: "Deutsch (DE)" },
  { value: "EN", label: "Englisch (EN)" },
  { value: "JP", label: "Japanisch (JP)" },
  { value: "CN", label: "Chinesisch (CN)" },
  { value: "KR", label: "Koreanisch (KR)" },
];

const CONDITION_OPTIONS = [
  { value: "ALL", label: "Alle Zustände" },
  { value: "Graded", label: "Graded" },
  { value: "NM", label: "Near Mint" },
  { value: "EX", label: "Excellent" },
  { value: "GD", label: "Good" },
  { value: "LP", label: "Light Played" },
  { value: "PL", label: "Played" },
  { value: "PO", label: "Poor" },
];

function FilterSelect({
  icon: Icon,
  value,
  onChange,
  options,
  ariaLabel,
  className,
}: {
  icon: typeof Languages;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  ariaLabel: string;
  className?: string;
}) {
  const isActive = value !== "ALL";
  return (
    <div className={cn("relative inline-flex items-center", className)}>
      <Icon
        aria-hidden="true"
        className={cn(
          "w-3.5 h-3.5 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2",
          isActive ? "text-bone" : "text-subtle"
        )}
      />
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ WebkitAppearance: "none", MozAppearance: "none", appearance: "none", backgroundImage: "none" }}
        className={cn(
          INPUT_BASE,
          "appearance-none bg-none pl-9 pr-8 py-2 text-xs font-semibold min-h-[44px] cursor-pointer",
          isActive && "border-bone/60 bg-anvil-hover"
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-anvil text-bone">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="w-3.5 h-3.5 text-subtle pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
      />
    </div>
  );
}

export function MarketHubNavigation({
  activeMode,
  counts,
  searchQuery,
  onSearchChange,
  selectedLanguage,
  onLanguageChange,
  selectedCondition,
  onConditionChange,
  onlyVerified,
  onVerifiedChange,
  onOpenCreate,
  viewMode = "grid",
  onViewModeChange,
  onResetFilters,
}: MarketHubNavigationProps) {
  const pathname = usePathname();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeFilterCount =
    (searchQuery.trim() !== "" ? 1 : 0) +
    (selectedLanguage !== "ALL" ? 1 : 0) +
    (selectedCondition !== "ALL" ? 1 : 0) +
    (onlyVerified ? 1 : 0);
  const hasActiveFilters = activeFilterCount > 0;

  const modeConfigs: Array<{ id: string; href: string; theme: (typeof MODE_THEME)[ModeKey]; count?: number }> = [
    { id: "own_sell", href: "/sell", theme: MODE_THEME.sell },
    { id: "sell", href: "/buy", theme: MODE_THEME.buy, count: counts.sell },
    { id: "trade", href: "/trade", theme: MODE_THEME.trade, count: counts.trade },
    { id: "looking_for", href: "/looking-for", theme: MODE_THEME.want, count: counts.looking_for },
  ];

  const createLabel =
    activeMode === "trade"
      ? "Tausch anbieten"
      : activeMode === "looking_for"
      ? "Gesuch aufgeben"
      : "Karte anbieten";

  const verifiedToggle = (fullWidth = false) => (
    <button
      type="button"
      onClick={() => onVerifiedChange(!onlyVerified)}
      aria-pressed={onlyVerified}
      className={cn(
        "px-3.5 py-2 rounded-none text-xs font-semibold border transition-colors flex items-center justify-center gap-2 min-h-[44px] cursor-pointer whitespace-nowrap",
        fullWidth && "w-full",
        onlyVerified
          ? "bg-anvil-hover border-bone text-bone"
          : "bg-night border-seam-strong/80 text-bone/85 hover:text-bone hover:border-bone/60"
      )}
    >
      <VerifiedSeal level={onlyVerified ? 1 : 0} size={16} />
      <span>{fullWidth ? "Nur verifizierte Sammler (ab 3 Deals)" : "Verifiziert"}</span>
    </button>
  );

  return (
    <div className="space-y-3 mb-8">
      {/* 1. PILLAR HUB BAR (Hairline-divided cells + single Ember CTA) */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-stretch justify-between gap-3">
        <nav
          aria-label="Marktplatz-Bereiche"
          className="grid grid-cols-4 lg:flex lg:items-stretch border border-seam divide-x divide-seam bg-anvil"
        >
          {modeConfigs.map((m) => {
            const isActive = pathname === m.href || activeMode === m.id;
            const Icon = m.theme.icon;
            return (
              <Link
                key={m.id}
                href={m.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2.5 text-[11px] sm:text-xs font-semibold transition-colors min-h-[48px] sm:min-h-[46px] whitespace-nowrap",
                  isActive
                    ? "bg-night text-bone"
                    : "text-muted hover:text-bone hover:bg-anvil-hover"
                )}
              >
                <Icon className={cn("w-4 h-4 shrink-0", isActive ? m.theme.text : "text-subtle")} />
                <span>{m.theme.label}</span>
                {m.count !== undefined && (
                  <span className="hidden sm:inline-flex font-mono text-[10px] font-medium px-1.5 py-0.5 bg-anvil border border-seam text-muted tabular-nums">
                    {m.count}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={cn("absolute inset-x-0 bottom-0 h-[2px]", m.theme.fill)}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 justify-end">
          {onViewModeChange && (
            <div
              className="flex md:hidden items-stretch bg-anvil border border-seam divide-x divide-seam"
              role="group"
              aria-label="Ansicht"
            >
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "px-3 text-xs font-semibold transition-colors min-h-[44px] flex items-center gap-1.5 cursor-pointer",
                  viewMode === "grid" ? "bg-night text-bone" : "text-subtle"
                )}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Liste
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("deck")}
                aria-pressed={viewMode === "deck"}
                className={cn(
                  "px-3 text-xs font-semibold transition-colors min-h-[44px] flex items-center gap-1.5 cursor-pointer",
                  viewMode === "deck" ? "bg-night text-bone" : "text-subtle"
                )}
              >
                <Layers className="w-3.5 h-3.5" />
                Stapel
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenCreate}
            className={cn(
              BTN_PRIMARY,
              "flex-1 md:flex-none px-5 py-2.5 text-xs uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[46px] whitespace-nowrap"
            )}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>{createLabel}</span>
          </button>
        </div>
      </div>

      {/* 2. SUCHE & FILTER (Anvil Container · Night Inputs · 1px Seam) */}
      <div className="p-3 bg-anvil border border-seam space-y-2.5">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="search"
              aria-label="Karten suchen"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Karte, Set oder Nummer suchen …"
              className={cn(
                INPUT_BASE,
                "pl-10 pr-12 py-2.5 text-sm min-h-[44px] [&::-webkit-search-cancel-button]:hidden"
              )}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Suche leeren"
                onClick={() => onSearchChange("")}
                className="absolute right-0 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-subtle hover:text-bone cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Desktop Filters */}
          <div className="hidden md:flex items-center gap-2">
            <FilterSelect
              icon={Languages}
              ariaLabel="Sprache filtern"
              value={selectedLanguage}
              onChange={onLanguageChange}
              options={LANGUAGE_OPTIONS}
            />
            <FilterSelect
              icon={Gauge}
              ariaLabel="Zustand filtern"
              value={selectedCondition}
              onChange={onConditionChange}
              options={CONDITION_OPTIONS}
            />
            {verifiedToggle()}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className={cn(
                  BTN_SECONDARY,
                  "min-w-[44px] min-h-[44px] bg-night flex items-center justify-center"
                )}
                title="Filter zurücksetzen"
                aria-label="Filter zurücksetzen"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Mobile Filter Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
              aria-expanded={mobileFilterOpen}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-none border text-xs font-semibold min-h-[44px] transition-colors cursor-pointer",
                hasActiveFilters || mobileFilterOpen
                  ? "bg-anvil-hover border-bone/60 text-bone"
                  : "bg-night border-seam text-muted"
              )}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filter</span>
              {hasActiveFilters && (
                <span className="min-w-[18px] h-[18px] px-1 bg-bone text-night font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={cn("w-3.5 h-3.5 transition-transform", mobileFilterOpen && "rotate-180")}
              />
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className={cn(BTN_SECONDARY, "px-3.5 py-2.5 bg-night text-xs min-h-[44px]")}
              >
                Zurücksetzen
              </button>
            )}
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="md:hidden pt-2.5 border-t border-seam space-y-2 panel-rise">
            <div className="grid grid-cols-2 gap-2">
              <FilterSelect
                icon={Languages}
                ariaLabel="Sprache filtern"
                value={selectedLanguage}
                onChange={onLanguageChange}
                options={LANGUAGE_OPTIONS}
                className="w-full"
              />
              <FilterSelect
                icon={Gauge}
                ariaLabel="Zustand filtern"
                value={selectedCondition}
                onChange={onConditionChange}
                options={CONDITION_OPTIONS}
                className="w-full"
              />
            </div>
            {verifiedToggle(true)}
          </div>
        )}
      </div>
    </div>
  );
}
