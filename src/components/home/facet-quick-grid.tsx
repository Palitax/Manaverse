import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GlutkranzMuehle } from "@/components/brand/manaforge-brand";
import { cn } from "@/lib/utils";

type TileSlot = "tl" | "tr" | "bl" | "br";

interface FacetTile {
  slot: TileSlot;
  title: string;
  badge?: string;
  description: string;
  href: string;
  imageSrc: string;
  imageWidth: number;
  imageHeight: number;
  cutClassName: string;
  glowClassName: string;
  copyClassName: string;
  arrowClassName: string;
  artClassName: string;
}

const FACET_TILES: FacetTile[] = [
  {
    slot: "tl",
    title: "Verkaufen",
    description:
      "Karten oder ganze Sammlung einreichen. Rückmeldung innerhalb von 24 Stunden.",
    href: "/sell",
    imageSrc: "/redesign/bento-sell.png",
    imageWidth: 720,
    imageHeight: 639,
    cutClassName: "mf-bento-cut-tl",
    glowClassName:
      "bg-[radial-gradient(62%_75%_at_92%_28%,rgba(242,122,51,0.12),transparent_72%)]",
    copyClassName:
      "order-1 max-w-[56%] sm:max-w-[54%] md:max-w-[49%] lg:max-w-[50%]",
    arrowClassName: "order-2 pt-5 md:pt-0 self-start",
    artClassName:
      "-right-4 -bottom-4 sm:-right-5 sm:-bottom-5 md:-right-4 md:bottom-auto md:top-3 lg:-right-5 lg:top-2 w-[188px] sm:w-[230px] md:w-[178px] lg:w-[278px]",
  },
  {
    slot: "tr",
    title: "Kaufen",
    badge: "Neu",
    description:
      "Geprüfte Karten von verifizierten Sammlern, ohne Käufergebühren.",
    href: "/buy",
    imageSrc: "/redesign/bento-buy.png",
    imageWidth: 720,
    imageHeight: 574,
    cutClassName: "mf-bento-cut-tr",
    glowClassName:
      "bg-[radial-gradient(65%_75%_at_86%_86%,rgba(242,122,51,0.12),transparent_72%)]",
    copyClassName:
      "order-1 max-w-[56%] sm:max-w-[54%] md:max-w-[66%] lg:max-w-[62%]",
    arrowClassName:
      "order-2 pt-5 md:pt-0 md:absolute md:top-6 md:right-6 lg:top-7 lg:right-7 self-start",
    artClassName:
      "-right-3 -bottom-4 sm:-right-4 sm:-bottom-5 md:-right-4 md:-bottom-5 lg:-right-5 lg:-bottom-6 w-[185px] sm:w-[228px] md:w-[218px] lg:w-[292px]",
  },
  {
    slot: "bl",
    title: "Tauschen",
    description:
      "Karten, Slabs und Sealed-Produkte 1:1 tauschen. Die ETV-Waage gleicht den Wert aus.",
    href: "/trade",
    imageSrc: "/redesign/bento-trade.png",
    imageWidth: 720,
    imageHeight: 508,
    cutClassName: "mf-bento-cut-bl",
    glowClassName:
      "bg-[radial-gradient(65%_75%_at_86%_86%,rgba(242,122,51,0.12),transparent_72%)]",
    copyClassName:
      "order-1 md:order-2 max-w-[56%] sm:max-w-[54%] md:max-w-[49%] lg:max-w-[49%]",
    arrowClassName: "order-2 md:order-1 pt-5 md:pt-0 self-start",
    artClassName:
      "-right-2 -bottom-3 sm:-right-3 sm:-bottom-4 md:-right-3 md:-bottom-4 lg:-right-4 lg:-bottom-5 w-[185px] sm:w-[228px] md:w-[184px] lg:w-[286px]",
  },
  {
    slot: "br",
    title: "Gesucht",
    description: "Wunschkarte posten. Sammler melden sich direkt bei dir.",
    href: "/looking-for",
    imageSrc: "/redesign/bento-seek.png",
    imageWidth: 758,
    imageHeight: 760,
    cutClassName: "mf-bento-cut-br",
    glowClassName:
      "bg-[radial-gradient(65%_75%_at_86%_86%,rgba(242,122,51,0.12),transparent_72%)]",
    copyClassName:
      "order-1 md:order-2 max-w-[56%] sm:max-w-[54%] md:max-w-[49%] lg:max-w-[48%]",
    arrowClassName:
      "order-2 md:order-1 pt-5 md:pt-0 self-start md:self-end",
    artClassName:
      "-right-5 -bottom-6 sm:-right-6 sm:-bottom-7 md:-right-6 md:-bottom-7 lg:-right-7 lg:-bottom-8 w-[182px] sm:w-[222px] md:w-[186px] lg:w-[282px]",
  },
];

/**
 * 2×2 Bento-Grid mit zentralem, drehendem Glutkranz-Mühlrad-Orb:
 * - Ab md: schneidet ein konkaver Viertelkreis alle 4 inneren Kachelecken sauber aus,
 *   sodass der animierte Glutkranz frei in der Mitte schwebt (wie im 4-Wege-Hub-Layout)
 * - Obere Reihe: Titel/Text oben; untere Reihe: Titel/Text unten (überlappungsfrei zum Cutout)
 * - Auf Mobile (< md) klassischer 1×4-Stapel ohne Cutout
 */
export function FacetQuickGrid() {
  return (
    <section aria-label="Plattform-Facetten" className="mf-bento-hub relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4">
        {FACET_TILES.map((tile, index) => (
          <Link
            key={tile.href}
            href={tile.href}
            className={cn(
              "mf-bento-cut group relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-anvil hover:bg-anvil-hover border border-seam hover:border-gold/55 p-5 sm:p-7 lg:p-8 min-h-[224px] sm:min-h-[240px] md:min-h-[286px] lg:min-h-[312px] flex flex-col justify-between text-bone transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-3",
              tile.cutClassName
            )}
          >
            {/* Feine obere Lichtkante */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
            />

            {/* Dezenter warmer Glut-Schimmer hinter der Milchglas-Grafik */}
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 z-0 opacity-60 group-hover:opacity-100 transition-opacity duration-300",
                tile.glowClassName
              )}
            />

            {/* Copy Block */}
            <div className={cn("relative z-10", tile.copyClassName)}>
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

            {/* Translucent Glass Illustration (bleeds cleanly off card edge) */}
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

            {/* Circular Arrow Button */}
            <div className={cn("relative z-20", tile.arrowClassName)}>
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

      {/* Zentrales schwebendes Glutkranz-Mühlrad im 4-Wege-Cutout (Desktop & Tablet ab md:) */}
      <div
        aria-hidden="true"
        className="hidden md:flex pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[152px] h-[152px] lg:w-[184px] lg:h-[184px] items-center justify-center"
      >
        {/* Weiche äußere Glut-Aura im dunklen Cutout-Graben */}
        <span className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(242,122,51,0.22)_0%,rgba(242,122,51,0.06)_52%,transparent_72%)]" />

        {/* Feiner äußerer orbitaler Technik-Ring */}
        <span className="absolute -inset-1.5 rounded-full border border-dashed border-gold/25" />

        {/* Geschliffener dunkler Anthrazit-Orb mit drehendem 6-Ebenen-Glutkranz */}
        <div className="relative w-full h-full rounded-full overflow-hidden bg-night border border-gold/35 shadow-[0_0_36px_rgba(242,122,51,0.24),inset_0_0_26px_rgba(242,122,51,0.14)]">
          {/* Subtile obere Glas-Reflektion */}
          <span className="pointer-events-none absolute inset-0 z-20 rounded-full bg-[radial-gradient(75%_45%_at_50%_0%,rgba(247,235,221,0.12),transparent_65%)] ring-1 ring-inset ring-white/10" />

          {/* Animiertes drehendes Glutkranz-Mühlrad */}
          <div className="relative w-full h-full scale-[0.94]">
            <GlutkranzMuehle variant="auth" />
          </div>
        </div>
      </div>
    </section>
  );
}
