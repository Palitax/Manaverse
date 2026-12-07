import type { ComponentType } from "react";
import type { CardCondition, ListingType } from "@/types";
import {
  SellPillarIcon,
  BuyPillarIcon,
  TradePillarIcon,
  SeekPillarIcon,
  type BrandIconProps,
} from "@/components/brand/manaforge-brand";

/**
 * ==============================================================================
 * MANAFORGE BRAND KIT v1.0 — DESIGN SYSTEM & PILLAR TOKENS
 * ==============================================================================
 * Core Rules:
 *   - Ember (#E9703E) is for primary Calls to Action ONLY (text: Night #0F0E15).
 *   - Pillar facet colors ONLY tag Sell / Buy / Trade / Seek:
 *       01 // VERKAUFEN  (sell)  → #E8B15C (oklch(0.78 0.12 80))
 *       02 // KAUFEN     (buy)   → #5CC2E4 (oklch(0.78 0.12 230))
 *       03 // TAUSCHEN   (trade) → #B6A2F2 (oklch(0.78 0.12 300))
 *       04 // GESUCHT    (want)  → #74D39A (oklch(0.78 0.12 155))
 *   - Sharp corners (radius 0), 1px hairline seam borders (#33303D), no shadows, no glow.
 */

export type ModeKey = "sell" | "buy" | "trade" | "want";

export interface ModeTheme {
  key: ModeKey;
  /** Nummerierung laut Brand Kit (01–04) */
  num: string;
  /** Bereichs-Name in der Navigation */
  label: string;
  /** Kurzes Typ-Label auf Karten & Badges */
  badge: string;
  /** Exakter Hex-Wert der Facette */
  hex: string;
  /** Discord-Embed Dezimalfarbe (tokens/discord-embed-colors.json) */
  discordColor: number;
  /** Maßgeschneidertes 24px Brand-Kit Pillar-Icon */
  icon: ComponentType<BrandIconProps>;
  /** Facetten-Text (Preise, Kennzahlen, Pillar-Tags) */
  text: string;
  /** Dezenter Facetten-Text für Eyebrows */
  textSoft: string;
  /** Quadratischer Facetten-Indikator */
  dot: string;
  /** Aktiv-Tab / gefüllter Facetten-Tag (Text in Night für hohen Kontrast) */
  solid: string;
  /** Facetten-Tag mit 1px Rahmen (auf Anvil/Night) */
  soft: string;
  /** Facetten-Rahmen */
  border: string;
  /** Fokus-Rahmen für Eingabefelder */
  focus: string;
  /** Fortschrittsbalken / Facetten-Streifen */
  fill: string;
  /** Native Checkbox/Radio-Akzent */
  accent: string;
  /** Keine Schatten laut Brand Kit */
  shadow: string;
}

export const MODE_THEME: Record<ModeKey, ModeTheme> = {
  sell: {
    key: "sell",
    num: "01",
    label: "Verkaufen",
    badge: "Verkauf",
    hex: "#E8B15C",
    discordColor: 15249756,
    icon: SellPillarIcon,
    text: "text-sell",
    textSoft: "text-sell",
    dot: "bg-sell",
    solid: "bg-sell text-night hover:bg-sell/90",
    soft: "bg-sell/10 border-sell/45 text-sell hover:bg-sell/15",
    border: "border-sell/50",
    focus: "focus:border-bone",
    fill: "bg-sell",
    accent: "accent-bone",
    shadow: "",
  },
  buy: {
    key: "buy",
    num: "02",
    label: "Kaufen",
    badge: "Sofortkauf",
    hex: "#5CC2E4",
    discordColor: 6079204,
    icon: BuyPillarIcon,
    text: "text-buy",
    textSoft: "text-buy",
    dot: "bg-buy",
    solid: "bg-buy text-night hover:bg-buy/90",
    soft: "bg-buy/10 border-buy/45 text-buy hover:bg-buy/15",
    border: "border-buy/50",
    focus: "focus:border-bone",
    fill: "bg-buy",
    accent: "accent-bone",
    shadow: "",
  },
  trade: {
    key: "trade",
    num: "03",
    label: "Tauschen",
    badge: "Tausch",
    hex: "#B6A2F2",
    discordColor: 11969266,
    icon: TradePillarIcon,
    text: "text-trade",
    textSoft: "text-trade",
    dot: "bg-trade",
    solid: "bg-trade text-night hover:bg-trade/90",
    soft: "bg-trade/10 border-trade/45 text-trade hover:bg-trade/15",
    border: "border-trade/50",
    focus: "focus:border-bone",
    fill: "bg-trade",
    accent: "accent-bone",
    shadow: "",
  },
  want: {
    key: "want",
    num: "04",
    label: "Gesucht",
    badge: "Gesuch",
    hex: "#74D39A",
    discordColor: 7656346,
    icon: SeekPillarIcon,
    text: "text-seek",
    textSoft: "text-seek",
    dot: "bg-seek",
    solid: "bg-seek text-night hover:bg-seek/90",
    soft: "bg-seek/10 border-seek/45 text-seek hover:bg-seek/15",
    border: "border-seek/50",
    focus: "focus:border-bone",
    fill: "bg-seek",
    accent: "accent-bone",
    shadow: "",
  },
};

/** Facette eines Inserats, so wie es andere Sammler im Marktplatz sehen. */
export function listingTheme(type: ListingType): ModeTheme {
  if (type === "trade") return MODE_THEME.trade;
  if (type === "looking_for") return MODE_THEME.want;
  return MODE_THEME.buy;
}

/** Facette des Erstellungs-Assistenten (Verkaufen = eigene Vitrine). */
export function studioTheme(type: ListingType): ModeTheme {
  if (type === "trade") return MODE_THEME.trade;
  if (type === "looking_for") return MODE_THEME.want;
  return MODE_THEME.sell;
}

export function listingTypeLabel(type: string): string {
  if (type === "trade") return "Tausch";
  if (type === "looking_for") return "Gesuch";
  if (type === "bulk") return "Ankauf";
  return "Verkauf";
}

/* ==============================================================================
   BRAND KIT v1.0 COMPONENT PRIMITIVES (Radius 0 · Hairlines · No Shadows)
   ============================================================================== */

/** Primärer Call-to-Action — Ember (#E9703E) mit Night (#0F0E15) Text (Brand Kit Regel) */
export const BTN_PRIMARY =
  "bg-ember hover:bg-ember-hover text-night font-bold rounded-none border border-ember transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed";

/** Sekundärer Button — transparent auf Night/Anvil mit 1px Seam-Border */
export const BTN_SECONDARY =
  "bg-transparent hover:bg-anvil-hover border border-seam hover:border-seam-strong text-bone font-semibold rounded-none transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed";

/** Destruktiver Button — Error (#E5534B) */
export const BTN_DANGER =
  "bg-error/10 hover:bg-error/20 border border-error/50 text-error font-bold rounded-none transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed";

/** Standard-Eingabefeld — Night-Basis in Anvil-Containern, 1px Seam-Border, 0px Radius */
export const INPUT_BASE =
  "w-full bg-night border border-seam focus:border-bone rounded-none text-bone placeholder:text-subtle outline-none transition-colors";

/** Icon-Schließen-Button für Modals (44×44 Touch-Target, 0px Radius) */
export const BTN_CLOSE =
  "inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-none bg-night hover:bg-anvil-hover border border-seam hover:border-seam-strong text-muted hover:text-bone transition-colors cursor-pointer";

/** Modal-Overlay & Container (scharfe 0px Kanten, Anvil-Surface, 1px Seam) */
export const MODAL_OVERLAY =
  "fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-night/85";
export const MODAL_PANEL =
  "relative w-full max-h-[92dvh] overflow-y-auto rounded-none bg-anvil border-t sm:border border-seam";

/** Mono-Datenlabel (12px, +0.08em, Uppercase) */
export const LABEL_MONO =
  "font-mono text-[11px] sm:text-xs font-medium uppercase tracking-[0.08em] text-muted";

/* ==============================================================================
   KARTENZUSTÄNDE
   ============================================================================== */

export const CONDITION_LABELS: Record<CardCondition, string> = {
  Graded: "Graded",
  NM: "Near Mint",
  EX: "Excellent",
  GD: "Good",
  LP: "Light Played",
  PL: "Played",
  PO: "Poor",
  Egal: "Beliebig",
};

/** Verifizierter Sammler = manuell verifiziert oder mindestens 3 abgeschlossene Deals */
export function isVerifiedCollector(user?: { verified?: boolean; dealsCount?: number } | null): boolean {
  if (!user) return false;
  return Boolean(user.verified) || (user.dealsCount || 0) >= 3;
}

const EURO_FORMATTER = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatEuro(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "VB";
  return EURO_FORMATTER.format(value);
}

/** Formatiert Such-Budgets sauber mit €-Einheit (z. B. "129" -> "129,00 €", "80-120" -> "80-120 €"). */
export function formatBudget(
  priceRange: string | undefined | null,
  price: number | undefined | null
): string {
  const raw = priceRange?.trim();
  if (raw) {
    const normalized = raw.replace(/\s+/g, "").replace(",", ".");
    if (/^\d+(\.\d{1,2})?$/.test(normalized)) {
      return formatEuro(Number(normalized));
    }
    if (/\d/.test(raw) && !/[€$]|eur/i.test(raw)) {
      return `${raw} €`;
    }
    return raw;
  }
  if (price !== undefined && price !== null && !Number.isNaN(price)) {
    return formatEuro(price);
  }
  return "VB";
}
