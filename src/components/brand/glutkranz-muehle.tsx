"use client";

import React, { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Interaktives 3D-Glutkranz-Mühlrad (6 Ebenen + 3D-Hover-Parallax):
 * - Behält die kontinuierliche 80s-Standardrotation (.rad) jederzeit bei.
 * - Reagiert beim Hover über die umgebende Bühne (Hero-Stage oder Auth-Stage)
 *   flüssig mit 3D-Perspective-Tilt und gestaffelten Z-Parallax-Tiefenebenen
 *   (Rauch hinten -> 3D-Glutkranz + dynamischer Schatten -> Rauch vorn -> Funken).
 */
export function GlutkranzMuehle({
  variant = "hero",
  className,
}: {
  variant?: "hero" | "auth";
  className?: string;
}) {
  const isHero = variant === "hero";
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stageEl = stageRef.current;
    const hostEl = stageEl?.parentElement;
    if (!stageEl || !hostEl) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    if (reducedMotion.matches) return;

    let targetX = 0;
    let targetY = 0;
    let targetHover = 0;
    let currentX = 0;
    let currentY = 0;
    let currentHover = 0;
    let rafId: number | null = null;

    const tick = () => {
      const ease = 0.12;
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;
      currentHover += (targetHover - currentHover) * ease;

      stageEl.style.setProperty("--mx", currentX.toFixed(4));
      stageEl.style.setProperty("--my", currentY.toFixed(4));
      stageEl.style.setProperty("--hover", currentHover.toFixed(4));

      const settled =
        Math.abs(targetX - currentX) < 0.001 &&
        Math.abs(targetY - currentY) < 0.001 &&
        Math.abs(targetHover - currentHover) < 0.001;

      if (settled) {
        stageEl.style.setProperty("--mx", targetX.toFixed(4));
        stageEl.style.setProperty("--my", targetY.toFixed(4));
        stageEl.style.setProperty("--hover", targetHover.toFixed(4));
        rafId = null;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = hostEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
      targetHover = 1;
      startLoop();
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      targetHover = 0;
      startLoop();
    };

    hostEl.addEventListener("pointermove", handlePointerMove, { passive: true });
    hostEl.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      hostEl.removeEventListener("pointermove", handlePointerMove);
      hostEl.removeEventListener("pointerleave", handlePointerLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const boxStyle: React.CSSProperties = isHero
    ? { position: "absolute", aspectRatio: "1 / 1", width: "124%", left: "-12%", top: "-9%" }
    : { position: "absolute", aspectRatio: "1 / 1", width: "114%", left: "-7%", top: "-7%" };

  return (
    <>
      {/* Dunkler radialer Kontrast-Schatten nur über hellem Verlauf (Hero), nicht auf Anthrazit */}
      {isHero && (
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
        ref={stageRef}
        className={cn(
          "muehle mf-muehle-3d pointer-events-none select-none",
          className
        )}
        style={boxStyle}
        role="img"
        aria-label="Animiertes 3D ManaCards+ Glutkranz-Mühlrad"
      >
        <div className="mf-muehle-tilt">
          {/* Ebene 1 (hinten): Aufsteigender Rauch */}
          <div className="mf-muehle-plane mf-muehle-plane-back">
            <img className="rauch" src="/redesign/grafiken/rauch-1.webp" alt="" />
          </div>

          {/* Ebene 2 (Zentrum): Kontinuierlich rotierendes 3D-Glutkranz-Rad + Glüh-Risse */}
          <div className="mf-muehle-plane mf-muehle-plane-wheel">
            <div className="rad" style={{ position: "absolute", inset: 0 }}>
              <img src="/redesign/grafiken/rad-holz.webp?v=4" alt="" />
              <img
                className="glimm"
                src="/redesign/grafiken/rad-glut.webp?v=4"
                alt=""
                style={{ mixBlendMode: "screen" }}
              />
            </div>
          </div>

          {/* Ebene 3 (Mitte vorn): Versetzter Rauch */}
          <div className="mf-muehle-plane mf-muehle-plane-smoke">
            <img
              className="rauch r2"
              src="/redesign/grafiken/rauch-2.webp"
              alt=""
              style={{ opacity: 0.6 }}
            />
          </div>

          {/* Ebene 4 (Vordergrund): Aufsteigende Funken */}
          <div className="mf-muehle-plane mf-muehle-plane-sparks">
            <img className="funken" src="/redesign/grafiken/funken-1.webp" alt="" />
            <img className="funken f2" src="/redesign/grafiken/funken-2.webp" alt="" />
          </div>
        </div>
      </div>
    </>
  );
}
