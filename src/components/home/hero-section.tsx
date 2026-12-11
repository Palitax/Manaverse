"use client";

import { useEffect, useState } from "react";
import {
  ForgeCta,
  GlutkranzMuehle,
} from "@/components/brand/manaforge-brand";

const HERO_CARD_REVEAL_DELAY_MS = 10_000;

export function HeroSection() {
  const [cardsRevealed, setCardsRevealed] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setCardsRevealed(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setCardsRevealed(true);
    }, HERO_CARD_REVEAL_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-[#1F2127] border border-[#2F323B] mf-section-radius px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-16"
    >
      {/* Dezenter warmer Glut-Schein hinter dem Mühlrad auf Anthrazit */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_62%_at_75%_50%,rgba(242,122,51,0.10),transparent_72%)]"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Copy + Primary Glut-Button */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <h1
            id="hero-heading"
            className="mf-display text-[clamp(36px,4.8vw,64px)] text-bone leading-[1.01]"
          >
            Von der Community.
            <br />
            Für die Community.
          </h1>

          <p className="text-[16px] sm:text-[18px] text-[#B4B7C2] max-w-[490px] leading-[1.52]">
            Besser als jede WhatsApp-Gruppe: Verkaufen, kaufen, tauschen und
            suchen an einem Ort. Deine Anzeige bleibt auf Manacards+ dauerhaft
            aktuell — ganz ohne ständiges Reposten.
          </p>

          <div className="pt-1">
            <ForgeCta href="/buy">Zum Marktplatz</ForgeCta>
          </div>
        </div>

        {/* Right Visual: 6-Layer Animated Glutkranz-Mühlrad + 3 Cards sweeping in sequentially after 10s */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[460px] aspect-square flex items-center justify-center select-none">
            {/* 6-Ebenen Logo-Mühlrad — ohne lila Kontrast-Schatten direkt auf Anthrazit */}
            <GlutkranzMuehle variant="hero" noShadow />

            {/* Back-Left Card 1: Mew (-15°) */}
            <div
              data-revealed={cardsRevealed ? "true" : "false"}
              className="mf-hero-card-slot mf-hero-card-1 relative z-10 w-[34%] -mr-[14%]"
            >
              <img
                src="/redesign/card-mew.png"
                alt="Mew Sammelkarte"
                width={434}
                height={618}
                className="w-full h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)] transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1.5"
              />
            </div>

            {/* Center Front Hero Card 2: Pikachu ex (straight) */}
            <div
              data-revealed={cardsRevealed ? "true" : "false"}
              className="mf-hero-card-slot mf-hero-card-2 relative z-20 w-[43%]"
            >
              <img
                src="/redesign/card-pikachu-ex.png"
                alt="Pikachu ex Illustration Rare Sammelkarte"
                fetchPriority="high"
                width={733}
                height={1024}
                className="w-full h-auto drop-shadow-[0_26px_42px_rgba(0,0,0,0.68)] transition-transform duration-300 motion-reduce:transition-none hover:scale-[1.03]"
              />
            </div>

            {/* Back-Right Card 3: Gardevoir ex (+15°) */}
            <div
              data-revealed={cardsRevealed ? "true" : "false"}
              className="mf-hero-card-slot mf-hero-card-3 relative z-10 w-[34%] -ml-[14%]"
            >
              <img
                src="/redesign/card-gardevoir.png"
                alt="Guardevoir ex Sammelkarte"
                width={434}
                height={618}
                className="w-full h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.58)] transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1.5"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
