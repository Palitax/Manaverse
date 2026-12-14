"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

interface PillarTile {
  id: "buy" | "sell" | "trade" | "seek";
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  accentHex: string;
  accentBright: string;
  accentRgb: string;
  artObjectPosition?: string;
}

const PILLAR_TILES: PillarTile[] = [
  {
    id: "buy",
    eyebrow: "Angebote",
    title: "Kaufen",
    description:
      "Stöbere durch aktuelle Angebote und sichere dir Karten und Sammlerstücke zum fairen Preis.",
    href: "/buy",
    imageSrc: "/redesign/pillar-pikachu.webp",
    imageAlt: "Pikachu mit leuchtenden Elektro-Blitzen",
    accentHex: "#F7C948",
    accentBright: "#FFE57F",
    accentRgb: "247, 201, 72",
    artObjectPosition: "center 34%",
  },
  {
    id: "sell",
    eyebrow: "Inserieren",
    title: "Verkaufen",
    description:
      "Stelle deine Karten in wenigen Schritten ein und erreiche Sammler, die genau danach suchen.",
    href: "/sell",
    imageSrc: "/redesign/pillar-charmander.webp",
    imageAlt: "Glumanda umgeben von glühenden Flammen",
    accentHex: "#F27A33",
    accentBright: "#FF9B5E",
    accentRgb: "242, 122, 51",
    artObjectPosition: "center 38%",
  },
  {
    id: "trade",
    eyebrow: "Tauschbörse",
    title: "Tauschen",
    description:
      "Biete doppelte Karten an und tausche direkt mit anderen Sammlern – ganz ohne Geld.",
    href: "/trade",
    imageSrc: "/redesign/pillar-squirtle.webp",
    imageAlt: "Schiggy umgeben von leuchtenden Wasserwellen",
    accentHex: "#38BDF8",
    accentBright: "#7DD3FC",
    accentRgb: "56, 189, 248",
    artObjectPosition: "center 38%",
  },
  {
    id: "seek",
    eyebrow: "Gesuche",
    title: "Gesucht",
    description:
      "Dir fehlt noch eine Karte? Erstelle ein Gesuch und lass dich von Anbietern finden.",
    href: "/looking-for",
    imageSrc: "/redesign/pillar-bulbasaur.webp",
    imageAlt: "Bisasam mit leuchtenden Blättern und Ranken",
    accentHex: "#4ADE80",
    accentBright: "#86EFAC",
    accentRgb: "74, 222, 128",
    artObjectPosition: "center 36%",
  },
];

const SPRING_CONFIG = { stiffness: 120, damping: 20, mass: 0.4 };

function DesktopDiagonalTile({
  tile,
  index,
  state,
  canParallax,
  onActivate,
}: {
  tile: PillarTile;
  index: number;
  state: "idle" | "active" | "dim";
  canParallax: boolean;
  onActivate: () => void;
}) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, SPRING_CONFIG);
  const springY = useSpring(rawY, SPRING_CONFIG);

  const isActive = state === "active";
  const isDim = state === "dim";

  useEffect(() => {
    if (!isActive) {
      rawX.set(0);
      rawY.set(0);
    }
  }, [isActive, rawX, rawY]);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (!canParallax || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * -16);
    rawY.set(ny * -10);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType === "mouse") {
      onActivate();
    }
  };

  const isFirst = index === 0;

  return (
    <Link
      href={tile.href}
      data-state={state}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onFocus={onActivate}
      style={
        {
          "--tile-index": index,
          "--tile-accent": tile.accentHex,
          "--tile-accent-bright": tile.accentBright,
          "--tile-rgb": tile.accentRgb,
        } as React.CSSProperties
      }
      className="mf-diag-tile group block text-bone no-underline"
    >
      {/* Farblich passender Backlight-Glow hinter der aktiven Kachel */}
      <span
        aria-hidden="true"
        style={{
          background: `radial-gradient(80% 78% at 50% 48%, rgba(${tile.accentRgb}, 0.65) 0%, rgba(${tile.accentRgb}, 0.16) 58%, transparent 78%)`,
        }}
        className={cn(
          "pointer-events-none absolute -inset-[5%] -z-10 blur-[36px] transition-opacity duration-400",
          isActive ? "opacity-75" : isDim ? "opacity-0" : "opacity-10"
        )}
      />

      {/* Schräges Clip-Fenster mit leuchtendem 1.5px-Rahmen auf allen 4 Seiten */}
      <div className="mf-diag-clip">
        {/* Gegen-geskewter Container für 100% unverzerrtes Artwork und gerade Typografie */}
        <div className="mf-diag-inner flex flex-col justify-between">
          {/* Vollflächiges Pokémon-Artwork mit Framer-Motion-Parallaxe */}
          <motion.div
            aria-hidden="true"
            style={canParallax ? { x: springX, y: springY } : undefined}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <img
              src={tile.imageSrc}
              alt={tile.imageAlt}
              width={768}
              height={1024}
              loading="eager"
              decoding="async"
              fetchPriority={index === 0 ? "high" : undefined}
              style={{ objectPosition: tile.artObjectPosition || "center 36%" }}
              className="mf-diag-art select-none"
            />
          </motion.div>

          {/* Subtiler oberer & starker unterer Kontrast-Scrim für klare Textlesbarkeit */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
            style={{
              background:
                "linear-gradient(to bottom, rgba(5,6,8,0.78) 0%, rgba(5,6,8,0.18) 18%, transparent 36%, rgba(5,6,8,0.22) 56%, rgba(5,6,8,0.82) 74%, rgba(5,6,8,0.96) 100%)",
            }}
          />

          {/* GPU-freundliches Dim-Overlay für Nachbarkacheln */}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 z-[3] bg-[#050608] transition-opacity duration-350",
              isActive ? "opacity-0" : isDim ? "opacity-55" : "opacity-20"
            )}
          />

          {/* Oberes Kategorie-Eyebrow (exakt an der oberen linken Parallelogramm-Kante ausgerichtet) */}
          <div
            className={cn(
              "relative z-10 pt-5 xl:pt-6 pl-[calc(var(--diag-shear)+1.35rem)] pr-5 transition-opacity duration-300",
              isDim ? "opacity-45" : "opacity-100"
            )}
          >
            <span
              style={{ color: tile.accentBright }}
              className="inline-block font-mono text-[11px] xl:text-xs font-extrabold italic uppercase tracking-[0.18em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
            >
              {tile.eyebrow}
            </span>
          </div>

          {/* Unterer zentrierter Copy- & CTA-Block (exakt mittig im unteren Parallelogramm-Bereich) */}
          <div
            className={cn(
              "relative z-10 pb-7 xl:pb-9 flex flex-col items-center text-center transition-all duration-350 pr-[calc(var(--diag-shear)+1.25rem)]",
              isFirst
                ? "pl-[calc(var(--diag-shear)/2+1.25rem)]"
                : "pl-5"
            )}
          >
            <h2
              className={cn(
                "font-display font-extrabold italic uppercase tracking-[-0.02em] leading-[0.98] text-bone drop-shadow-[0_4px_18px_rgba(0,0,0,0.92)] transition-transform duration-400 motion-reduce:transition-none",
                "text-[clamp(26px,2.35vw,38px)]",
                isActive && "scale-[1.12]",
                isDim && "opacity-65 scale-[0.94]"
              )}
            >
              {tile.title}
            </h2>

            <p
              className={cn(
                "mt-2.5 w-[min(275px,100%)] text-[12.5px] xl:text-[13.5px] leading-[1.48] text-bone/85 font-medium drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] transition-opacity duration-300",
                isDim ? "opacity-40" : "opacity-95"
              )}
            >
              {tile.description}
            </p>

            <span
              style={{ color: tile.accentBright }}
              className={cn(
                "mt-4 inline-flex items-center gap-2 font-mono text-[11px] xl:text-xs font-extrabold uppercase tracking-[0.15em] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] transition-all duration-300",
                isDim ? "opacity-35" : "opacity-100"
              )}
            >
              <span>Bereich öffnen</span>
              <ArrowRight
                className={cn(
                  "w-3.5 h-3.5 stroke-[2.5] transition-transform duration-300 motion-reduce:transition-none",
                  isActive && "translate-x-1"
                )}
              />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/**
 * Vollbreites 4-Spalten-Diagonal-Hero-Accordion:
 * - Desktop >= 1024px: 4 schräge Parallelogramm-Kacheln über volle Bildschirmbreite,
 *   Hover expandiert mit elementarem Pokémon-Glow & Framer-Motion-Parallaxe
 * - Tablet 640–1023px: 2×2 leicht geschrägte Kacheln über volle Breite
 * - Mobile < 640px (Extralocke): 4 gestapelte diagonale Energie-Bänder, direkter 1-Tap-Link
 */
export function FacetQuickGrid() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [canParallax, setCanParallax] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setCanParallax(hoverQuery.matches && !motionQuery.matches);
    };
    update();

    hoverQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);
    return () => {
      hoverQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  const handleRowPointerLeave = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const handleRowBlur = useCallback(
    (e: React.FocusEvent<HTMLDivElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
        setActiveIndex(null);
      }
    },
    []
  );

  return (
    <section
      aria-label="Marktplatz-Bereiche"
      className="mf-diag-section relative w-full overflow-x-clip overflow-y-visible bg-night"
    >
      {/* 1. DESKTOP (>= 1024px): Vollbreites 4-Spalten-Diagonal-Accordion */}
      <div
        className="hidden lg:block w-full"
        onPointerLeave={handleRowPointerLeave}
        onBlur={handleRowBlur}
      >
        <div className="mf-diag-row">
          {PILLAR_TILES.map((tile, index) => {
            const state: "idle" | "active" | "dim" =
              activeIndex === null
                ? "idle"
                : activeIndex === index
                ? "active"
                : "dim";

            return (
              <DesktopDiagonalTile
                key={tile.id}
                tile={tile}
                index={index}
                state={state}
                canParallax={canParallax}
                onActivate={() => setActiveIndex(index)}
              />
            );
          })}
        </div>
      </div>

      {/* 2. TABLET (640px – 1023px): 2×2 leicht geschrägte Panorama-Kacheln */}
      <div className="hidden sm:grid lg:hidden grid-cols-2 gap-3.5 px-5 pt-3 pb-2">
        {PILLAR_TILES.map((tile, index) => (
          <Link
            key={tile.id}
            href={tile.href}
            style={
              {
                "--tile-accent": tile.accentHex,
                "--tile-rgb": tile.accentRgb,
              } as React.CSSProperties
            }
            className="mf-diag-tablet-tile group block h-[clamp(270px,36svh,350px)] text-bone no-underline focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-[-3px]"
          >
            <div className="mf-diag-tablet-inner flex flex-col justify-between p-5">
              <img
                src={tile.imageSrc}
                alt={tile.imageAlt}
                width={768}
                height={1024}
                loading="eager"
                fetchPriority={index === 0 ? "high" : undefined}
                style={{ objectPosition: tile.artObjectPosition || "center 36%" }}
                className="pointer-events-none select-none absolute -inset-x-4 inset-y-0 w-[calc(100%+2rem)] h-full object-cover transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 inset-y-0 z-[1]"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(5,6,8,0.72) 0%, transparent 28%, rgba(5,6,8,0.76) 66%, rgba(5,6,8,0.96) 100%)",
                }}
              />

              <span
                style={{ color: tile.accentBright }}
                className="relative z-10 font-mono text-[11px] font-extrabold italic uppercase tracking-[0.16em]"
              >
                {tile.eyebrow}
              </span>

              <div className="relative z-10 flex flex-col items-center text-center">
                <h2 className="font-display font-extrabold italic uppercase text-[26px] leading-none tracking-[-0.02em] text-bone drop-shadow-[0_3px_12px_rgba(0,0,0,0.9)]">
                  {tile.title}
                </h2>
                <p className="mt-2 text-xs leading-[1.45] text-bone/85 max-w-[260px] line-clamp-2 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {tile.description}
                </p>
                <span
                  style={{ color: tile.accentBright }}
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-extrabold uppercase tracking-[0.14em]"
                >
                  <span>Bereich öffnen</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* 3. MOBILE (< 640px, Extralocke): 4 gestapelte diagonale Energie-Bänder */}
      <div className="sm:hidden flex flex-col gap-3 px-3.5 pt-2.5 pb-2">
        {PILLAR_TILES.map((tile, index) => (
          <Link
            key={tile.id}
            href={tile.href}
            style={
              {
                "--tile-accent": tile.accentHex,
                "--tile-rgb": tile.accentRgb,
              } as React.CSSProperties
            }
            className="mf-diag-mobile-band group block min-h-[126px] h-[clamp(124px,calc((100svh-10rem)/4-10px),164px)] text-bone no-underline focus-visible:outline-2 focus-visible:outline-gold focus-visible:outline-offset-[-3px]"
          >
            {/* Subtiler seitlicher Akzent-Glow */}
            <span
              aria-hidden="true"
              style={{
                background: `radial-gradient(60% 90% at 88% 50%, rgba(${tile.accentRgb}, 0.22), transparent 72%)`,
              }}
              className="pointer-events-none absolute inset-0 z-0"
            />

            <div className="mf-diag-mobile-inner relative z-10 h-full flex items-center justify-between px-4 py-3">
              {/* Linke Textspalte */}
              <div className="relative z-10 max-w-[60%] flex flex-col justify-center">
                <span
                  style={{ color: tile.accentBright }}
                  className="font-mono text-[10.5px] font-extrabold italic uppercase tracking-[0.16em] leading-none"
                >
                  {tile.eyebrow}
                </span>
                <h2 className="mt-1 font-display font-extrabold italic uppercase text-[24px] leading-[1.02] tracking-[-0.02em] text-bone drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
                  {tile.title}
                </h2>
                <p className="hidden min-[360px]:line-clamp-2 mt-1 text-[11.5px] leading-[1.38] text-bone/82 font-medium">
                  {tile.description}
                </p>
                <span
                  style={{ color: tile.accentBright }}
                  className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-extrabold uppercase tracking-[0.14em]"
                >
                  <span>Bereich öffnen</span>
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </span>
              </div>

              {/* Rechtes Pokémon-Artwork mit sanftem Fade nach links */}
              <div
                aria-hidden="true"
                className="mf-diag-mobile-art-mask pointer-events-none select-none absolute right-0 inset-y-[-14%] w-[54%] flex items-center justify-end"
              >
                <img
                  src={tile.imageSrc}
                  alt={tile.imageAlt}
                  width={768}
                  height={1024}
                  loading="eager"
                  fetchPriority={index === 0 ? "high" : undefined}
                  style={{ objectPosition: tile.artObjectPosition || "center 36%" }}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
