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
      "-right-4 -bottom-4 sm:-right-5 sm:-bottom-5 md:-right-5 md:-bottom-5 lg:-right-6 lg:-bottom-6 w-[188px] sm:w-[235px] md:w-[240px] lg:w-[320px]",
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
      "-right-3 -bottom-4 sm:-right-4 sm:-bottom-5 md:-right-4 md:-bottom-5 lg:-right-5 lg:-bottom-6 w-[185px] sm:w-[230px] md:w-[235px] lg:w-[312px]",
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
      "-right-2 -bottom-3 sm:-right-3 sm:-bottom-4 md:-right-3 md:-bottom-4 lg:-right-4 lg:-bottom-5 w-[185px] sm:w-[232px] md:w-[232px] lg:w-[310px]",
  },
  {
    title: "Gesucht",
    description: "Wunschkarte posten. Sammler melden sich direkt bei dir.",
    href: "/looking-for",
    imageSrc: "/redesign/bento-seek.png",
    imageWidth: 758,
    imageHeight: 760,
    artClassName:
      "-right-5 -bottom-6 sm:-right-6 sm:-bottom-7 md:-right-6 md:-bottom-7 lg:-right-7 lg:-bottom-8 w-[182px] sm:w-[224px] md:w-[228px] lg:w-[298px]",
  },
];

/**
 * 2×2 Bento-Grid für die 4 Marktplatz-Kategorien:
 * - Querformat-Kacheln ab md: (1×4 auf schmalen Mobilgeräten für überlappungsfreien Text)
 * - Einheitliche Anthrazit-Tokens (bg-anvil, border-seam) mit Ember-Orange-Akzenten
 * - Großzügig skalierte, freigestellte Milchglas-Grafiken, die unten rechts sanft aus der Kachel laufen
 */
export function FacetQuickGrid() {
  return (
    <section aria-label="Plattform-Facetten">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {FACET_TILES.map((tile, index) => (
          <Link
            key={tile.href}
            href={tile.href}
            className="group relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-anvil hover:bg-anvil-hover border border-seam hover:border-gold/50 p-5 sm:p-7 lg:p-8 min-h-[224px] sm:min-h-[240px] md:min-h-[280px] lg:min-h-[304px] flex flex-col justify-between text-bone transition-all duration-300 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-3"
          >
            {/* Feine obere Lichtkante */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
            />

            {/* Dezenter warmer Glut-Schimmer hinter der Milchglas-Grafik */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(68%_78%_at_86%_86%,rgba(242,122,51,0.12),transparent_70%)] opacity-60 group-hover:opacity-100 transition-opacity duration-300"
            />

            {/* Top-Left Copy */}
            <div className="relative z-10 max-w-[56%] sm:max-w-[54%] md:max-w-[54%] lg:max-w-[50%]">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display font-extrabold text-[22px] sm:text-[26px] lg:text-[30px] tracking-[-0.025em] leading-[1.06] text-bone">
                  {tile.title}
                </h2>
                {tile.badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-gold text-night text-[11px] font-extrabold leading-none">
                    {tile.badge}
                  </span>
                )}
              </div>
              <p className="text-[13px] sm:text-[14.5px] lg:text-[15px] leading-[1.46] mt-2.5 font-medium text-muted line-clamp-3">
                {tile.description}
              </p>
            </div>

            {/* Bottom-Right Translucent Glass Illustration (bleeds cleanly off bottom-right edge) */}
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
                fetchPriority={index === 0 ? "high" : undefined}
                loading={index === 0 ? "eager" : "lazy"}
                className="w-full h-auto block drop-shadow-[0_12px_28px_rgba(242,122,51,0.16)]"
              />
            </div>

            {/* Bottom-Left Circular Arrow Button */}
            <div className="relative z-20 pt-5">
              <span
                aria-hidden="true"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center bg-anvil-hover border border-seam-strong text-bone shadow-[0_6px_16px_rgba(0,0,0,0.34)] transition-all duration-300 group-hover:bg-gold group-hover:border-gold group-hover:text-night group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(242,122,51,0.45)]"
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
