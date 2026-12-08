import Link from "next/link";
import { BTN_GOLD } from "@/lib/design-system";
import { cn } from "@/lib/utils";

export function ClosingSection() {
  return (
    <section
      aria-labelledby="closing-heading"
      className="py-6 sm:py-10 lg:py-12"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Community Photo */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[26px] sm:rounded-[30px] shadow-[0_22px_44px_rgba(10,5,18,0.45)]">
            <img
              src="/redesign/closing-community-trade.jpg"
              alt="Zwei Sammler tauschen geschützte Pokémon-Karten am Holztisch"
              loading="lazy"
              width={1305}
              height={718}
              className="w-full h-auto object-cover block"
            />
          </div>
        </div>

        {/* Right Copy + Warm Gold CTA */}
        <div className="lg:col-span-6 space-y-5">
          <h2
            id="closing-heading"
            className="mf-h1 text-[clamp(32px,4vw,48px)] text-bone leading-[1.06]"
          >
            Verifizierte TCG-
            <br className="hidden sm:inline" />
            Community &amp;
            <br />
            Discord Live-Sync
          </h2>

          <p className="text-[16px] sm:text-[17px] text-bone/80 leading-[1.5] max-w-[430px]">
            Jedes Inserat, jedes Gesuch und jeder Tausch landet live auf
            Discord.
          </p>

          <div className="pt-1">
            <Link
              href="/buy"
              className={cn(
                BTN_GOLD,
                "inline-flex items-center justify-center px-7 min-h-[50px] text-[15px]"
              )}
            >
              Zum Marktplatz
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
