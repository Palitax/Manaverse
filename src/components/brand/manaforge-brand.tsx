import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * ==============================================================================
 * MANAFORGE REDESIGN v2.0 — 5-ARM SWIRL MARK, WORDMARK & PILLAR ICONS
 * ==============================================================================
 * - SwirlMark: Exact 5-arm organic vortex mark from Manaforge Brand Redesign.
 * - CrystalMark: Backward-compatible alias rendering SwirlMark so all subpages,
 *   modals, and Collector Slab sigils seamlessly adopt the new brand mark.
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

const SWIRL_ARM_PATHS = [
  "M 71.02 45.91 C 71.02 45.91, 70.96 42.78, 70.86 41.22 C 70.77 39.65, 70.77 38.04, 70.46 36.51 C 70.14 34.98, 69.62 33.46, 68.98 32.03 C 68.33 30.61, 67.53 29.22, 66.61 27.95 C 65.70 26.68, 64.64 25.47, 63.48 24.42 C 62.32 23.36, 61.01 22.44, 59.68 21.61 C 58.35 20.79, 56.93 20.05, 55.48 19.45 C 54.03 18.86, 52.50 18.42, 50.98 18.05 C 49.46 17.68, 47.90 17.40, 46.34 17.23 C 44.78 17.06, 43.16 17.28, 41.62 17.04 C 40.09 16.79, 38.43 16.52, 37.13 15.76 C 35.83 15.00, 34.34 13.75, 33.80 12.48 C 33.26 11.20, 33.31 9.39, 33.88 8.11 C 34.45 6.84, 35.91 5.50, 37.23 4.85 C 38.55 4.19, 40.25 4.16, 41.78 4.19 C 43.32 4.23, 44.90 4.68, 46.43 5.05 C 47.96 5.43, 49.47 5.90, 50.95 6.43 C 52.43 6.95, 53.90 7.53, 55.32 8.20 C 56.74 8.88, 58.14 9.62, 59.47 10.45 C 60.80 11.28, 62.10 12.20, 63.31 13.20 C 64.52 14.20, 65.65 15.30, 66.74 16.44 C 67.82 17.57, 68.90 18.74, 69.83 20.01 C 70.76 21.27, 71.60 22.62, 72.33 24.01 C 73.06 25.40, 73.69 26.87, 74.19 28.35 C 74.70 29.84, 75.21 31.38, 75.37 32.92 C 75.53 34.46, 75.47 36.07, 75.17 37.59 C 74.88 39.11, 74.28 40.65, 73.59 42.03 C 72.90 43.42, 71.02 45.91, 71.02 45.91 Z",
  "M 62.14 65.22 C 62.14 65.22, 65.24 64.72, 66.73 64.26 C 68.22 63.79, 69.72 63.20, 71.08 62.43 C 72.43 61.65, 73.72 60.66, 74.86 59.59 C 76.00 58.52, 77.03 57.28, 77.93 56.00 C 78.83 54.71, 79.63 53.32, 80.26 51.88 C 80.89 50.45, 81.36 48.91, 81.72 47.38 C 82.07 45.85, 82.26 44.27, 82.37 42.70 C 82.48 41.13, 82.42 39.54, 82.40 37.96 C 82.38 36.38, 82.39 34.80, 82.25 33.24 C 82.11 31.67, 81.84 30.10, 81.56 28.56 C 81.28 27.01, 80.29 25.37, 80.54 23.95 C 80.79 22.53, 81.94 20.98, 83.06 20.02 C 84.18 19.07, 85.93 18.07, 87.28 18.21 C 88.63 18.35, 90.16 19.71, 91.14 20.85 C 92.12 22.00, 92.68 23.60, 93.17 25.08 C 93.66 26.56, 93.85 28.17, 94.10 29.72 C 94.35 31.28, 94.67 32.85, 94.67 34.42 C 94.68 35.98, 94.41 37.57, 94.13 39.11 C 93.85 40.66, 93.44 42.19, 92.99 43.70 C 92.55 45.21, 92.06 46.72, 91.45 48.17 C 90.84 49.62, 90.14 51.05, 89.34 52.41 C 88.55 53.76, 87.66 55.09, 86.68 56.32 C 85.70 57.55, 84.62 58.72, 83.46 59.79 C 82.31 60.85, 81.06 61.85, 79.75 62.73 C 78.45 63.61, 77.08 64.42, 75.65 65.07 C 74.22 65.72, 72.70 66.32, 71.18 66.62 C 69.66 66.92, 68.03 67.10, 66.52 66.87 C 65.01 66.64, 62.14 65.22, 62.14 65.22 Z",
  "M 54.24 30.75 C 54.24 30.75, 51.29 30.36, 49.78 30.24 C 48.27 30.13, 46.71 30.07, 45.17 30.07 C 43.64 30.07, 42.09 30.07, 40.57 30.26 C 39.05 30.45, 37.51 30.75, 36.06 31.22 C 34.60 31.69, 33.18 32.34, 31.84 33.09 C 30.50 33.83, 29.22 34.73, 28.03 35.69 C 26.84 36.66, 25.72 37.75, 24.70 38.90 C 23.69 40.04, 22.74 41.29, 21.93 42.58 C 21.11 43.88, 20.43 45.27, 19.80 46.66 C 19.16 48.06, 18.76 49.57, 18.11 50.96 C 17.46 52.34, 16.89 53.89, 15.89 54.97 C 14.88 56.05, 13.39 57.35, 12.07 57.44 C 10.75 57.53, 9.08 56.48, 7.97 55.53 C 6.86 54.58, 5.58 53.08, 5.41 51.74 C 5.24 50.39, 6.36 48.85, 6.95 47.44 C 7.55 46.04, 8.24 44.64, 8.99 43.30 C 9.73 41.96, 10.55 40.65, 11.44 39.39 C 12.33 38.14, 13.30 36.93, 14.32 35.79 C 15.35 34.64, 16.46 33.56, 17.60 32.53 C 18.74 31.50, 19.90 30.48, 21.15 29.58 C 22.39 28.68, 23.71 27.87, 25.06 27.13 C 26.41 26.40, 27.80 25.72, 29.23 25.16 C 30.66 24.59, 32.14 24.12, 33.63 23.77 C 35.12 23.43, 36.67 23.09, 38.18 23.08 C 39.70 23.07, 41.26 23.36, 42.74 23.72 C 44.22 24.09, 45.69 24.63, 47.08 25.27 C 48.47 25.91, 49.89 26.62, 51.09 27.54 C 52.28 28.45, 54.24 30.75, 54.24 30.75 Z",
  "M 35.82 42.99 C 35.82 42.99, 34.10 45.43, 33.44 46.77 C 32.77 48.12, 32.20 49.59, 31.83 51.06 C 31.46 52.53, 31.31 54.07, 31.20 55.59 C 31.10 57.11, 31.17 58.65, 31.20 60.18 C 31.24 61.71, 31.19 63.25, 31.40 64.76 C 31.60 66.26, 31.96 67.77, 32.43 69.22 C 32.90 70.67, 33.52 72.09, 34.23 73.44 C 34.94 74.79, 35.76 76.10, 36.68 77.32 C 37.59 78.53, 38.66 79.65, 39.74 80.73 C 40.82 81.81, 42.03 82.75, 43.16 83.78 C 44.29 84.81, 45.81 85.68, 46.50 86.90 C 47.20 88.12, 47.67 89.81, 47.34 91.10 C 47.01 92.39, 45.68 93.90, 44.51 94.64 C 43.34 95.37, 41.63 95.82, 40.32 95.52 C 39.01 95.22, 37.81 93.81, 36.64 92.83 C 35.48 91.85, 34.38 90.76, 33.34 89.64 C 32.30 88.52, 31.33 87.33, 30.40 86.12 C 29.48 84.91, 28.58 83.66, 27.78 82.35 C 26.98 81.05, 26.27 79.70, 25.62 78.32 C 24.97 76.93, 24.38 75.51, 23.89 74.07 C 23.40 72.62, 22.99 71.14, 22.68 69.64 C 22.38 68.15, 22.06 66.62, 22.05 65.10 C 22.05 63.59, 22.34 62.05, 22.65 60.56 C 22.96 59.07, 23.39 57.58, 23.93 56.16 C 24.48 54.74, 25.15 53.34, 25.93 52.03 C 26.70 50.72, 27.60 49.46, 28.59 48.30 C 29.57 47.15, 30.65 45.98, 31.86 45.09 C 33.06 44.21, 35.82 42.99, 35.82 42.99 Z",
  "M 40.97 63.67 C 40.97 63.67, 42.69 66.04, 43.68 67.18 C 44.67 68.33, 45.73 69.56, 46.93 70.52 C 48.13 71.48, 49.51 72.30, 50.90 72.96 C 52.30 73.62, 53.80 74.12, 55.30 74.49 C 56.81 74.87, 58.37 75.09, 59.91 75.21 C 61.46 75.33, 63.03 75.25, 64.59 75.22 C 66.14 75.19, 67.70 75.21, 69.24 75.04 C 70.78 74.86, 72.33 74.58, 73.82 74.17 C 75.32 73.75, 76.78 73.18, 78.20 72.55 C 79.62 71.92, 81.00 71.19, 82.34 70.40 C 83.69 69.62, 84.89 68.18, 86.26 67.86 C 87.62 67.55, 89.32 67.83, 90.55 68.51 C 91.77 69.20, 93.21 70.68, 93.59 71.98 C 93.96 73.28, 93.51 75.09, 92.79 76.31 C 92.08 77.54, 90.56 78.45, 89.29 79.33 C 88.02 80.20, 86.58 80.87, 85.18 81.55 C 83.79 82.23, 82.36 82.87, 80.90 83.41 C 79.45 83.96, 77.96 84.43, 76.45 84.82 C 74.95 85.21, 73.42 85.55, 71.88 85.75 C 70.34 85.94, 68.76 86.07, 67.22 85.98 C 65.68 85.88, 64.13 85.54, 62.62 85.17 C 61.12 84.80, 59.62 84.34, 58.18 83.78 C 56.73 83.22, 55.29 82.58, 53.95 81.81 C 52.60 81.05, 51.29 80.16, 50.08 79.20 C 48.87 78.24, 47.71 77.18, 46.66 76.03 C 45.62 74.89, 44.64 73.65, 43.83 72.34 C 43.02 71.02, 42.29 69.58, 41.81 68.13 C 41.33 66.69, 40.97 63.67, 40.97 63.67 Z",
] as const;

function resolveSwirlFill(variant: CrystalVariant): string {
  switch (variant) {
    case "dark":
    case "solid-dark":
      return "#1D1425";
    case "gold":
    case "ember":
    case "solid-ember":
    case "pillar-sell":
      return "#F1C367";
    case "pillar-buy":
      return "#8EA0FF";
    case "pillar-trade":
      return "#7AD3B8";
    case "pillar-seek":
      return "#E5806E";
    default:
      return "#F7EBDD";
  }
}

export function SwirlMark({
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
  const decorative = !ariaLabel;
  const fill = resolveSwirlFill(variant);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      width={size}
      height={size}
      fill="none"
      className={cn("shrink-0", className)}
      role={decorative ? undefined : "img"}
      aria-label={ariaLabel}
      aria-hidden={decorative ? true : undefined}
    >
      <g fill={fill}>
        {SWIRL_ARM_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/** Backward-compatible alias so all existing subpages & modals use the new 5-arm SwirlMark */
export const CrystalMark = SwirlMark;

/**
 * Horizontal Manaforge Lockup (Redesign v2.0)
 * 5-arm SwirlMark + bold Plus Jakarta Sans wordmark "Manaforge".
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
      <SwirlMark size={markSize} variant={isDarkInk ? "dark" : "light"} />
      <span
        className={cn(
          "font-display font-extrabold tracking-[-0.03em] leading-none text-[20px] sm:text-[22px]",
          isDarkInk ? "text-night" : "text-bone",
          textClassName
        )}
      >
        Manaforge
      </span>
    </span>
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

/**
 * Signature Forge CTA Button (Redesign v2.1)
 * Dunkle Obsidian-Pill mit glühendem Verlauf-Rahmen und 5-armigem SwirlMark.
 */
export function ForgeCta({
  href,
  onClick,
  type = "button",
  disabled = false,
  className,
  swirlSize = 20,
  children,
}: {
  href?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  swirlSize?: number;
  children: React.ReactNode;
}) {
  const content = (
    <>
      <SwirlMark size={swirlSize} variant="light" className="shrink-0" />
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={cn("mf-btn-forge", className)}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn("mf-btn-forge", className)}
    >
      {content}
    </button>
  );
}

/**
 * Warmes Gold-Prüfsiegel mit Haken (verwendet auf Karten, Trust-Zeilen, Auth & Profil).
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
        fill="#F1C367"
      />
      <path
        d="M8.3 12.2 L10.8 14.7 L15.9 9.5"
        fill="none"
        stroke="#1D1425"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
