"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BTN_PRIMARY } from "@/lib/design-system";
import { cn } from "@/lib/utils";

type HotspotId = "ecken" | "oberflaeche" | "kanten" | "zentrierung";

const HOTSPOT_DETAILS: Record<
  HotspotId,
  { label: string; side: "front" | "back"; note: string }
> = {
  ecken: {
    label: "Ecken",
    side: "front",
    note: "Ecken: Scharf geschnitten und sauber — keine Knicke oder abgestoßenen Spitzen.",
  },
  oberflaeche: {
    label: "Oberfläche",
    side: "front",
    note: "Oberfläche: Klare Holo-Struktur ohne Kratzer, Drucklinien oder Abrieb.",
  },
  kanten: {
    label: "Kanten",
    side: "back",
    note: "Kanten: Gleichmäßiger Rand auf Vorder- und Rückseite ohne sichtbare Weißung.",
  },
  zentrierung: {
    label: "Zentrierung",
    side: "back",
    note: "Zentrierung: Ausgewogene Rahmenproportionen rundherum auf Vorder- und Rückseite.",
  },
};

function HotspotRing({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "w-7 h-7 sm:w-8 sm:h-8 rounded-full border-[3px] border-gold bg-night/70 flex items-center justify-center shadow-[0_4px_14px_rgba(15,8,24,0.45)] transition-transform duration-150 shrink-0",
        active && "scale-115 ring-4 ring-gold/35"
      )}
    >
      <span className="w-2.5 h-2.5 rounded-full bg-night/80" />
    </span>
  );
}

export function BuySection() {
  const [activeSpot, setActiveSpot] = useState<HotspotId | null>(null);

  const toggleSpot = (id: HotspotId) => {
    setActiveSpot((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-labelledby="buy-heading"
      className="mf-card-buy mf-grain rounded-[28px] sm:rounded-[34px] px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-14 text-bone"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-5 space-y-5">
          <h2
            id="buy-heading"
            className="mf-h1 text-[clamp(32px,4.1vw,50px)] text-bone leading-[1.04]"
          >
            Geprüfter
            <br />
            Community-
            <br />
            Marktplatz
          </h2>

          <p className="text-[15.5px] sm:text-[17px] text-bone/85 leading-[1.52] max-w-[410px]">
            Seltene Karten von verifizierten Mitgliedern. Zu jedem Inserat
            siehst du Vorder- und Rückseite und den geprüften Zustand.
            Versteckte Käufergebühren gibt es nicht.
          </p>

          <div className="pt-1">
            <Link
              href="/buy"
              className={cn(
                BTN_PRIMARY,
                "inline-flex items-center justify-center px-7 min-h-[50px] text-[15px]"
              )}
            >
              Marktplatz durchstöbern
            </Link>
          </div>
        </div>

        {/* Right Interactive Front & Back Card Inspection */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="grid grid-cols-2 gap-4 sm:gap-7 w-full max-w-[540px]">
            {/* Left Card: Giratina V Front */}
            <div className="flex flex-col items-center">
              <div className="relative w-full">
                <img
                  src="/redesign/card-giratina-v.png"
                  alt="Giratina V Vorderseite mit Zustandsprüfung"
                  loading="lazy"
                  width={734}
                  height={1024}
                  className="w-full h-auto drop-shadow-[0_20px_34px_rgba(16,10,36,0.48)] select-none"
                />

                {/* Hotspot: Ecken (top-left) */}
                <button
                  type="button"
                  onClick={() => toggleSpot("ecken")}
                  aria-pressed={activeSpot === "ecken"}
                  aria-label="Zustandsmerkmal Ecken prüfen"
                  className="absolute -top-2.5 -left-1 sm:-top-3 sm:-left-3 z-10 inline-flex items-center gap-1 sm:gap-1.5 min-h-[44px] cursor-pointer group"
                >
                  <HotspotRing active={activeSpot === "ecken"} />
                  <span
                    className={cn(
                      "px-2 sm:px-3 py-1 rounded-full text-[10.5px] sm:text-[12.5px] font-extrabold shadow-md transition-colors",
                      activeSpot === "ecken"
                        ? "bg-gold text-night"
                        : "bg-bone text-night group-hover:bg-white"
                    )}
                  >
                    Ecken
                  </span>
                </button>

                {/* Hotspot: Oberfläche (center) */}
                <button
                  type="button"
                  onClick={() => toggleSpot("oberflaeche")}
                  aria-pressed={activeSpot === "oberflaeche"}
                  aria-label="Zustandsmerkmal Oberfläche prüfen"
                  className="absolute top-[41%] left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1 sm:gap-1.5 min-h-[44px] cursor-pointer group"
                >
                  <span
                    className={cn(
                      "px-2 sm:px-3 py-1 rounded-full text-[10.5px] sm:text-[12.5px] font-extrabold shadow-md transition-colors",
                      activeSpot === "oberflaeche"
                        ? "bg-gold text-night"
                        : "bg-bone text-night group-hover:bg-white"
                    )}
                  >
                    Oberfläche
                  </span>
                  <HotspotRing active={activeSpot === "oberflaeche"} />
                </button>
              </div>

              <span className="mt-4 inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-night/90 text-bone text-xs sm:text-[13px] font-bold">
                Vorderseite
              </span>
            </div>

            {/* Right Card: Pokémon Card Back */}
            <div className="flex flex-col items-center">
              <div className="relative w-full">
                <img
                  src="/redesign/card-pokemon-back.png"
                  alt="Pokémon-Kartenrückseite mit Kanten- und Zentrierungsprüfung"
                  loading="lazy"
                  width={438}
                  height={618}
                  className="w-full h-auto drop-shadow-[0_20px_34px_rgba(16,10,36,0.48)] select-none"
                />

                {/* Hotspot: Kanten (right edge) */}
                <button
                  type="button"
                  onClick={() => toggleSpot("kanten")}
                  aria-pressed={activeSpot === "kanten"}
                  aria-label="Zustandsmerkmal Kanten prüfen"
                  className="absolute top-[59%] -right-1 sm:-right-3 z-10 inline-flex items-center gap-1 sm:gap-1.5 min-h-[44px] cursor-pointer group"
                >
                  <span
                    className={cn(
                      "px-2 sm:px-3 py-1 rounded-full text-[10.5px] sm:text-[12.5px] font-extrabold shadow-md transition-colors",
                      activeSpot === "kanten"
                        ? "bg-gold text-night"
                        : "bg-bone text-night group-hover:bg-white"
                    )}
                  >
                    Kanten
                  </span>
                  <HotspotRing active={activeSpot === "kanten"} />
                </button>

                {/* Hotspot: Zentrierung (bottom-left) */}
                <button
                  type="button"
                  onClick={() => toggleSpot("zentrierung")}
                  aria-pressed={activeSpot === "zentrierung"}
                  aria-label="Zustandsmerkmal Zentrierung prüfen"
                  className="absolute -bottom-2.5 -left-1 sm:-bottom-3 sm:-left-3 z-10 inline-flex items-center gap-1 sm:gap-1.5 min-h-[44px] cursor-pointer group"
                >
                  <HotspotRing active={activeSpot === "zentrierung"} />
                  <span
                    className={cn(
                      "px-2 sm:px-3 py-1 rounded-full text-[10.5px] sm:text-[12.5px] font-extrabold shadow-md transition-colors",
                      activeSpot === "zentrierung"
                        ? "bg-gold text-night"
                        : "bg-bone text-night group-hover:bg-white"
                    )}
                  >
                    Zentrierung
                  </span>
                </button>
              </div>

              <span className="mt-4 inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-night/90 text-bone text-xs sm:text-[13px] font-bold">
                Rückseite
              </span>
            </div>
          </div>

          {/* Condition Gold Pill Badge */}
          <div className="mt-6 flex flex-col items-center gap-3 w-full">
            <span className="inline-flex items-center justify-center px-7 py-2.5 rounded-full bg-gold text-night font-extrabold text-[15px] sm:text-[16px] shadow-[0_10px_24px_rgba(16,10,36,0.28)]">
              Zustand: Near Mint
            </span>

            {/* Optional interactive inspection detail when user taps a hotspot */}
            <div aria-live="polite" className="min-h-[24px] max-w-[480px] text-center">
              {activeSpot && (
                <p className="text-xs sm:text-[13px] text-bone bg-night/75 border border-bone/15 rounded-2xl px-4 py-2 leading-relaxed">
                  {HOTSPOT_DETAILS[activeSpot].note}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
