import {
  SwirlMark,
  ForgeCta,
  ManaCardsWordmark,
} from "@/components/brand/manaforge-brand";

export function SeekSection() {
  return (
    <section
      aria-labelledby="seek-heading"
      className="relative overflow-hidden bg-[#1F2127] border border-[#2F323B] mf-section-radius px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-14 text-bone"
    >
      {/* Dezenter warmer Hintergrund-Akzent auf der linken Vorschau-Seite */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(48%_56%_at_28%_50%,rgba(242,122,51,0.07),transparent_72%)]"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Visual: Wanted Card -> Curved Arrow -> Discord #gesucht Mockup */}
        <div className="lg:col-span-7 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5">
          {/* Tilted Dark Anthracite Wanted Card */}
          <div className="w-[216px] sm:w-[210px] shrink-0 -rotate-[3deg] rounded-[24px] bg-[#16171B] border border-[#3B3F4A] text-bone p-4 shadow-[0_22px_44px_rgba(0,0,0,0.5)]">
            <p className="text-center font-extrabold text-[22px] tracking-[-0.025em] text-bone mb-3">
              Gesucht
            </p>
            <img
              src="/redesign/card-charizard-vstar.png"
              alt="Glurak VSTAR Wunschkarte"
              loading="lazy"
              width={434}
              height={618}
              className="w-full h-auto rounded-xl select-none"
            />
            <p className="text-center font-extrabold text-[14px] text-[#FF9B5E] mt-3 tabular-nums">
              Wunschpreis: 60 €
            </p>
          </div>

          {/* Hand-drawn Curved Ember Arrow */}
          <div className="shrink-0 py-1 sm:py-0" aria-hidden="true">
            <svg
              width="52"
              height="36"
              viewBox="0 0 52 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="rotate-90 sm:rotate-0 text-[#F27A33]"
            >
              <path
                d="M5 24 C16 10, 32 9, 44 19"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M36 10 L45 19.5 L33.5 22.5"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Discord #gesucht Channel Preview */}
          <div
            role="img"
            aria-label="Beispiel-Vorschau einer automatischen Suchmeldung im Discord-Kanal #gesucht"
            className="w-full max-w-[310px] rounded-[24px] bg-[#16171B] border border-[#2F323B] p-5 shadow-[0_22px_44px_rgba(0,0,0,0.45)] space-y-4"
          >
            <p className="font-extrabold text-[17px] tracking-[-0.015em] text-bone">
              <span className="text-[#F27A33]">#</span>gesucht
            </p>

            {/* Manacards+ Bot Post */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                <SwirlMark size={26} variant="light" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[13.5px] text-bone leading-tight">
                  <ManaCardsWordmark className="text-[13.5px] font-bold" />
                </p>
                <div className="mt-1.5 rounded-2xl bg-[#1F2127] border border-[#2F323B] p-2.5 flex items-center gap-3">
                  <img
                    src="/redesign/card-charizard-vstar.png"
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    width={434}
                    height={618}
                    className="w-11 h-auto rounded-md shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-[13px] text-bone leading-snug">
                      Neues Gesuch
                    </p>
                    <p className="text-[12px] text-[#FF9B5E] leading-snug mt-0.5 tabular-nums font-semibold">
                      Wunschpreis: 60 €
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Collector Reply */}
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="w-8 h-8 rounded-full bg-[#272A32] border border-[#F27A33]/40 text-[#FF9B5E] text-xs font-extrabold inline-flex items-center justify-center shrink-0 mt-0.5"
              >
                S
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[13.5px] text-bone leading-tight">
                  Sammler
                </p>
                <div className="mt-1.5 rounded-2xl bg-[#1F2127] border border-[#2F323B] px-3.5 py-2.5">
                  <p className="text-[12.5px] text-[#B4B7C2] leading-snug">
                    Die hab ich! Ich schreib dir.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Copy + CTA */}
        <div className="lg:col-span-5 space-y-5">
          <h2
            id="seek-heading"
            className="mf-h1 text-[clamp(32px,4.1vw,50px)] text-bone leading-[1.04]"
          >
            Wunschkarten
            <br />
            suchen &amp; finden
          </h2>

          <p className="text-[15.5px] sm:text-[17px] text-[#B4B7C2] leading-[1.52]">
            Poste dein Gesuch mit Wunschpreis. Es erscheint in Echtzeit im
            Discord-Kanal #gesucht, und andere Sammler melden sich direkt bei
            dir.
          </p>

          <div className="pt-1">
            <ForgeCta href="/looking-for">Wunschkarte posten</ForgeCta>
          </div>
        </div>
      </div>
    </section>
  );
}
