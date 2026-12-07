"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Manaforge Verifizierungs-Siegel (Brand Kit v1.0)
 * Geometrische, scharf geschnittene Raute mit Haken (passend zum Kristall-Markenzeichen,
 * ohne Schlagschatten oder dekorative Verläufe).
 *   0 Anwärter    → offene Seam-Raute
 *   1 Verifiziert → Bone (#F4F1EA)
 *   2 Veteran     → Buy (#5CC2E4)
 *   3 Elite       → Sell (#E8B15C)
 *   4 Meister     → Trade (#B6A2F2)
 *   5 Legende     → 4-Facetten-Kristall-Rahmen + Bone-Haken
 */

const SEAL_COLORS: Record<number, { fill: string; stroke: string; check: string }> = {
  1: { fill: "#F4F1EA", stroke: "#BDB8AE", check: "#0F0E15" },
  2: { fill: "#5CC2E4", stroke: "#5CC2E4", check: "#0F0E15" },
  3: { fill: "#E8B15C", stroke: "#E8B15C", check: "#0F0E15" },
  4: { fill: "#B6A2F2", stroke: "#B6A2F2", check: "#0F0E15" },
  5: { fill: "#0F0E15", stroke: "#F4F1EA", check: "#F4F1EA" },
};

interface VerifiedSealProps {
  level?: number;
  size?: number;
  className?: string;
  title?: string;
}

export function VerifiedSeal({ level = 1, size = 18, className, title }: VerifiedSealProps) {
  const clamped = Math.min(5, Math.max(0, level));

  if (clamped <= 0) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={cn("shrink-0", className)}
        role="img"
        aria-label={title || "Noch nicht verifiziert"}
      >
        <polygon
          points="12,2 22,12 12,22 2,12"
          fill="none"
          stroke="#4B4759"
          strokeWidth="1.5"
        />
        <rect x="11" y="11" width="2" height="2" fill="#8D8880" />
      </svg>
    );
  }

  if (clamped === 5) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        className={cn("shrink-0", className)}
        role="img"
        aria-label={title || "Stufe 5 · Legende"}
      >
        <polygon points="12,1.5 1.5,12 12,10.5" fill="#74D39A" />
        <polygon points="12,1.5 22.5,12 12,10.5" fill="#E8B15C" />
        <polygon points="22.5,12 12,22.5 12,10.5" fill="#5CC2E4" />
        <polygon points="1.5,12 12,22.5 12,10.5" fill="#B6A2F2" />
        <polygon points="12,5 19,12 12,19 5,12" fill="#0F0E15" />
        <path
          d="M8.8 12.2 L11 14.4 L15.4 9.8"
          fill="none"
          stroke="#F4F1EA"
          strokeWidth="1.9"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    );
  }

  const palette = SEAL_COLORS[clamped] || SEAL_COLORS[1];

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      role="img"
      aria-label={title || "Verifizierter Sammler"}
    >
      <polygon
        points="12,1.5 22.5,12 12,22.5 1.5,12"
        fill={palette.fill}
        stroke={palette.stroke}
        strokeWidth="1"
      />
      <path
        d="M8.5 12.2 L10.9 14.6 L15.6 9.6"
        fill="none"
        stroke={palette.check}
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
