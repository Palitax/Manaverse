import Link from "next/link";
import { BTN_PRIMARY } from "@/lib/design-system";
import { cn } from "@/lib/utils";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="mf-card-hero mf-grain rounded-[28px] sm:rounded-[34px] px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Copy + Primary CTA */}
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

          <p className="text-[16px] sm:text-[18px] text-bone/85 max-w-[440px] leading-[1.52]">
            Verkaufen, kaufen, tauschen und suchen: die Plattform für die
            Community von Manacards, direkt mit Discord verbunden.
          </p>

          <div className="pt-1">
            <Link
              href="/buy"
              className={cn(
                BTN_PRIMARY,
                "inline-flex items-center justify-center px-7 min-h-[50px] text-[15px] tracking-[-0.01em]"
              )}
            >
              Zum Marktplatz
            </Link>
          </div>
        </div>

        {/* Right Visual: 3D Obsidian-Lava Swirl + 3 Fanned Pokémon Cards */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <div className="relative w-full max-w-[360px] sm:max-w-[440px] lg:max-w-[490px] aspect-square flex items-center justify-center select-none">
            {/* 3D Obsidian-Lava Swirl Emblem */}
            <img
              src="/redesign/hero-swirl-3d.png"
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              width={1100}
              height={1088}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none drop-shadow-[0_14px_34px_rgba(20,10,32,0.45)]"
            />

            {/* Back-Left Card: Mew */}
            <img
              src="/redesign/card-mew.png"
              alt="Mew Sammelkarte"
              width={434}
              height={618}
              className="relative z-10 w-[34%] -mr-[14%] translate-y-[4%] -rotate-[12deg] drop-shadow-[0_18px_28px_rgba(14,8,24,0.52)] transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1"
            />

            {/* Center Front Hero Card: Pikachu ex */}
            <img
              src="/redesign/card-pikachu-ex.png"
              alt="Pikachu ex Illustration Rare Sammelkarte"
              fetchPriority="high"
              width={733}
              height={1024}
              className="relative z-20 w-[43%] drop-shadow-[0_26px_42px_rgba(14,8,24,0.62)] transition-transform duration-300 motion-reduce:transition-none hover:scale-[1.03]"
            />

            {/* Back-Right Card: Gardevoir ex */}
            <img
              src="/redesign/card-gardevoir.png"
              alt="Guardevoir ex Sammelkarte"
              width={434}
              height={618}
              className="relative z-10 w-[34%] -ml-[14%] translate-y-[5%] rotate-[11deg] drop-shadow-[0_18px_28px_rgba(14,8,24,0.52)] transition-transform duration-300 motion-reduce:transition-none hover:-translate-y-1"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
