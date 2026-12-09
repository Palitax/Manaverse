"use client";

import React, { useState, useEffect, useId } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface CollapsibleHeroBannerProps {
  /** SessionStorage-Schlüssel für merkbaren Zustand pro Unterseite (z. B. "mf-hero:buy") */
  storageKey: string;
  /** Verlaufsklasse oder dunkle Surface-Klasse */
  surfaceClass: string;
  /** True auf hellen Verläufen (Gold / Mint) */
  darkInk?: boolean;
  /** Kleines Pill-Badge oder Zeile oberhalb der Headline (bleibt immer sichtbar) */
  eyebrow?: React.ReactNode;
  /** Hauptüberschrift (H1, bleibt auch im eingeklappten Zustand sichtbar) */
  title: string;
  /** Kompakte Kurzzeile im eingeklappten Zustand */
  collapsedHint?: string;
  /** Vollständiger Hero-Inhalt (wird sanft eingeklappt) */
  children: React.ReactNode;
  className?: string;
}

export function CollapsibleHeroBanner({
  storageKey,
  surfaceClass,
  darkInk = false,
  eyebrow,
  title,
  collapsedHint,
  children,
  className,
}: CollapsibleHeroBannerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [ready, setReady] = useState(false);
  const panelId = useId();

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (saved === "1") setCollapsed(true);
    } catch {}
    setReady(true);
  }, [storageKey]);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        sessionStorage.setItem(storageKey, next ? "1" : "0");
      } catch {}
      return next;
    });
  };

  return (
    <header
      className={cn(
        "relative rounded-[28px] sm:rounded-[32px] px-5 py-6 sm:px-9 sm:py-8 lg:px-11 lg:py-10",
        surfaceClass,
        darkInk ? "text-night" : "text-bone",
        className
      )}
    >
      {/* Top-Right Einklappen / Ausklappen Toggle (>= 44px Touch Target) */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={!collapsed}
        aria-controls={panelId}
        aria-label={collapsed ? "Kopfbereich ausklappen" : "Kopfbereich einklappen"}
        className={cn(
          "absolute top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 sm:px-4 rounded-full text-xs font-bold transition-colors cursor-pointer backdrop-blur-xs",
          darkInk
            ? "bg-night/18 hover:bg-night/28 text-night border border-night/15"
            : "bg-night/40 hover:bg-night/60 text-bone border border-bone/15"
        )}
      >
        <span className="hidden min-[360px]:inline">
          {collapsed ? "Ausklappen" : "Einklappen"}
        </span>
        {collapsed ? (
          <ChevronDown className="w-4 h-4 shrink-0" />
        ) : (
          <ChevronUp className="w-4 h-4 shrink-0" />
        )}
      </button>

      {/* Always-visible Header Row when collapsed, or integrated seamlessly */}
      {collapsed ? (
        <div className="pr-16 sm:pr-32 flex flex-wrap items-center gap-x-4 gap-y-2 min-h-[44px]">
          {eyebrow && <div className="shrink-0">{eyebrow}</div>}
          <h1 className="mf-h1 text-[24px] sm:text-[30px] leading-tight">{title}</h1>
          {collapsedHint && (
            <p
              className={cn(
                "text-xs sm:text-sm truncate max-w-md",
                darkInk ? "text-night/75" : "text-bone/80"
              )}
            >
              {collapsedHint}
            </p>
          )}
        </div>
      ) : null}

      {/* Smooth CSS grid-rows collapsible body */}
      <div
        id={panelId}
        inert={collapsed}
        aria-hidden={collapsed}
        className={cn(
          "grid",
          ready && "transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
        )}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </header>
  );
}
