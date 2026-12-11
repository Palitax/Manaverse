import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface FacetTile {
  title: string;
  badge?: string;
  description: string;
  href: string;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  artClassName: string;
}

const FACET_TILES: FacetTile[] = [
  {
    title: "Verkaufen",
    description:
      "Karten oder ganze Sammlung einreichen. Rückmeldung innerhalb von 24 Stunden.",
    href: "/sell",
    imageSrc: "/redesign/bento-sell.png",
    imageWidth: 720,
    imageHeight: 639,
    artClassName:
      "right-0 sm:right-1 lg:right-2 bottom-1 sm:bottom-2 w-[46%] sm:w-[47%] max-w-[250px]",
  },
  {
    title: "Kaufen",
    badge: "Neu",
    description:
      "Geprüfte Karten von verifizierten Sammlern, ohne Käufergebühren.",
    href: "/buy",
    imageSrc: "/redesign/bento-buy.png",
    imageWidth: 720,
    imageHeight: 574,
    artClassName:
      "right-3 sm:right-5 lg:right-6 bottom-3 sm:bottom-4 w-[43%] sm:w-[45%] max-w-[238px]",
  },
  {
    title: "Tauschen",
    description:
      "Karten, Slabs und Sealed-Produkte 1:1 tauschen. Die ETV-Waage gleicht den Wert aus.",
    href: "/trade",
    imageSrc: "/redesign/bento-trade.png",
    imageWidth: 720,
    imageHeight: 508,
    artClassName:
      "right-3 sm:right-5 lg:right-6 bottom-4 sm:bottom-5 w-[44%] sm:w-[46%] max-w-[244px]",
  },
  {
    title: "Gesucht",
    description: "Wunschkarte posten. Sammler melden sich direkt bei dir.",
    href: "/looking-for",
    imageSrc: "/redesign/bento-seek.png",
    imageWidth: 720,
    imageHeight: 720,
    artClassName:
      "right-3 sm:right-5 lg:right-6 bottom-2 sm:bottom-3 w-[38%] sm:w-[40%] max-w-[210px]",
  },
];

/**
 * 2×2 Bento-Grid für die 4 Marktplatz-Kategorien:
 * - Querformat-Kacheln angelehnt an das 4er-Bento-Raster
 * - Schlichtes Anthrazit (#1F2127) mit dezenten orangenen Glut-Akzenten (#F27A33)
 * - Freigestellte Milchglas-Grafiken rechts unten, Titel/Text oben links, Pfeil unten links
 */
export function FacetQuickGrid() {
  return (
    <section aria-label="Plattform-Facetten">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        {FACET_TILES.map((tile) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="group relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-[#1F2127] hover:bg-[#23262E] border border-[#2F323B] hover:border-[#F27A33]/50 p-5 sm:p-7 lg:p-8 min-h-[205px] sm:min-h-[250px] lg:min-h-[285px] flex flex-col justify-between text-bone transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#F27A33] focus-visible:outline-offset-3"
          >
            {/* Feine obere Lichtkante */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
            />

            {/* Dezenter warmer Glut-Schimmer hinter der Milchglas-Grafik */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(68%_78%_at_86%_86%,rgba(242,122,51,0.11),transparent_70%)] opacity-60 group-hover:opacity-100 transition-opacity duration-300"
            />

            {/* Top-Left Copy */}
            <div className="relative z-10 max-w-[58%] sm:max-w-[56%] lg:max-w-[54%]">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display font-extrabold text-[22px] sm:text-[26px] lg:text-[30px] tracking-[-0.025em] leading-[1.06] text-bone">
                  {tile.title}
                </h2>
                {tile.badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F27A33] text-[#16171B] text-[11px] font-extrabold leading-none">
                    {tile.badge}
                  </span>
                )}
              </div>
              <p className="text-[13.5px] sm:text-[14.5px] lg:text-[15px] leading-[1.48] mt-2.5 font-medium text-[#B4B7C2]">
                {tile.description}
              </p>
            </div>

            {/* Bottom-Right Translucent Glass Illustration */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none select-none absolute z-[2] flex items-end justify-end transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04] motion-reduce:transition-none",
                tile.artClassName
              )}
            >
              <img
                src={tile.imageSrc}
                alt=""
                width={tile.imageWidth}
                height={tile.imageHeight}
                fetchPriority="high"
                className="w-full h-auto block drop-shadow-[0_12px_28px_rgba(242,122,51,0.14)]"
              />
            </div>

            {/* Bottom-Left Circular Arrow Button */}
            <div className="relative z-20 pt-5">
              <span
                aria-hidden="true"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center bg-[#272A32] border border-[#3B3F4A] text-bone shadow-[0_6px_16px_rgba(0,0,0,0.34)] transition-all duration-300 group-hover:bg-[#F27A33] group-hover:border-[#F27A33] group-hover:text-[#16171B] group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(242,122,51,0.45)]"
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
