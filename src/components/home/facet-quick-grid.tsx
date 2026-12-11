import Link from "next/link";
import { ArrowRight, CheckCircle2, ShoppingBag } from "lucide-react";

interface FacetTile {
  title: string;
  badge?: string;
  description: string;
  href: string;
  visual: "sell" | "buy" | "trade" | "seek";
}

const FACET_TILES: FacetTile[] = [
  {
    title: "Verkaufen",
    description:
      "Karten oder ganze Sammlung einreichen. Rückmeldung innerhalb von 24 Stunden.",
    href: "/sell",
    visual: "sell",
  },
  {
    title: "Kaufen",
    badge: "Neu",
    description:
      "Geprüfte Karten von verifizierten Sammlern, ohne Käufergebühren.",
    href: "/buy",
    visual: "buy",
  },
  {
    title: "Tauschen",
    description:
      "Karten, Slabs und Sealed-Produkte 1:1 tauschen. Die ETV-Waage gleicht den Wert aus.",
    href: "/trade",
    visual: "trade",
  },
  {
    title: "Gesucht",
    description: "Wunschkarte posten. Sammler melden sich direkt bei dir.",
    href: "/looking-for",
    visual: "seek",
  },
];

/**
 * Marktplatz-Kacheln (.mk.mk-anthracite):
 * - Schlichtes dunkles Anthrazit (#1F2127) mit dezenten orangenen Glut-Akzenten
 * - Desktop >= 900 px: 4 Porträt-Kacheln, Hover-Kachel wächst (flex-grow: 1.55)
 * - Tablet 641–899 px & Mobile <= 640 px: 2 × 2 Raster, Kurztext mobil ausgeblendet
 */
export function FacetQuickGrid() {
  return (
    <section aria-label="Plattform-Facetten">
      <div className="mk mk-anthracite">
        {FACET_TILES.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="group p-4 sm:p-6 flex flex-col justify-between text-bone"
          >
            {/* Sehr dezenter warmer Boden-Schein für Tiefenwirkung hinter der Grafik */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(110%_72%_at_50%_100%,rgba(242,122,51,0.09),transparent_68%)] opacity-60 group-hover:opacity-100 transition-opacity duration-300"
            />

            {/* Top Copy */}
            <div className="relative z-10">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display font-extrabold text-[20px] sm:text-[26px] tracking-[-0.025em] leading-none text-bone">
                  {tile.title}
                </h2>
                {tile.badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F27A33] text-[#16171B] text-[11px] font-extrabold leading-none">
                    {tile.badge}
                  </span>
                )}
              </div>
              <p className="ds text-[13px] sm:text-[13.5px] leading-[1.42] mt-2.5 font-medium max-w-[240px] text-[#B4B7C2]">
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
                    className="w-full h-auto block drop-shadow-[0_16px_28px_rgba(0,0,0,0.48)]"
                  />
                  {/* Schwebende Preis-Pille */}
                  <span className="hidden sm:inline-flex items-center gap-1 absolute right-[7%] top-[36%] px-3 py-1.5 rounded-full bg-[#16171B]/90 backdrop-blur-md border border-[#F27A33]/40 text-[#FF9B5E] text-[12px] font-extrabold tabular-nums shadow-[0_8px_20px_rgba(0,0,0,0.42)]">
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
                    className="w-full h-auto block drop-shadow-[0_16px_28px_rgba(0,0,0,0.52)]"
                  />
                  {/* Schwebende Preis- & Gebühren-Pillen */}
                  <div className="hidden sm:flex flex-col items-end gap-1.5 absolute right-[6%] top-[10%]">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#16171B]/90 backdrop-blur-md border border-[#3B3F4A] text-bone text-[12px] font-extrabold tabular-nums -rotate-[6deg] shadow-[0_8px_20px_rgba(0,0,0,0.45)]">
                      <ShoppingBag className="w-3.5 h-3.5 text-[#F27A33] shrink-0" />
                      <span>3.200 €</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#16171B]/90 backdrop-blur-md border border-[#2F323B] text-[#B4B7C2] text-[10.5px] font-bold -rotate-[4deg] shadow-[0_6px_16px_rgba(0,0,0,0.38)]">
                      <CheckCircle2 className="w-3 h-3 text-[#F27A33] shrink-0" />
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
                    className="w-full h-auto block drop-shadow-[0_16px_28px_rgba(0,0,0,0.48)]"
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
                    className="w-full h-auto block rounded-[6px] drop-shadow-[0_18px_32px_rgba(0,0,0,0.62)]"
                  />
                  <img
                    src="/redesign/tile-seek-qmark.png"
                    alt=""
                    width={420}
                    height={658}
                    className="absolute -right-[16%] -bottom-[10%] w-[44%] h-auto block drop-shadow-[0_10px_24px_rgba(242,122,51,0.42)]"
                  />
                </div>
              )}
            </div>

            {/* Bottom-Left Circular Arrow Button (.go) */}
            <div className="relative z-20 pt-4">
              <span
                aria-hidden="true"
                className="go w-10 h-10 sm:w-11 sm:h-11 rounded-full inline-flex items-center justify-center bg-[#272A32] border border-[#3B3F4A] text-bone shadow-[0_6px_16px_rgba(0,0,0,0.34)] transition-colors duration-300"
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
