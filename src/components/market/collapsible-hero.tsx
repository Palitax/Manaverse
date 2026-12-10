"use client";

import React, { useState, useEffect, useId } from "react";
import { ChevronUp, ChevronDown } from "lucide-react";
import {
  SectionBackdrop,
  type BackdropVariant,
} from "@/components/brand/manaforge-brand";
import { cn } from "@/lib/utils";

interface CollapsibleHeroBannerProps {
  /** LocalStorage-Schlüssel für dauerhaft merkbaren Zustand pro Nutzer (z. B. "mf-hero:buy") */
  storageKey: string;
  /** Verlaufsklasse oder dunkle Surface-Klasse */
  surfaceClass: string;
  /** Optionales Original-Verlaufsbild aus manaforge-uebergabe.zip */
  backdrop?: BackdropVariant;
  /** True auf hellen Verläufen (Gold / Mint) */
  darkInk?: boolean;
  /** Zahl-Chip oberhalb der Headline (bleibt auch eingeklappt sichtbar) */
  eyebrow?: React.ReactNode;
  /** Hauptüberschrift (H1, bleibt auch eingeklappt sichtbar) */
  title: string;
  /** Kompakte Kurzzeile im eingeklappten Zustand */
  collapsedHint?: string;
  /** Glut-Button, der auch im eingeklappten Zustand direkt klickbar bleibt */
  collapsedCta?: React.ReactNode;
  /** Vollständiger Hero-Inhalt (wird sanft eingeklappt) */
  children: React.ReactNode;
  className?: string;
}

export function CollapsibleHeroBanner({
  storageKey,
  surfaceClass,
  backdrop,
  darkInk = false,
  eyebrow,
  title,
  collapsedHint,
  collapsedCta,
  children,
  className,
}: CollapsibleHeroBannerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [clipBody, setClipBody] = useState(false);
  const [ready, setReady] = useState(false);
  const panelId = useId();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved === "1") {
        setCollapsed(true);
        setClipBody(true);
      }
    } catch {}
    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (collapsed) {
      setClipBody(true);
      return;
    }
    if (!ready) {
      setClipBody(false);
      return;
    }
    const timer = setTimeout(() => setClipBody(false), 320);
    return () => clearTimeout(timer);
  }, [collapsed, ready]);

  const toggle = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(storageKey, next ? "1" : "0");
      } catch {}
      return next;
    });
  };

  return (
    <header
      className={cn(
        "relative mf-section-radius px-6 py-7 sm:px-9 sm:py-9 lg:px-12 lg:py-11",
        backdrop ? "overflow-hidden" : "overflow-visible",
        collapsed && "py-5 sm:py-6 lg:py-6",
        surfaceClass,
        darkInk ? "text-night" : "text-bone",
        className
      )}
    >
      {backdrop && <SectionBackdrop variant={backdrop} priority />}

      {/* Top-Right Einklappen / Ausklappen Toggle (>= 44px Touch Target) */}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={!collapsed}
        aria-controls={panelId}
        aria-label={collapsed ? "Kopfbereich ausklappen" : "Kopfbereich einklappen"}
        className={cn(
          "absolute top-4 right-4 sm:top-6 sm:right-6 z-20 inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 sm:px-4 rounded-full text-xs font-bold transition-colors cursor-pointer backdrop-blur-xs",
          collapsed && "sm:top-1/2 sm:-translate-y-1/2",
          darkInk
            ? "bg-night/18 hover:bg-night/28 text-night border border-night/15"
            : "bg-night/45 hover:bg-night/65 text-bone border border-bone/15"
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

      {/* Eingeklappte Leiste: H1 klein + Zahl-Chip + Glut-Button + Ausklappen */}
      {collapsed ? (
        <div className="relative z-10 pr-14 sm:pr-36 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 min-h-[48px]">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 min-w-0">
            <h1 className="mf-h1 text-[22px] sm:text-[26px] leading-tight">
              {title}
            </h1>
            {eyebrow && <div className="shrink-0">{eyebrow}</div>}
            {!eyebrow && collapsedHint && (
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
          {collapsedCta && <div className="shrink-0">{collapsedCta}</div>}
        </div>
      ) : null}

      {/* Smooth CSS grid-rows collapsible body — overflow-visible when open so ForgeCta glow never clips */}
      <div
        id={panelId}
        inert={collapsed}
        aria-hidden={collapsed}
        className={cn(
          "relative z-10 grid",
          ready &&
            "transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
          collapsed ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100"
        )}
      >
        <div className={cn("min-h-0", clipBody ? "overflow-hidden" : "overflow-visible")}>
          {children}
        </div>
      </div>
    </header>
  );
}
