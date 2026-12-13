"use client";

import { useRef } from "react";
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
  imageSrc?: string;
  imageWidth?: number;
  imageHeight?: number;
  videoSrc?: string;
  videoPoster?: string;
  cutClassName: string;
  glowClassName: string;
  copyClassName: string;
  arrowClassName: string;
  artClassName?: string;
}

const BUY_VIDEO_PLAYBACK_RATE = 3; // 3.0s Original -> 1.0s beim Hovern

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
      "-right-4 -bottom-4 sm:-right-5 sm:-bottom-5 md:-right-4 md:bottom-auto md:top-3 lg:-right-5 lg:top-2 w-[188px] sm:w-[230px] md:w-[178px] lg:w-[266px]",
  },
  {
    slot: "tr",
    title: "Kaufen",
    badge: "Neu",
    description:
      "Geprüfte Karten von verifizierten Sammlern, ohne Käufergebühren.",
    href: "/buy",
    videoSrc: "/redesign/bento-buy-meowth.mp4",
    videoPoster: "/redesign/bento-buy-meowth-poster.webp",
    cutClassName: "mf-bento-cut-tr",
    glowClassName:
      "bg-[radial-gradient(65%_75%_at_86%_86%,rgba(242,122,51,0.12),transparent_72%)]",
    copyClassName:
      "order-1 max-w-[56%] sm:max-w-[52%] md:max-w-[56%] lg:max-w-[50%]",
    arrowClassName:
      "order-2 pt-5 md:pt-0 md:absolute md:top-6 md:right-6 lg:top-7 lg:right-7 self-start",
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
 * 2×2 Bento-Grid mit zentralem, frei drehendem Glutkranz-Mühlrad:
 * - Ab md: schneidet ein konkaver Viertelkreis alle 4 inneren Kachelecken sauber aus
 * - Kaufen-Kachel spielt beim Hovern/Fokus das Mauzi-Video in 3× Tempo (3 s -> 1 s) ab
 * - Auf Mobile (< md) klassischer 1×4-Stapel ohne Cutout
 */
export function FacetQuickGrid() {
  const buyVideoRef = useRef<HTMLVideoElement | null>(null);

  const handleBuyHoverStart = () => {
    const video = buyVideoRef.current;
    if (!video) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    video.defaultPlaybackRate = BUY_VIDEO_PLAYBACK_RATE;
    video.playbackRate = BUY_VIDEO_PLAYBACK_RATE;
    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {});
    }
  };

  const handleBuyHoverEnd = () => {
    const video = buyVideoRef.current;
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  return (
    <section aria-label="Plattform-Facetten" className="mf-bento-hub relative">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4">
        {FACET_TILES.map((tile, index) => {
          const isVideoTile = Boolean(tile.videoSrc);

          return (
            <Link
              key={tile.href}
              href={tile.href}
              onMouseEnter={isVideoTile ? handleBuyHoverStart : undefined}
              onMouseLeave={isVideoTile ? handleBuyHoverEnd : undefined}
              onFocus={isVideoTile ? handleBuyHoverStart : undefined}
              onBlur={isVideoTile ? handleBuyHoverEnd : undefined}
              className={cn(
                "mf-bento-cut group relative overflow-hidden rounded-[24px] sm:rounded-[28px] bg-anvil hover:bg-anvil-hover border border-seam hover:border-gold/55 p-5 sm:p-7 lg:p-8 min-h-[224px] sm:min-h-[240px] md:min-h-[324px] lg:min-h-[348px] flex flex-col justify-between text-bone transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-3",
                tile.cutClassName
              )}
            >
              {/* Feine obere Lichtkante */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.07] to-transparent z-10"
              />

              {/* Dezenter warmer Glut-Schimmer */}
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 z-0 opacity-60 group-hover:opacity-100 transition-opacity duration-300",
                  tile.glowClassName
                )}
              />

              {/* Video-Hintergrund für die Kaufen-Kachel (3s -> 1s beim Hovern, nahtlos auf Anthrazit) */}
              {tile.videoSrc && (
                <>
                  <video
                    ref={buyVideoRef}
                    src={tile.videoSrc}
                    poster={tile.videoPoster}
                    muted
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    onLoadedMetadata={(e) => {
                      e.currentTarget.defaultPlaybackRate =
                        BUY_VIDEO_PLAYBACK_RATE;
                      e.currentTarget.playbackRate = BUY_VIDEO_PLAYBACK_RATE;
                    }}
                    className="pointer-events-none select-none absolute inset-0 z-[2] w-full h-full object-cover object-right mix-blend-lighten transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
                  {/* Sanfter linker Kontrast-Scrim für klare Textlesbarkeit auch auf schmalen Viewports */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[4] bg-gradient-to-r from-anvil/95 via-anvil/55 to-transparent sm:from-anvil/85 sm:via-anvil/25 sm:to-transparent group-hover:from-anvil-hover/95 sm:group-hover:from-anvil-hover/85 transition-colors duration-300"
                  />
                </>
              )}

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

              {/* Translucent Glass Illustration (for image tiles) */}
              {tile.imageSrc && tile.imageWidth && tile.imageHeight && (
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
              )}

              {/* Circular Arrow Button */}
              <div className={cn("relative z-20", tile.arrowClassName)}>
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-11 h-11 rounded-full inline-flex items-center justify-center border border-seam-strong text-bone shadow-[0_6px_16px_rgba(0,0,0,0.34)] transition-all duration-300 group-hover:bg-gold group-hover:border-gold group-hover:text-night group-hover:scale-105 group-hover:shadow-[0_0_24px_rgba(242,122,51,0.45)]",
                    isVideoTile
                      ? "bg-night/80 backdrop-blur-xs"
                      : "bg-anvil-hover"
                  )}
                >
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Großes frei drehendes Glutkranz-Mühlrad im 4-Wege-Cutout — ohne Ring/Rahmen */}
      <div
        aria-hidden="true"
        className="hidden md:flex pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[232px] h-[232px] lg:w-[296px] lg:h-[296px] items-center justify-center"
      >
        <div className="relative w-full h-full">
          <GlutkranzMuehle variant="auth" />
        </div>
      </div>
    </section>
  );
}
