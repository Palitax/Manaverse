import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface FacetTile {
  title: string;
  badge?: string;
  description: string;
  href: string;
  surfaceClass: string;
  darkInk: boolean;
  visual: "sell" | "buy" | "trade" | "seek";
}

const FACET_TILES: FacetTile[] = [
  {
    title: "Verkaufen",
    description:
      "Karten oder ganze Sammlung einreichen. Rückmeldung innerhalb von 24 Stunden.",
    href: "/sell",
    surfaceClass: "mf-card-sell",
    darkInk: true,
    visual: "sell",
  },
  {
    title: "Kaufen",
    badge: "Neu",
    description:
      "Geprüfte Karten von verifizierten Sammlern, ohne Käufergebühren.",
    href: "/buy",
    surfaceClass: "mf-card-buy",
    darkInk: false,
    visual: "buy",
  },
  {
    title: "Tauschen",
    description:
      "Karten, Slabs und Sealed-Produkte 1:1 tauschen. Die ETV-Waage gleicht den Wert aus.",
    href: "/trade",
    surfaceClass: "mf-card-trade",
    darkInk: true,
    visual: "trade",
  },
  {
    title: "Gesucht",
    description: "Wunschkarte posten. Sammler melden sich direkt bei dir.",
    href: "/looking-for",
    surfaceClass: "mf-card-seek",
    darkInk: false,
    visual: "seek",
  },
];

export function FacetQuickGrid() {
  return (
    <section aria-label="Plattform-Facetten">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {FACET_TILES.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className={cn(
              tile.surfaceClass,
              "mf-grain group relative rounded-[24px] p-5 sm:p-6 min-h-[188px] sm:min-h-[214px] flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.99]",
              tile.darkInk ? "text-night" : "text-bone"
            )}
          >
            {/* Copy */}
            <div className="relative z-10 max-w-[82%] sm:max-w-[78%]">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-extrabold text-[22px] sm:text-[24px] tracking-[-0.03em] leading-none">
                  {tile.title}
                </h2>
                {tile.badge && (
                  <span className="px-2 py-0.5 rounded-full bg-gold text-night text-[10px] font-extrabold leading-none">
                    {tile.badge}
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "text-[12.5px] sm:text-[13px] leading-[1.42] mt-2.5 font-medium",
                  tile.darkInk ? "text-night/80" : "text-bone/85"
                )}
              >
                {tile.description}
              </p>
            </div>

            {/* Bottom-Left Circular Arrow Button */}
            <div className="relative z-10 pt-5">
              <span
                aria-hidden="true"
                className={cn(
                  "w-10 h-10 rounded-full inline-flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5",
                  tile.darkInk
                    ? "bg-night text-bone"
                    : "bg-bone text-night"
                )}
              >
                <ArrowRight className="w-4 h-4 stroke-[2.4]" />
              </span>
            </div>

            {/* Bottom-Right Peeking Card Visual */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute -bottom-3 right-2.5 sm:right-3 z-[3]"
            >
              {tile.visual === "sell" && (
                <img
                  src="/redesign/sell-psa-slab.png"
                  alt=""
                  width={120}
                  height={198}
                  className="w-[74px] sm:w-[82px] h-auto rotate-[8deg] drop-shadow-[0_12px_20px_rgba(20,10,30,0.38)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[5deg]"
                />
              )}
              {tile.visual === "buy" && (
                <img
                  src="/redesign/card-pikachu-ex.png"
                  alt=""
                  width={120}
                  height={168}
                  className="w-[76px] sm:w-[84px] h-auto -rotate-[7deg] drop-shadow-[0_12px_22px_rgba(14,8,28,0.46)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-[4deg]"
                />
              )}
              {tile.visual === "trade" && (
                <div className="relative w-[108px] sm:w-[116px] h-[100px] sm:h-[106px]">
                  <img
                    src="/redesign/card-pikachu-ar.png"
                    alt=""
                    width={96}
                    height={134}
                    className="absolute bottom-0 left-0 w-[62px] sm:w-[66px] h-auto -rotate-[12deg] drop-shadow-[0_10px_18px_rgba(20,10,30,0.3)]"
                  />
                  <img
                    src="/redesign/card-charizard-ex.png"
                    alt=""
                    width={96}
                    height={134}
                    className="absolute bottom-0 right-0 w-[68px] sm:w-[74px] h-auto rotate-[8deg] drop-shadow-[0_12px_20px_rgba(20,10,30,0.36)] transition-transform duration-300 group-hover:-translate-y-1"
                  />
                </div>
              )}
              {tile.visual === "seek" && (
                <img
                  src="/redesign/card-charizard-vstar.png"
                  alt=""
                  width={120}
                  height={168}
                  className="w-[76px] sm:w-[84px] h-auto rotate-[8deg] drop-shadow-[0_12px_22px_rgba(14,8,28,0.46)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[5deg]"
                />
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
