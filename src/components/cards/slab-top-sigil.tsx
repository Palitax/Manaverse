"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { CrystalMark, type CrystalVariant } from "@/components/brand/manaforge-brand";

interface SlabTopSigilProps {
  className?: string;
  isExpanded?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  interactive?: boolean;
  facet?: "sell" | "buy" | "trade" | "seek";
  controlsId?: string;
}

/**
 * Manaforge Crystal Sigil Trigger for Collector Slabs (Brand Kit v1.0)
 * - Replaces legacy lava PNG + ash particles with the faceted Manaforge Crystal.
 * - Flanked by hairlines (`——◆——`), minimum 44x44px hit area when interactive.
 * - Rotates 90° on expand so the lit pillar facet visibly turns.
 */
export function SlabTopSigil({
  className,
  isExpanded = false,
  onClick,
  interactive = false,
  facet,
  controlsId,
}: SlabTopSigilProps) {
  const variant: CrystalVariant = facet ? `pillar-${facet}` : "light";

  if (!interactive) {
    return (
      <div className={cn("w-full flex items-center gap-3 select-none pointer-events-none", className)}>
        <span aria-hidden="true" className="flex-1 h-px bg-bone/15" />
        <span
          className={cn(
            "inline-flex items-center justify-center transition-transform duration-300 motion-reduce:transition-none",
            isExpanded && "rotate-90"
          )}
        >
          <CrystalMark size={22} variant={variant} />
        </span>
        <span aria-hidden="true" className="flex-1 h-px bg-bone/15" />
      </div>
    );
  }

  return (
    <div className={cn("w-full flex items-center gap-2 select-none", className)}>
      <span aria-hidden="true" className="flex-1 h-px bg-bone/15" />
      <button
        type="button"
        onClick={onClick}
        aria-expanded={isExpanded}
        aria-controls={controlsId}
        aria-label={isExpanded ? "Sammler-Details einklappen" : "Sammler-Details ausklappen"}
        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center cursor-pointer text-bone hover:bg-bone/5 transition-colors rounded-none"
      >
        <span
          className={cn(
            "inline-flex items-center justify-center transition-transform duration-300 motion-reduce:transition-none",
            isExpanded && "rotate-90"
          )}
        >
          <CrystalMark size={24} variant={variant} />
        </span>
      </button>
      <span aria-hidden="true" className="flex-1 h-px bg-bone/15" />
    </div>
  );
}
