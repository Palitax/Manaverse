"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Award, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { VerifiedSeal } from "@/components/ui/verified-seal";

export interface VerificationTierInfo {
  level: number;
  title: string;
  subtitle: string;
  badgeLabel: string;
  minDeals: number;
  nextTierDeals: number | null;
  borderColor: string;
  badgeBg: string;
  textColor: string;
  perks: string;
}

export function getVerificationTier(dealsCount: number): VerificationTierInfo {
  if (dealsCount >= 100) {
    return {
      level: 5,
      title: "Legende",
      subtitle: "Höchste Verifizierungsstufe auf Manacards+",
      badgeLabel: "STUFE 05 // LEGENDE",
      minDeals: 100,
      nextTierDeals: null,
      borderColor: "border-bone",
      badgeBg: "bg-anvil",
      textColor: "text-bone",
      perks: "100+ abgeschlossene Deals · Höchste Händler-Reputation",
    };
  }

  if (dealsCount >= 50) {
    return {
      level: 4,
      title: "Meister-Händler",
      subtitle: "Konstante Zuverlässigkeit über 50+ Abschlüsse",
      badgeLabel: "STUFE 04 // MEISTER",
      minDeals: 50,
      nextTierDeals: 100,
      borderColor: "border-trade/50",
      badgeBg: "bg-anvil",
      textColor: "text-trade",
      perks: "50+ Deals abgeschlossen · Priorisierter Status",
    };
  }

  if (dealsCount >= 25) {
    return {
      level: 3,
      title: "Elite-Händler",
      subtitle: "Etablierter Top-Sammler der Community",
      badgeLabel: "STUFE 03 // ELITE",
      minDeals: 25,
      nextTierDeals: 50,
      borderColor: "border-sell/50",
      badgeBg: "bg-anvil",
      textColor: "text-sell",
      perks: "25+ Deals abgeschlossen · Hohe Vertrauensstufe",
    };
  }

  if (dealsCount >= 10) {
    return {
      level: 2,
      title: "Veteran",
      subtitle: "Erfahrener Stamm-Sammler mit solider Historie",
      badgeLabel: "STUFE 02 // VETERAN",
      minDeals: 10,
      nextTierDeals: 25,
      borderColor: "border-buy/50",
      badgeBg: "bg-anvil",
      textColor: "text-buy",
      perks: "10+ Deals abgeschlossen · Aktiver Handelspartner",
    };
  }

  if (dealsCount >= 3) {
    return {
      level: 1,
      title: "Verifiziert",
      subtitle: "Geprüfter Community-Handelspartner",
      badgeLabel: "STUFE 01 // VERIFIZIERT",
      minDeals: 3,
      nextTierDeals: 10,
      borderColor: "border-seam-strong",
      badgeBg: "bg-anvil",
      textColor: "text-bone",
      perks: "Mindestens 3 bestätigte Deals · Verifiziertes Profil",
    };
  }

  return {
    level: 0,
    title: "Anwärter",
    subtitle: "Ab 3 abgeschlossenen Deals erhältst du das Manacards+-Siegel",
    badgeLabel: "STUFE 00 // ANWÄRTER",
    minDeals: 0,
    nextTierDeals: 3,
    borderColor: "border-seam",
    badgeBg: "bg-night",
    textColor: "text-muted",
    perks: "Noch nicht verifiziert (ab 3 bestätigten Deals)",
  };
}

interface VerificationShieldProps {
  dealsCount: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showLevelNumber?: boolean;
  textOnly?: boolean;
}

export function VerificationShield({
  dealsCount,
  size = "md",
  className,
  showLevelNumber = false,
  textOnly = false,
}: VerificationShieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeAbove: boolean } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tier = getVerificationTier(dealsCount);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    const updatePosition = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const popoverWidth = Math.min(320, window.innerWidth - 32);
      const popoverHeight = 230;
      const spaceBelow = window.innerHeight - rect.bottom;
      const placeAbove = spaceBelow < popoverHeight && rect.top > popoverHeight;

      const desiredLeft = rect.left + rect.width / 2;
      const halfWidth = popoverWidth / 2;
      const minLeft = 16 + halfWidth;
      const maxLeft = window.innerWidth - 16 - halfWidth;
      const clampedLeft = Math.max(minLeft, Math.min(maxLeft, desiredLeft));

      setCoords({
        top: placeAbove ? rect.top - 8 : rect.bottom + 8,
        left: clampedLeft,
        placeAbove,
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, { passive: true });
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const sealSizes = {
    sm: 18,
    md: 22,
    lg: 28,
  };

  const progressPercent = tier.nextTierDeals
    ? Math.min(
        100,
        Math.max(
          0,
          ((dealsCount - tier.minDeals) / (tier.nextTierDeals - tier.minDeals)) * 100
        )
      )
    : 100;

  return (
    <div
      ref={containerRef}
      className={cn("relative inline-block select-none", className)}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      {textOnly ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }}
          aria-label={`${tier.title} (Details anzeigen)`}
          className="min-h-[44px] sm:min-h-[38px] px-3 rounded-none bg-night hover:bg-anvil-hover border border-seam hover:border-seam-strong text-bone font-mono text-[11px] uppercase tracking-[0.06em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <VerifiedSeal level={tier.level} size={16} />
          <span>{tier.level > 0 ? tier.title : "Anwärter"}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }}
          aria-label={`${tier.title} (Details anzeigen)`}
          className="relative flex items-center justify-center rounded-none cursor-pointer min-w-[32px] min-h-[32px]"
        >
          <VerifiedSeal level={tier.level} size={sealSizes[size]} />
          {showLevelNumber && tier.level > 0 && (
            <span className="absolute -bottom-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-none bg-night border border-seam-strong font-mono text-[8px] leading-[12px] font-bold text-bone text-center">
              {tier.level}
            </span>
          )}
        </button>
      )}

      {mounted &&
        isOpen &&
        coords &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: "fixed",
              top: coords.placeAbove ? undefined : coords.top,
              bottom: coords.placeAbove ? window.innerHeight - coords.top : undefined,
              left: coords.left,
              transform: "translateX(-50%)",
              width: "min(320px, calc(100vw - 32px))",
              zIndex: 99999,
            }}
            className="p-4 rounded-none bg-anvil border border-seam-strong text-left pointer-events-auto toast-enter"
          >
            <div className="flex items-start justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2.5">
                <VerifiedSeal level={tier.level} size={28} />
                <div>
                  <h4 className={cn("text-xs font-bold uppercase tracking-[0.04em]", tier.textColor)}>
                    {tier.title}
                  </h4>
                  <span className="font-mono text-[10px] text-subtle tracking-[0.08em] block">
                    {tier.badgeLabel}
                  </span>
                </div>
              </div>

              <span
                className={cn(
                  "px-2 py-0.5 rounded-none font-mono text-[10px] uppercase tracking-[0.06em] border inline-flex items-center gap-1",
                  tier.level > 0
                    ? "bg-night text-bone border-seam-strong"
                    : "bg-night text-subtle border-seam"
                )}
              >
                {tier.level > 0 && <CheckCircle2 className="w-3 h-3 text-seek" />}
                {tier.level > 0 ? "Geprüft" : "Anwärter"}
              </span>
            </div>

            <p className="text-[11px] text-muted leading-snug mb-3">{tier.subtitle}</p>

            <div className="p-2.5 rounded-none bg-night border border-seam space-y-1.5 mb-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-subtle font-mono uppercase tracking-[0.06em]">Deals</span>
                <span className="font-mono font-bold text-bone tabular-nums">{dealsCount}</span>
              </div>

              {tier.nextTierDeals ? (
                <>
                  <div className="w-full h-1 bg-seam overflow-hidden">
                    <div
                      className="h-full bg-bone transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] text-subtle tabular-nums">
                    <span>
                      Noch {Math.max(0, tier.nextTierDeals - dealsCount)} bis Stufe {tier.level + 1}
                    </span>
                    <span>Ziel: {tier.nextTierDeals}</span>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-1 font-mono text-[10px] text-sell">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Höchste Stufe erreicht</span>
                </div>
              )}
            </div>

            <div className="text-[10px] text-subtle flex items-center gap-1.5 pt-2 border-t border-seam">
              <Award className="w-3.5 h-3.5 text-muted shrink-0" />
              <span>{tier.perks}</span>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
