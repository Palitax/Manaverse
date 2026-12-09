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
 * MANAFORGE REDESIGN v2.0 — DESIGN SYSTEM & PILLAR TOKENS
 * ==============================================================================
 * Core Rules:
 *   - Canvas: Deep Aubergine-Obsidian (#1D1425), Surfaces: Anvil (#261B31), Seam (#3C2E4C)
 *   - Ink & Light Pill CTAs: Warm Cream (#F7EBDD), Accent Gold (#F1C367)
 *   - 4 Pillar Facet Worlds:
 *       01 // VERKAUFEN  (sell)  → Gold/Amber (#F1C367) · .mf-card-sell (dark ink)
 *       02 // KAUFEN     (buy)   → Cobalt/Periwinkle (#8EA0FF) · .mf-card-buy (cream ink)
 *       03 // TAUSCHEN   (trade) → Mint/Sage (#7AD3B8) · .mf-card-trade (dark ink)
 *       04 // GESUCHT    (want)  → Plum/Coral (#E5806E) · .mf-card-seek (cream ink)
 */

export type ModeKey = "sell" | "buy" | "trade" | "want";

export interface ModeTheme {
  key: ModeKey;
  /** Nummerierung (01–04) */
  num: string;
  /** Bereichs-Name in der Navigation */
  label: string;
  /** Kurzes Typ-Label auf Karten & Badges */
  badge: string;
  /** Exakter Hex-Wert der Facette */
  hex: string;
  /** Discord-Embed Dezimalfarbe */
  discordColor: number;
  /** Zugehörige Verlaufsklasse aus globals.css */
  surfaceClass: string;
  /** Kontrastsichere Textfarbe auf der Verlaufsfläche */
  onGradientInk: "text-night" | "text-bone";
  /** Maßgeschneidertes 24px Pillar-Icon */
  icon: ComponentType<BrandIconProps>;
  /** Facetten-Text (Preise, Kennzahlen, Pillar-Tags) */
  text: string;
  /** Dezenter Facetten-Text für Eyebrows */
  textSoft: string;
  /** Facetten-Indikator */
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
  /** Schatten-Token */
  shadow: string;
}

export const MODE_THEME: Record<ModeKey, ModeTheme> = {
  sell: {
    key: "sell",
    num: "01",
    label: "Verkaufen",
    badge: "Verkauf",
    hex: "#F1C367",
    discordColor: 15844199,
    surfaceClass: "mf-card-sell",
    onGradientInk: "text-night",
    icon: SellPillarIcon,
    text: "text-sell",
    textSoft: "text-sell",
    dot: "bg-sell",
    solid: "bg-sell text-night hover:bg-sell/90",
    soft: "bg-sell/12 border-sell/45 text-sell hover:bg-sell/18",
    border: "border-sell/50",
    focus: "focus:border-bone",
    fill: "bg-sell",
    accent: "accent-gold",
    shadow: "",
  },
  buy: {
    key: "buy",
    num: "02",
    label: "Kaufen",
    badge: "Sofortkauf",
    hex: "#8EA0FF",
    discordColor: 9347327,
    surfaceClass: "mf-card-buy",
    onGradientInk: "text-bone",
    icon: BuyPillarIcon,
    text: "text-buy",
    textSoft: "text-buy",
    dot: "bg-buy",
    solid: "bg-buy text-night hover:bg-buy/90",
    soft: "bg-buy/12 border-buy/45 text-buy hover:bg-buy/18",
    border: "border-buy/50",
    focus: "focus:border-bone",
    fill: "bg-buy",
    accent: "accent-buy",
    shadow: "",
  },
  trade: {
    key: "trade",
    num: "03",
    label: "Tauschen",
    badge: "Tausch",
    hex: "#7AD3B8",
    discordColor: 8049592,
    surfaceClass: "mf-card-trade",
    onGradientInk: "text-night",
    icon: TradePillarIcon,
    text: "text-trade",
    textSoft: "text-trade",
    dot: "bg-trade",
    solid: "bg-trade text-night hover:bg-trade/90",
    soft: "bg-trade/12 border-trade/45 text-trade hover:bg-trade/18",
    border: "border-trade/50",
    focus: "focus:border-bone",
    fill: "bg-trade",
    accent: "accent-trade",
    shadow: "",
  },
  want: {
    key: "want",
    num: "04",
    label: "Gesucht",
    badge: "Gesuch",
    hex: "#E5806E",
    discordColor: 15040622,
    surfaceClass: "mf-card-seek",
    onGradientInk: "text-bone",
    icon: SeekPillarIcon,
    text: "text-seek",
    textSoft: "text-seek",
    dot: "bg-seek",
    solid: "bg-seek text-night hover:bg-seek/90",
    soft: "bg-seek/12 border-seek/45 text-seek hover:bg-seek/18",
    border: "border-seek/50",
    focus: "focus:border-bone",
    fill: "bg-seek",
    accent: "accent-seek",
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
   REDESIGN v2.0 COMPONENT PRIMITIVES (Soft Pills · Rounded Cards · High Contrast)
   ============================================================================== */

/** Primärer Forge-CTA — Dunkle Obsidian-Pill mit glühendem Verlauf-Rahmen & Swirl */
export const BTN_FORGE = "mf-btn-forge";

/** Primärer Call-to-Action — Warmes Creme (#F7EBDD) mit Night (#1D1425) Text */
export const BTN_PRIMARY =
  "bg-bone hover:bg-white text-night font-bold rounded-full border border-bone/90 transition-all duration-150 cursor-pointer active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed";

/** Dunkler Call-to-Action (für helle Gold-/Mint-Verlaufskarten) */
export const BTN_DARK =
  "bg-night hover:bg-anvil text-bone font-bold rounded-full border border-night transition-all duration-150 cursor-pointer active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed";

/** Goldener Call-to-Action (für Abschluss-Sektion auf Night Canvas) */
export const BTN_GOLD =
  "bg-gold hover:bg-gold-hover text-night font-bold rounded-full border border-gold transition-all duration-150 cursor-pointer active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed";

/** Sekundärer Button — transparent/transluzent auf Night/Anvil mit 1px Seam-Border */
export const BTN_SECONDARY =
  "bg-anvil/60 hover:bg-anvil-hover border border-seam hover:border-seam-strong text-bone font-semibold rounded-full transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed";

/** Destruktiver Button — Error (#E85D66) */
export const BTN_DANGER =
  "bg-error/12 hover:bg-error/22 border border-error/50 text-error font-bold rounded-full transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed";

/** Standard-Eingabefeld — Night-Basis in Anvil-Containern, gerundete Ecken */
export const INPUT_BASE =
  "w-full bg-night border border-seam focus:border-bone rounded-2xl text-bone placeholder:text-subtle outline-none transition-colors";

/** Icon-Schließen-Button für Modals (44×44 Touch-Target, Pill) */
export const BTN_CLOSE =
  "inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-full bg-night hover:bg-anvil-hover border border-seam hover:border-seam-strong text-muted hover:text-bone transition-colors cursor-pointer";

/** Modal-Overlay & Container (gerundet, Anvil-Surface, 1px Seam) */
export const MODAL_OVERLAY =
  "fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-night/85 backdrop-blur-xs";
export const MODAL_PANEL =
  "relative w-full max-h-[92dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-anvil border-t sm:border border-seam";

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

const EURO_COMPACT_FORMATTER = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatEuro(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "VB";
  return EURO_FORMATTER.format(value);
}

/** Kompakte Preis-Darstellung wie im Redesign (z. B. 189 €, 1.450 €, 12,50 €). */
export function formatEuroCompact(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "VB";
  return EURO_COMPACT_FORMATTER.format(value);
}

/** Formatiert Such-Budgets sauber mit €-Einheit (z. B. "60" -> "60 €", "80-120" -> "80-120 €"). */
export function formatBudget(
  priceRange: string | undefined | null,
  price: number | undefined | null
): string {
  const raw = priceRange?.trim();
  if (raw) {
    const normalized = raw.replace(/\s+/g, "").replace(",", ".");
    if (/^\d+(\.\d{1,2})?$/.test(normalized)) {
      return formatEuroCompact(Number(normalized));
    }
    if (/\d/.test(raw) && !/[€$]|eur/i.test(raw)) {
      return `${raw} €`;
    }
    return raw;
  }
  if (price !== undefined && price !== null && !Number.isNaN(price)) {
    return formatEuroCompact(price);
  }
  return "VB";
}
