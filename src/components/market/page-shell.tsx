import React from "react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, type ModeTheme } from "@/lib/design-system";

/**
 * Einheitliche Seiten-Bausteine für alle Marktplatz-Bereiche (Redesign v2.0)
 * Gerundete Verlaufskarten (.mf-grain + theme.surfaceClass) mit kontrastsicherer Typografie.
 */

export function MarketPageHeader({
  theme,
  title,
  description,
  aside,
}: {
  theme: ModeTheme;
  title: string;
  description: string;
  aside?: React.ReactNode;
}) {
  const Icon = theme.icon;
  const isDarkInk = theme.onGradientInk === "text-night";

  return (
    <header
      className={cn(
        "mf-grain rounded-[28px] p-6 sm:p-8 lg:p-10 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6",
        theme.surfaceClass,
        isDarkInk ? "text-night" : "text-bone"
      )}
    >
      <div className="space-y-3 max-w-2xl">
        <span
          className={cn(
            "inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[11px] font-semibold uppercase tracking-[0.08em]",
            isDarkInk
              ? "bg-night/12 text-night"
              : "bg-night/35 text-bone"
          )}
        >
          <Icon className="w-3.5 h-3.5" />
          <span>{theme.label}</span>
        </span>
        <h1 className="mf-h1 text-[clamp(28px,4vw,44px)]">{title}</h1>
        <p
          className={cn(
            "text-sm sm:text-base leading-relaxed",
            isDarkInk ? "text-night/80" : "text-bone/85"
          )}
        >
          {description}
        </p>
      </div>
      {aside && (
        <div className="shrink-0 [&_div]:rounded-2xl [&_div]:border-night/15">
          {aside}
        </div>
      )}
    </header>
  );
}

export function MarketEmptyState({
  theme,
  icon: Icon,
  title,
  description,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  secondaryHref,
}: {
  theme: ModeTheme;
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryHref?: string;
}) {
  const ResolvedIcon = Icon || theme.icon;
  return (
    <div className="my-10 max-w-lg mx-auto p-8 rounded-[28px] bg-anvil border border-seam text-center space-y-5 relative overflow-hidden">
      <div
        className={cn(
          "w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto bg-night",
          theme.border,
          theme.text
        )}
      >
        <ResolvedIcon className="w-5 h-5" />
      </div>
      <div className="space-y-2">
        <h3 className="mf-h2 text-xl text-bone">{title}</h3>
        <p className="text-sm text-muted leading-relaxed">{description}</p>
      </div>
      {(primaryLabel || secondaryLabel) && (
        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          {primaryLabel && onPrimary && (
            <button
              type="button"
              onClick={onPrimary}
              className={cn(
                BTN_PRIMARY,
                "px-5 py-3 text-sm min-h-[44px]"
              )}
            >
              {primaryLabel}
            </button>
          )}
          {secondaryLabel && secondaryHref && (
            <a
              href={secondaryHref}
              className={cn(
                BTN_SECONDARY,
                "px-5 py-3 text-sm min-h-[44px] inline-flex items-center justify-center"
              )}
            >
              {secondaryLabel}
            </a>
          )}
          {secondaryLabel && onSecondary && !secondaryHref && (
            <button
              type="button"
              onClick={onSecondary}
              className={cn(BTN_SECONDARY, "px-5 py-3 text-sm min-h-[44px]")}
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
