import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * ==============================================================================
 * MANAFORGE REDESIGN — OFFIZIELLE MARKEN-BAUSTEINE AUS MANAFORGE-UEBERGABE.ZIP
 * ==============================================================================
 * Verwendet ausschließlich die Original-Grafiken aus /redesign/grafiken/:
 *   - glutkranz-klein-hell.svg / -dunkel.svg (kleine Größen, Header 44px, Glut-Button 34px)
 *   - glutkranz-hell.svg / -dunkel.svg (große Darstellungen)
 *   - 6-Ebenen-Mühlrad (rauch-1/2, rad-holz + rad-glut, funken-1/2)
 *   - 5 körnige Verlaufsbilder (licht-hero, licht-verkaufen, licht-kaufen, licht-tauschen, licht-gesucht)
 */

export type CrystalVariant =
  | "light"
  | "dark"
  | "ember"
  | "gold"
  | "facets"
  | "solid-light"
  | "solid-dark"
  | "solid-ember"
  | "pillar-sell"
  | "pillar-buy"
  | "pillar-trade"
  | "pillar-seek";

export function SwirlMark({
  size = 34,
  variant = "light",
  className,
  ariaLabel,
}: {
  size?: number;
  variant?: CrystalVariant;
  className?: string;
  ariaLabel?: string;
}) {
  const isDark = variant === "dark" || variant === "solid-dark";
  const isLarge = size >= 64;
  const src = isLarge
    ? isDark
      ? "/redesign/grafiken/glutkranz-dunkel.svg"
      : "/redesign/grafiken/glutkranz-hell.svg"
    : isDark
    ? "/redesign/grafiken/glutkranz-klein-dunkel.svg"
    : "/redesign/grafiken/glutkranz-klein-hell.svg";

  return (
    <img
      src={src}
      alt={ariaLabel || ""}
      aria-hidden={ariaLabel ? undefined : true}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn("shrink-0 select-none object-contain", className)}
    />
  );
}

/** Abwärtskompatibler Alias für bestehende Unterseiten & Modals */
export const CrystalMark = SwirlMark;

/**
 * Horizontaler Manaforge Lockup (Kopf- & Fußzeile)
 * Offizieller Glutkranz klein (44 px im Header) + Gabarito Bold Wortmarke.
 */
export function ManaforgeLockup({
  markSize = 44,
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
      <SwirlMark size={markSize} variant={isDarkInk ? "dark" : "light"} />
      <span
        className={cn(
          "font-display font-extrabold tracking-[-0.025em] leading-none text-[22px] sm:text-[24px]",
          isDarkInk ? "text-night" : "text-bone",
          textClassName
        )}
      >
        Manaforge
      </span>
    </span>
  );
}

/**
 * Körniges Original-Verlaufsbild mit object-fit: cover absolut hinter dem Inhalt.
 */
export type BackdropVariant = "hero" | "sell" | "buy" | "trade" | "seek";

const BACKDROP_MAP: Record<BackdropVariant, string> = {
  hero: "/redesign/grafiken/licht-hero.webp",
  sell: "/redesign/grafiken/licht-verkaufen.webp",
  buy: "/redesign/grafiken/licht-kaufen.webp",
  trade: "/redesign/grafiken/licht-tauschen.webp",
  seek: "/redesign/grafiken/licht-gesucht.webp",
};

export function SectionBackdrop({
  variant,
  priority = false,
}: {
  variant: BackdropVariant;
  priority?: boolean;
}) {
  return (
    <img
      src={BACKDROP_MAP[variant]}
      alt=""
      aria-hidden="true"
      fetchPriority={priority ? "high" : undefined}
      className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none !z-0"
    />
  );
}

/**
 * Animiertes 6-Ebenen-Logo-Mühlrad (exakt nach Übergabe & beispiele.html).
 * 1. rauch-1.webp (steigt auf)
 * 2. .rad Wrapper (80s linear): rad-holz.webp + rad-glut.webp (mix-blend-mode: screen, glimmt)
 * 3. rauch-2.webp (versetzt, Opacity 0.6)
 * 4. funken-1.webp (steigt auf)
 * 5. funken-2.webp (versetzt)
 */
export function GlutkranzMuehle({
  variant = "hero",
  className,
}: {
  variant?: "hero" | "auth";
  className?: string;
}) {
  const isHero = variant === "hero";
  const boxStyle: React.CSSProperties = isHero
    ? { position: "absolute", aspectRatio: "1 / 1", width: "124%", left: "-12%", top: "-9%" }
    : { position: "absolute", aspectRatio: "1 / 1", width: "118%", left: "-9%", top: "-9%" };

  return (
    <>
      {/* Dunkler radialer Schatten hinter dem Mühlrad für hohen Kontrast */}
      <div
        aria-hidden="true"
        className="absolute pointer-events-none select-none"
        style={{
          ...boxStyle,
          background:
            "radial-gradient(closest-side, rgba(29,20,38,0.78), rgba(29,20,38,0.55) 55%, transparent)",
        }}
      />
      <div
        className={cn("muehle pointer-events-none select-none", className)}
        style={boxStyle}
        role={isHero ? "img" : undefined}
        aria-label={isHero ? "Animiertes Manaforge-Glutkranz-Mühlrad" : undefined}
        aria-hidden={isHero ? undefined : true}
      >
        <img className="rauch" src="/redesign/grafiken/rauch-1.webp" alt="" />
        <div className="rad" style={{ position: "absolute", inset: 0 }}>
          <img src="/redesign/grafiken/rad-holz.webp?v=2" alt="" />
          <img
            className="glimm"
            src="/redesign/grafiken/rad-glut.webp?v=2"
            alt=""
            style={{ mixBlendMode: "screen" }}
          />
        </div>
        <img
          className="rauch r2"
          src="/redesign/grafiken/rauch-2.webp"
          alt=""
          style={{ opacity: 0.6 }}
        />
        <img className="funken" src="/redesign/grafiken/funken-1.webp" alt="" />
        <img className="funken f2" src="/redesign/grafiken/funken-2.webp" alt="" />
      </div>
    </>
  );
}

/**
 * Glut-Button (.mf-btn-forge / .cta) — exakt nach Übergabe & beispiele.html.
 * Umlaufender conic-gradient Rand, leichtes Pulsieren, 34 px Glutkranz dreht beim Hover um 216°.
 */
export function ForgeCta({
  href,
  onClick,
  type = "button",
  disabled = false,
  compact = false,
  showLogo = true,
  className,
  children,
}: {
  href?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  compact?: boolean;
  showLogo?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const classes = cn(
    "mf-btn-forge",
    compact && "mf-btn-forge-compact",
    !showLogo && "mf-btn-forge-no-logo",
    className
  );
  const content = (
    <>
      {showLogo && (
        <img
          src="/redesign/grafiken/glutkranz-klein-hell.svg"
          alt=""
          aria-hidden="true"
          className="mf-cta-logo"
        />
      )}
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {content}
    </button>
  );
}

/* ==============================================================================
   4 PILLAR ICONS (24px grid, 1.85px stroke, rounded caps & joins)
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
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M4 4 H12 L20.5 12.5 L12.5 20.5 L4 12 Z" />
      <circle cx="8.5" cy="8.5" r="1.25" fill="currentColor" stroke="none" />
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
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M4.5 8.5 H19.5 L18.2 20.5 H5.8 Z" />
      <path d="M8.5 8.5 V6.8 A3.5 3.5 0 0 1 15.5 6.8 V8.5" />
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
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path d="M4.5 8 H19 M15.5 4.5 L19 8 L15.5 11.5 M19.5 16 H5 M8.5 12.5 L5 16 L8.5 19.5" />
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
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <circle cx="10.5" cy="10.5" r="6.25" />
      <path d="M15.2 15.2 L19.8 19.8" />
    </svg>
  );
}

export function DiscordIcon({ className = "w-5 h-5" }: BrandIconProps) {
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

/** Offizielles 4-farbiges Google-Logo für OAuth-Buttons */
export function GoogleIcon({ className = "w-5 h-5" }: BrandIconProps) {
  return (
    <svg
      className={cn("shrink-0", className)}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A10.96 10.96 0 0 0 1 12c0 1.77.42 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

/** Offizielles Apple-Logo (nur für Mobilgeräte auf /auth) */
export function AppleIcon({ className = "w-5 h-5" }: BrandIconProps) {
  return (
    <svg
      className={cn("shrink-0", className)}
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  );
}

/**
 * Warmes Gold-Prüfsiegel mit Haken (#F4C667 + #1D1426).
 */
export function GoldCheckBadge({
  size = 16,
  className,
  title,
}: {
  size?: number;
  className?: string;
  title?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path
        d="M12 1.8 L14.7 3.6 L18 3.3 L19.2 6.3 L22 8.2 L21.2 11.4 L22.5 14.4 L19.8 16.4 L19.3 19.7 L16 20.1 L13.8 22.5 L10.8 21.1 L7.6 22 L6.1 19 L3 17.8 L3.4 14.5 L1.5 11.8 L3.7 9.3 L3.6 6 L6.8 5 L8.8 2.4 Z"
        fill="#F4C667"
      />
      <path
        d="M8.3 12.2 L10.8 14.7 L15.9 9.5"
        fill="none"
        stroke="#1D1426"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
