import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionBackdrop, type BackdropVariant } from "@/components/brand/manaforge-brand";
import { cn } from "@/lib/utils";

interface FacetTile {
  title: string;
  badge?: string;
  description: string;
  href: string;
  backdrop: BackdropVariant;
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
    backdrop: "sell",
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
    backdrop: "buy",
    surfaceClass: "mf-card-buy",
    darkInk: false,
    visual: "buy",
  },
  {
    title: "Tauschen",
    description:
      "Karten, Slabs und Sealed-Produkte 1:1 tauschen. Die ETV-Waage gleicht den Wert aus.",
    href: "/trade",
    backdrop: "trade",
    surfaceClass: "mf-card-trade",
    darkInk: true,
    visual: "trade",
  },
  {
    title: "Gesucht",
    description: "Wunschkarte posten. Sammler melden sich direkt bei dir.",
    href: "/looking-for",
    backdrop: "seek",
    surfaceClass: "mf-card-seek",
    darkInk: false,
    visual: "seek",
  },
];

/**
 * Marktplatz-Kacheln (.mk) — exakt nach Übergabe & beispiele.html:
 * - Desktop >= 900 px: Hover-Kachel wächst (flex-grow: 1.8), Nachbarn entsättigt
 * - Karte (.kt) hebt sich -14px & scale(1.07), Pfeil (.go) bekommt Gold-Ring + orangen Schein
 * - Mobile <= 640 px: 2 × 2 Kacheln, Kurztext (.ds) ausgeblendet
 */
export function FacetQuickGrid() {
  return (
    <section aria-label="Plattform-Facetten">
      <div className="mk">
        {FACET_TILES.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className={cn(
              tile.surfaceClass,
              "group p-5 sm:p-6 flex flex-col justify-between",
              tile.darkInk ? "text-night" : "text-bone"
            )}
          >
            <SectionBackdrop variant={tile.backdrop} priority />

            {/* Copy */}
            <div className="relative z-10 max-w-[82%] sm:max-w-[78%]">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-extrabold text-[22px] sm:text-[25px] tracking-[-0.025em] leading-none">
                  {tile.title}
                </h2>
                {tile.badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-gold text-night text-[11px] font-extrabold leading-none">
                    {tile.badge}
                  </span>
                )}
              </div>
              <p
                className={cn(
                  "ds text-[13px] sm:text-[13.5px] leading-[1.42] mt-2.5 font-medium",
                  tile.darkInk ? "text-night/82" : "text-bone/88"
                )}
              >
                {tile.description}
              </p>
            </div>

            {/* Bottom-Left Circular Arrow Button (.go) */}
            <div className="relative z-10 pt-5">
              <span
                aria-hidden="true"
                className={cn(
                  "go w-11 h-11 rounded-full inline-flex items-center justify-center",
                  tile.darkInk
                    ? "bg-night text-bone"
                    : "bg-bone text-night"
                )}
              >
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </span>
            </div>

            {/* Bottom-Right Peeking Card Visual (.kt) */}
            <div
              aria-hidden="true"
              className="kt pointer-events-none select-none absolute -bottom-3 right-2.5 sm:right-3 z-[3]"
            >
              {tile.visual === "sell" && (
                <img
                  src="/redesign/sell-psa-slab.png"
                  alt=""
                  width={120}
                  height={198}
                  className="w-[74px] sm:w-[88px] h-auto rotate-[8deg] drop-shadow-[0_12px_20px_rgba(20,10,30,0.4)]"
                />
              )}
              {tile.visual === "buy" && (
                <img
                  src="/redesign/card-pikachu-ex.png"
                  alt=""
                  width={120}
                  height={168}
                  className="w-[76px] sm:w-[90px] h-auto -rotate-[7deg] drop-shadow-[0_12px_22px_rgba(14,8,28,0.48)]"
                />
              )}
              {tile.visual === "trade" && (
                <div className="relative w-[108px] sm:w-[122px] h-[100px] sm:h-[112px]">
                  <img
                    src="/redesign/card-pikachu-ar.png"
                    alt=""
                    width={96}
                    height={134}
                    className="absolute bottom-0 left-0 w-[62px] sm:w-[70px] h-auto -rotate-[12deg] drop-shadow-[0_10px_18px_rgba(20,10,30,0.32)]"
                  />
                  <img
                    src="/redesign/card-charizard-ex.png"
                    alt=""
                    width={96}
                    height={134}
                    className="absolute bottom-0 right-0 w-[68px] sm:w-[78px] h-auto rotate-[8deg] drop-shadow-[0_12px_20px_rgba(20,10,30,0.38)]"
                  />
                </div>
              )}
              {tile.visual === "seek" && (
                <img
                  src="/redesign/card-charizard-vstar.png"
                  alt=""
                  width={120}
                  height={168}
                  className="w-[76px] sm:w-[90px] h-auto rotate-[8deg] drop-shadow-[0_12px_22px_rgba(14,8,28,0.48)]"
                />
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
