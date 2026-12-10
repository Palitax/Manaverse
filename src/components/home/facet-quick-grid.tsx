import Link from "next/link";
import { ArrowRight, CheckCircle2, ShoppingBag } from "lucide-react";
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
 * Marktplatz-Kacheln (.mk):
 * - Desktop >= 900 px: 4 hohe Porträt-Kacheln mit vollflächigen Illustrationen,
 *   Hover-Kachel wächst (flex-grow: 1.55), Motiv hebt sich sanft (.kt)
 * - Tablet 641–899 px & Mobile <= 640 px: 2 × 2 Raster, Kurztext mobil ausgeblendet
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
              "group p-4 sm:p-6 flex flex-col justify-between",
              tile.darkInk ? "text-night" : "text-bone"
            )}
          >
            <SectionBackdrop variant={tile.backdrop} priority />

            {/* Top Copy */}
            <div className="relative z-10">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-extrabold text-[20px] sm:text-[26px] tracking-[-0.025em] leading-none">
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
                  "ds text-[13px] sm:text-[13.5px] leading-[1.42] mt-2.5 font-medium max-w-[240px]",
                  tile.darkInk ? "text-night/82" : "text-bone/88"
                )}
              >
                {tile.description}
              </p>
            </div>

            {/* Full-Bleed Tile Illustration (.kt) */}
            <div
              aria-hidden="true"
              className="kt pointer-events-none select-none absolute inset-x-0 bottom-0 z-[3] flex items-end justify-center"
            >
              {tile.visual === "sell" && (
                <div className="relative w-full">
                  <img
                    src="/redesign/tile-sell-art.png"
                    alt=""
                    width={760}
                    height={695}
                    className="w-full h-auto block drop-shadow-[0_14px_24px_rgba(29,20,38,0.22)]"
                  />
                  {/* Schwebende Preis-Pille wie in der Vorlage */}
                  <span className="hidden sm:inline-flex items-center gap-1 absolute right-[7%] top-[36%] px-3 py-1.5 rounded-full bg-[#B5651D]/45 backdrop-blur-sm border border-white/45 text-bone text-[12px] font-extrabold tabular-nums shadow-[0_8px_18px_rgba(64,28,8,0.24)]">
                    + 45,00 €
                  </span>
                </div>
              )}

              {tile.visual === "buy" && (
                <div className="relative w-full">
                  <img
                    src="/redesign/tile-buy-art.png"
                    alt=""
                    width={760}
                    height={693}
                    className="w-full h-auto block drop-shadow-[0_16px_28px_rgba(14,8,28,0.42)]"
                  />
                  {/* Schwebende Preis- & Gebühren-Pillen */}
                  <div className="hidden sm:flex flex-col items-end gap-1.5 absolute right-[6%] top-[10%]">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/16 backdrop-blur-sm border border-white/25 text-bone text-[12px] font-extrabold tabular-nums -rotate-[6deg] shadow-[0_8px_20px_rgba(14,8,34,0.34)]">
                      <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                      <span>3.200 €</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/14 backdrop-blur-sm border border-white/22 text-bone/95 text-[10.5px] font-bold -rotate-[4deg] shadow-[0_6px_16px_rgba(14,8,34,0.28)]">
                      <CheckCircle2 className="w-3 h-3 text-[#65E59A] shrink-0" />
                      <span>0 % Gebühren</span>
                    </span>
                  </div>
                </div>
              )}

              {tile.visual === "trade" && (
                <div className="relative w-full pb-2 sm:pb-3">
                  <img
                    src="/redesign/tile-trade-art.png"
                    alt=""
                    width={760}
                    height={620}
                    className="w-full h-auto block drop-shadow-[0_14px_24px_rgba(14,32,28,0.26)]"
                  />
                </div>
              )}

              {tile.visual === "seek" && (
                <div className="relative w-[62%] sm:w-[58%] max-w-[175px] mb-5 sm:mb-7">
                  <img
                    src="/redesign/card-rayquaza-goldstar.png"
                    alt=""
                    width={600}
                    height={825}
                    className="w-full h-auto block rounded-[6px] drop-shadow-[0_18px_32px_rgba(12,5,20,0.62)]"
                  />
                  <img
                    src="/redesign/tile-seek-qmark.png"
                    alt=""
                    width={420}
                    height={658}
                    className="absolute -right-[16%] -bottom-[10%] w-[44%] h-auto block drop-shadow-[0_10px_24px_rgba(244,198,103,0.58)]"
                  />
                </div>
              )}
            </div>

            {/* Bottom-Left Circular Arrow Button (.go) */}
            <div className="relative z-20 pt-4">
              <span
                aria-hidden="true"
                className="go w-10 h-10 sm:w-11 sm:h-11 rounded-full inline-flex items-center justify-center bg-bone text-night shadow-[0_6px_16px_rgba(16,8,26,0.25)]"
              >
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
