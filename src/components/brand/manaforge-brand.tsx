import React from "react";
import { cn } from "@/lib/utils";

/**
 * ==============================================================================
 * MANAFORGE BRAND KIT v1.0 — LOGO, CRYSTAL MARK & PILLAR ICONS
 * ==============================================================================
 * - Crystal Mark: 4 facets (top-left = Seek, top-right = Sell, bottom-right = Buy, bottom-left = Trade)
 * - Rule 03: Below 32px, facets merge into a solid diamond (`mark-solid-*`).
 * - Rule 06: Pillar icons use a 24px grid, 1.75px stroke, square caps, miter joins.
 */

export type CrystalVariant =
  | "light"
  | "dark"
  | "ember"
  | "facets"
  | "solid-light"
  | "solid-dark"
  | "solid-ember"
  | "pillar-sell"
  | "pillar-buy"
  | "pillar-trade"
  | "pillar-seek";

const FACET_PALETTES: Record<
  Exclude<CrystalVariant, "solid-light" | "solid-dark" | "solid-ember">,
  [string, string, string, string]
> = {
  // [top-left (Seek), top-right (Sell), bottom-right (Buy), bottom-left (Trade)]
  light: ["#F4F1EA", "#C9C4BA", "#8B867D", "#DDD8CF"],
  dark: ["#0F0E15", "#3A3744", "#5E5A6A", "#26232E"],
  ember: ["#0F0E15", "#4A2A1E", "#7A3E24", "#33201A"],
  facets: ["#74D39A", "#E8B15C", "#5CC2E4", "#B6A2F2"],
  "pillar-sell": ["#33303D", "#E8B15C", "#33303D", "#33303D"],
  "pillar-buy": ["#33303D", "#33303D", "#5CC2E4", "#33303D"],
  "pillar-trade": ["#33303D", "#33303D", "#33303D", "#B6A2F2"],
  "pillar-seek": ["#74D39A", "#33303D", "#33303D", "#33303D"],
};

export function CrystalMark({
  size = 32,
  variant = "light",
  className,
  ariaLabel,
}: {
  size?: number;
  variant?: CrystalVariant;
  className?: string;
  ariaLabel?: string;
}) {
  const forceSolid =
    variant === "solid-light" ||
    variant === "solid-dark" ||
    variant === "solid-ember" ||
    (size < 32 && !variant.startsWith("pillar-"));

  const decorative = !ariaLabel;

  if (forceSolid) {
    const fill =
      variant === "solid-dark" || variant === "dark"
        ? "#0F0E15"
        : variant === "solid-ember" || variant === "ember"
        ? "#E9703E"
        : "#F4F1EA";
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className={cn("shrink-0", className)}
        role={decorative ? undefined : "img"}
        aria-label={ariaLabel}
        aria-hidden={decorative ? true : undefined}
      >
        <polygon points="50,2 98,50 50,98 2,50" fill={fill} />
      </svg>
    );
  }

  const [tl, tr, br, bl] =
    FACET_PALETTES[variant as keyof typeof FACET_PALETTES] ?? FACET_PALETTES.light;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      role={decorative ? undefined : "img"}
      aria-label={ariaLabel}
      aria-hidden={decorative ? true : undefined}
    >
      <polygon points="50,2 2,50 50,44" fill={tl} />
      <polygon points="50,2 98,50 50,44" fill={tr} />
      <polygon points="98,50 50,98 50,44" fill={br} />
      <polygon points="2,50 50,98 50,44" fill={bl} />
    </svg>
  );
}

/**
 * Horizontal Manaforge Lockup (Brand Kit 02-A)
 * Wordmark sets MANA light (400) and FORGE heavy (800) in Archivo Expanded 125%.
 */
export function ManaforgeLockup({
  markSize = 28,
  variant = "light",
  className,
  textClassName,
}: {
  markSize?: number;
  variant?: "light" | "facets" | "dark";
  className?: string;
  textClassName?: string;
}) {
  const isDarkInk = variant === "dark";
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <CrystalMark
        size={markSize}
        variant={variant === "facets" ? "facets" : isDarkInk ? "dark" : "light"}
      />
      <span
        className={cn(
          "font-display uppercase tracking-[0.04em] leading-none text-[18px] sm:text-[20px]",
          isDarkInk ? "text-night" : "text-bone",
          textClassName
        )}
        style={{ fontStretch: "125%", fontVariationSettings: '"wdth" 125' }}
      >
        <span className="font-normal">MANA</span>
        <span className="font-extrabold">FORGE</span>
      </span>
    </span>
  );
}

/* ==============================================================================
   4 PILLAR ICONS (Brand Kit 06 — 24px grid, 1.75px stroke, square cap, miter join)
   ============================================================================== */

export interface BrandIconProps {
  className?: string;
  "aria-hidden"?: boolean;
}

export function SellPillarIcon({ className = "w-5 h-5" }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M3 3 H12 L21 12 L12 21 L3 12 Z M7.5 6.5 H8.5 V7.5 H7.5 Z" />
    </svg>
  );
}

export function BuyPillarIcon({ className = "w-5 h-5" }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M4 8 H20 L18.5 21 H5.5 Z M8.5 8 V6.5 A3.5 3.5 0 0 1 15.5 6.5 V8" />
    </svg>
  );
}

export function TradePillarIcon({ className = "w-5 h-5" }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M4 8 H19 M15 4 L19 8 L15 12 M20 16 H5 M9 12 L5 16 L9 20" />
    </svg>
  );
}

export function SeekPillarIcon({ className = "w-5 h-5" }: BrandIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M10.5 4 A6.5 6.5 0 1 0 10.5 17 A6.5 6.5 0 1 0 10.5 4 M15.5 15.5 L20 20" />
    </svg>
  );
}

export function DiscordIcon({ className = "w-4 h-4" }: BrandIconProps) {
  return (
    <svg
      className={cn("shrink-0", className)}
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
