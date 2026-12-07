import React from "react";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, type ModeTheme } from "@/lib/design-system";

/**
 * Einheitliche Seiten-Bausteine für alle Marktplatz-Bereiche (Brand Kit v1.0)
 * Scharfe 0px Kanten, 1px Seam-Hairlines, Archivo Expanded H1, JetBrains Mono Eyebrows.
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
  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 mb-6 border-b border-seam">
      <div className="space-y-2.5 max-w-2xl">
        <span
          className={cn(
            "inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.08em]",
            theme.text
          )}
        >
          <Icon className="w-4 h-4" />
          <span>
            {`${theme.num} // ${theme.label}`}
          </span>
        </span>
        <h1 className="mf-h1 text-[clamp(28px,4vw,44px)] text-bone">{title}</h1>
        <p className="text-sm sm:text-base text-muted leading-relaxed">{description}</p>
      </div>
      {aside}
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
    <div className="my-10 max-w-lg mx-auto p-8 rounded-none bg-anvil border border-seam text-center space-y-5 relative">
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[2px]", theme.fill)} />
      <div
        className={cn(
          "w-12 h-12 rounded-none border flex items-center justify-center mx-auto bg-night",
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
                "px-5 py-3 text-xs uppercase tracking-[0.06em] min-h-[44px]"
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
                "px-4 py-3 text-xs min-h-[44px] inline-flex items-center justify-center"
              )}
            >
              {secondaryLabel}
            </a>
          )}
          {secondaryLabel && onSecondary && !secondaryHref && (
            <button
              type="button"
              onClick={onSecondary}
              className={cn(BTN_SECONDARY, "px-4 py-3 text-xs min-h-[44px]")}
            >
              {secondaryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
