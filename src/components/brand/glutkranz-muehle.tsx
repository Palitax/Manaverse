import React from "react";
import { cn } from "@/lib/utils";

/**
 * Animiertes 6-Ebenen-Logo-Mühlrad (Standard-Rotation ohne Parallax):
 * 1. rauch-1.webp (steigt auf)
 * 2. .rad Wrapper (80s linear): rad-holz.webp + rad-glut.webp (mix-blend-mode: screen, glimmt)
 * 3. rauch-2.webp (versetzt, Opacity 0.6)
 * 4. funken-1.webp (steigt auf)
 * 5. funken-2.webp (versetzt)
 */
export function GlutkranzMuehle({
  variant = "hero",
  noShadow = false,
  className,
}: {
  variant?: "hero" | "auth";
  noShadow?: boolean;
  className?: string;
}) {
  const isHero = variant === "hero";
  const boxStyle: React.CSSProperties = isHero
    ? { position: "absolute", aspectRatio: "1 / 1", width: "124%", left: "-12%", top: "-9%" }
    : { position: "absolute", aspectRatio: "1 / 1", width: "114%", left: "-7%", top: "-7%" };

  return (
    <>
      {/* Dunkler radialer Kontrast-Schatten nur über hellem Verlauf, nicht auf Anthrazit */}
      {isHero && !noShadow && (
        <div
          aria-hidden="true"
          className="absolute pointer-events-none select-none"
          style={{
            ...boxStyle,
            background:
              "radial-gradient(closest-side, rgba(29,20,38,0.78), rgba(29,20,38,0.55) 55%, transparent)",
          }}
        />
      )}
      <div
        className={cn("muehle pointer-events-none select-none", className)}
        style={boxStyle}
        role="img"
        aria-label="Animiertes Manacards+ Glutkranz-Mühlrad"
      >
        <img className="rauch" src="/redesign/grafiken/rauch-1.webp" alt="" />
        <div className="rad" style={{ position: "absolute", inset: 0 }}>
          <img src="/redesign/grafiken/rad-holz.webp?v=5" alt="" />
          <img
            className="glimm"
            src="/redesign/grafiken/rad-glut.webp?v=5"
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
