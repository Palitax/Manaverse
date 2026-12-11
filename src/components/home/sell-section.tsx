import { Check } from "lucide-react";
import { ForgeCta } from "@/components/brand/manaforge-brand";

export function SellSection() {
  return (
    <section
      aria-labelledby="sell-heading"
      className="relative overflow-hidden bg-[#1F2127] border border-[#2F323B] mf-section-radius px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-14 text-bone"
    >
      {/* Dezenter warmer Akzent-Schimmer oben rechts */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_45%_at_88%_0%,rgba(242,122,51,0.07),transparent_70%)]"
      />

      <div className="relative z-10">
        {/* Top 2-Column Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-start">
          <div className="lg:col-span-7">
            <h2
              id="sell-heading"
              className="mf-h1 text-[clamp(32px,4.2vw,52px)] text-bone leading-[1.04]"
            >
              Einzelkarten &amp; Sammlungen
              <br className="hidden sm:inline" /> direkt verkaufen
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-5 lg:pt-1">
            <p className="text-[15.5px] sm:text-[17px] text-[#B4B7C2] leading-[1.48]">
              Reiche einzelne Karten, Graded Slabs von PSA, BGS und CGC oder
              gleich die ganze Sammlung ein.
            </p>
            <div>
              <ForgeCta href="/sell">Jetzt Karten einreichen</ForgeCta>
            </div>
          </div>
        </div>

        {/* Bottom 3-Step Visual Flow — Bild & Beschriftung mittig zueinander ausgerichtet */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-7 lg:gap-10 mt-12 sm:mt-14 items-end">
          {/* Step 1: Karten einreichen (Binder + PSA 10 Slab) */}
          <div className="flex flex-col items-center text-center">
            <div className="relative h-[225px] sm:h-[250px] md:h-[210px] lg:h-[235px] w-full max-w-[320px] flex items-center justify-center select-none">
              <img
                src="/redesign/sell-binder.png"
                alt="Offener Sammelkarten-Binder mit Glurak ex und Pikachu ex"
                loading="lazy"
                width={666}
                height={498}
                className="w-[74%] max-w-[255px] -translate-x-4 -translate-y-2 -rotate-[3.5deg] rounded-2xl shadow-[0_18px_36px_rgba(0,0,0,0.48)]"
              />
              <img
                src="/redesign/sell-psa-slab.png"
                alt="PSA 10 Graded Slab Pikachu im Rayquaza-Poncho"
                loading="lazy"
                width={364}
                height={602}
                className="absolute right-[2%] bottom-1 w-[38%] max-w-[130px] rotate-[6deg] drop-shadow-[0_18px_28px_rgba(0,0,0,0.55)]"
              />
            </div>

            <div className="flex flex-col items-center mt-5 max-w-[260px]">
              <div className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-[#F27A33]/15 border border-[#F27A33]/40 text-[#FF9B5E] text-[13px] font-extrabold flex items-center justify-center shrink-0"
                >
                  1
                </span>
                <h3 className="font-extrabold text-[17px] text-bone leading-snug">
                  Karten einreichen
                </h3>
              </div>
              <p className="text-[13.5px] text-[#878B97] mt-1">
                Einzeln, als Slab oder als Binder
              </p>
            </div>
          </div>

          {/* Step 2: Angebot bekommen (Dunkle Anthrazit-Angebotskarte) */}
          <div className="flex flex-col items-center text-center">
            <div className="relative h-[200px] sm:h-[220px] md:h-[210px] lg:h-[235px] w-full flex items-center justify-center">
              <div className="w-full max-w-[276px] -rotate-[2.5deg] rounded-[24px] bg-[#16171B] text-bone p-6 text-left shadow-[0_20px_44px_rgba(0,0,0,0.48)] border border-[#3B3F4A]">
                <p className="text-[13px] font-bold text-[#FF9B5E]">
                  Unser Angebot
                </p>
                <p className="text-[36px] sm:text-[40px] font-extrabold tracking-[-0.03em] text-bone leading-tight mt-1 tabular-nums">
                  240 €
                </p>
                <p className="text-[12.5px] text-[#878B97] leading-snug mt-3">
                  Beispiel, berechnet am Cardmarket-Marktwert
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center mt-5 max-w-[260px]">
              <div className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-[#F27A33]/15 border border-[#F27A33]/40 text-[#FF9B5E] text-[13px] font-extrabold flex items-center justify-center shrink-0"
                >
                  2
                </span>
                <h3 className="font-extrabold text-[17px] text-bone leading-snug">
                  Angebot bekommen
                </h3>
              </div>
              <p className="text-[13.5px] text-[#878B97] mt-1">
                Nach aktuellem Marktwert
              </p>
            </div>
          </div>

          {/* Step 3: Geld erhalten (Auszahlungskarte mit orangenem Haken) */}
          <div className="flex flex-col items-center text-center">
            <div className="relative h-[200px] sm:h-[220px] md:h-[210px] lg:h-[235px] w-full flex items-center justify-center">
              <div className="w-full max-w-[268px] rotate-[2.6deg] rounded-[24px] bg-[#272A32] border border-[#F27A33]/35 text-bone p-6 text-left shadow-[0_20px_44px_rgba(0,0,0,0.48)]">
                <span
                  aria-hidden="true"
                  className="w-11 h-11 rounded-full bg-[#F27A33] text-[#16171B] flex items-center justify-center mb-4"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                </span>
                <p className="text-[22px] sm:text-[24px] font-extrabold tracking-[-0.02em] text-bone leading-[1.15] tabular-nums">
                  240 € sind
                  <br />
                  unterwegs
                </p>
                <p className="text-[13px] text-[#B4B7C2] mt-2.5">
                  Per PayPal oder IBAN
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center mt-5 max-w-[260px]">
              <div className="inline-flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-7 h-7 rounded-full bg-[#F27A33]/15 border border-[#F27A33]/40 text-[#FF9B5E] text-[13px] font-extrabold flex items-center justify-center shrink-0"
                >
                  3
                </span>
                <h3 className="font-extrabold text-[17px] text-bone leading-snug">
                  Geld erhalten
                </h3>
              </div>
              <p className="text-[13.5px] text-[#878B97] mt-1">
                Innerhalb von 24 Stunden
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
