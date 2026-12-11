"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Manacards+ Verifizierungs-Siegel (Anthrazit & Ember-Orange)
 * Geometrische, scharf geschnittene Raute mit Haken:
 *   0 Anwärter    → offene Seam-Raute
 *   1 Verifiziert → Bone (#F7EBDD)
 *   2 Veteran     → Warmes Silber-Creme (#D8CFC4)
 *   3 Elite       → Soft Ember (#FF9B5E)
 *   4 Meister     → Ember Orange (#F27A33)
 *   5 Legende     → Glut-Facetten-Rahmen (Ember/Amber/Bone) + Bone-Haken
 */

const SEAL_COLORS: Record<number, { fill: string; stroke: string; check: string }> = {
  1: { fill: "#F7EBDD", stroke: "#B4B7C2", check: "#16171B" },
  2: { fill: "#D8CFC4", stroke: "#B4B7C2", check: "#16171B" },
  3: { fill: "#FF9B5E", stroke: "#FF9B5E", check: "#16171B" },
  4: { fill: "#F27A33", stroke: "#F27A33", check: "#16171B" },
  5: { fill: "#16171B", stroke: "#F27A33", check: "#F7EBDD" },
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
          stroke="#3B3F4A"
          strokeWidth="1.5"
        />
        <rect x="11" y="11" width="2" height="2" fill="#878B97" />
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
        <polygon points="12,1.5 1.5,12 12,10.5" fill="#FF9B5E" />
        <polygon points="12,1.5 22.5,12 12,10.5" fill="#F27A33" />
        <polygon points="22.5,12 12,22.5 12,10.5" fill="#E2551B" />
        <polygon points="1.5,12 12,22.5 12,10.5" fill="#F7EBDD" />
        <polygon points="12,5 19,12 12,19 5,12" fill="#16171B" />
        <path
          d="M8.8 12.2 L11 14.4 L15.4 9.8"
          fill="none"
          stroke="#F7EBDD"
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
