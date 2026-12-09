import {
  ForgeCta,
  GlutkranzMuehle,
  SectionBackdrop,
} from "@/components/brand/manaforge-brand";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mf-card-hero mf-grain mf-section-radius px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-16"
    >
      <SectionBackdrop variant="hero" priority />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Copy + Primary Glut-Button */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <h1
            id="hero-heading"
            className="mf-display text-[clamp(44px,6.4vw,78px)] text-bone leading-[0.98]"
          >
            Vier Facetten,
            <br />
            eine
            <br />
            Community.
          </h1>

          <p className="text-[16px] sm:text-[18px] text-bone/88 max-w-[440px] leading-[1.52]">
            Verkaufen, kaufen, tauschen und suchen: die Plattform für die
            Community von Manacards, direkt mit Discord verbunden.
          </p>

          <div className="pt-1">
            <ForgeCta href="/buy">Zum Marktplatz</ForgeCta>
          </div>
        </div>

        {/* Right Visual: 6-Layer Animated Glutkranz-Mühlrad + 3 Fanned Cards (±15°) */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="relative w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[460px] aspect-square flex items-center justify-center select-none">
            {/* 6-Ebenen Logo-Mühlrad hinter den Karten */}
            <GlutkranzMuehle variant="hero" />

            {/* Back-Left Card: Mew (-15°) */}
            <img
              src="/redesign/card-mew.png"
              alt="Mew Sammelkarte"
              width={434}
              height={618}
              className="relative z-10 w-[34%] -mr-[14%] translate-y-[4%] -rotate-[15deg] drop-shadow-[0_18px_28px_rgba(14,8,24,0.56)] transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1.5"
            />

            {/* Center Front Hero Card: Pikachu ex (straight) */}
            <img
              src="/redesign/card-pikachu-ex.png"
              alt="Pikachu ex Illustration Rare Sammelkarte"
              fetchPriority="high"
              width={733}
              height={1024}
              className="relative z-20 w-[43%] drop-shadow-[0_26px_42px_rgba(14,8,24,0.68)] transition-transform duration-300 motion-reduce:transition-none hover:scale-[1.03]"
            />

            {/* Back-Right Card: Gardevoir ex (+15°) */}
            <img
              src="/redesign/card-gardevoir.png"
              alt="Guardevoir ex Sammelkarte"
              width={434}
              height={618}
              className="relative z-10 w-[34%] -ml-[14%] translate-y-[4%] rotate-[15deg] drop-shadow-[0_18px_28px_rgba(14,8,24,0.56)] transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1.5"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
