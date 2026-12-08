"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BTN_DARK } from "@/lib/design-system";
import { cn } from "@/lib/utils";

const YOUR_VALUE = 85;
const THEIR_VALUE = 70;
const MAX_COMPENSATION = 30;

export function TradeSection() {
  const [compensation, setCompensation] = useState(0);

  const rightTotal = THEIR_VALUE + compensation;
  const diff = YOUR_VALUE - rightTotal;
  const isBalanced = diff === 0;

  // Smooth tilt capped at ±7.2deg; negative = left heavier (down), positive = right heavier
  const tiltDeg = Math.max(-7.2, Math.min(7.2, -diff * 0.45));
  const progressPct = (compensation / MAX_COMPENSATION) * 100;

  const statusText = isBalanced
    ? "Perfekt ausgeglichen!"
    : diff > 0
    ? `Noch ${diff} € Unterschied`
    : `${Math.abs(diff)} € Überschuss`;

  const ariaValueText = isBalanced
    ? `Wertausgleich plus ${compensation} Euro, Tausch perfekt ausgeglichen`
    : diff > 0
    ? `Wertausgleich plus ${compensation} Euro, noch ${diff} Euro Unterschied`
    : `Wertausgleich plus ${compensation} Euro, ${Math.abs(diff)} Euro Überschuss`;

  return (
    <section
      aria-labelledby="trade-heading"
      className="mf-card-trade mf-grain rounded-[28px] sm:rounded-[34px] px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-16 text-night"
    >
      {/* Centered Heading & Intro */}
      <div className="max-w-[660px] mx-auto text-center space-y-4">
        <h2
          id="trade-heading"
          className="mf-h1 text-[clamp(30px,4.2vw,52px)] text-night leading-[1.06]"
        >
          Fairer 1:1 Kartentausch
          <br />
          mit ETV-Wertausgleich
        </h2>
        <p className="text-[15.5px] sm:text-[17px] text-night/80 max-w-[540px] mx-auto leading-[1.5]">
          Sind zwei Karten nicht gleich viel wert, zeigt dir die ETV-Waage die
          Differenz in Euro. Probier es aus.
        </p>
      </div>

      {/* Interactive ETV Balance Scale */}
      <div className="max-w-[680px] mx-auto mt-10 sm:mt-12">
        <div className="pt-4 pb-2">
          {/* Tilting Beam + Cards + Gold Compensation Coin */}
          <div
            className="origin-bottom transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: `rotate(${tiltDeg}deg)` }}
          >
            <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-5 px-2 sm:px-8 pb-2.5">
              {/* Left Side: Your Card (85 €) */}
              <div className="flex flex-col items-center">
                <span className="inline-flex items-center justify-center px-3.5 sm:px-4 py-1.5 rounded-full bg-bone text-night font-extrabold text-[12px] sm:text-[13.5px] shadow-sm mb-3 tabular-nums whitespace-nowrap">
                  Deine: {YOUR_VALUE} €
                </span>
                <img
                  src="/redesign/card-charizard-ex.png"
                  alt="Glurak ex SAR Tauschkarte mit Beispielwert 85 Euro"
                  loading="lazy"
                  width={434}
                  height={618}
                  className="w-full max-w-[140px] sm:max-w-[190px] h-auto drop-shadow-[0_14px_24px_rgba(29,20,37,0.26)] select-none"
                />
              </div>

              {/* Center Gold Compensation Coin */}
              <div className="flex flex-col items-center justify-end pb-1">
                <span
                  className={cn(
                    "w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-full bg-gold border-[3px] border-night text-night font-extrabold text-[14px] sm:text-[16px] flex items-center justify-center tabular-nums shadow-[0_8px_18px_rgba(29,20,37,0.22)] transition-transform duration-200 motion-reduce:transition-none",
                    isBalanced && "scale-110"
                  )}
                >
                  +{compensation}€
                </span>
              </div>

              {/* Right Side: Their Card (70 €) */}
              <div className="flex flex-col items-center">
                <span className="inline-flex items-center justify-center px-3.5 sm:px-4 py-1.5 rounded-full bg-bone text-night font-extrabold text-[12px] sm:text-[13.5px] shadow-sm mb-3 tabular-nums whitespace-nowrap">
                  Ihre: {THEIR_VALUE} €
                </span>
                <img
                  src="/redesign/card-pikachu-ar.png"
                  alt="Pikachu Art Rare Tauschkarte mit Beispielwert 70 Euro"
                  loading="lazy"
                  width={434}
                  height={618}
                  className="w-full max-w-[140px] sm:max-w-[190px] h-auto drop-shadow-[0_14px_24px_rgba(29,20,37,0.26)] select-none"
                />
              </div>
            </div>

            {/* Balance Beam */}
            <div className="h-2.5 sm:h-3 w-full bg-night rounded-full shadow-sm" />
          </div>

          {/* Rounded Fulcrum Triangle */}
          <div className="flex justify-center -mt-0.5" aria-hidden="true">
            <svg
              width="58"
              height="36"
              viewBox="0 0 58 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M25.5 3.5 C27.2 0.8, 30.8 0.8, 32.5 3.5 L53.5 30.5 C55.2 32.9, 53.5 36, 50.5 36 L7.5 36 C4.5 36, 2.8 32.9, 4.5 30.5 Z"
                fill="#1D1425"
              />
            </svg>
          </div>
        </div>

        {/* Live Difference Status + Accessible Native Range Slider */}
        <div className="mt-5 text-center space-y-1.5">
          <p
            aria-live="polite"
            className="text-[22px] sm:text-[26px] font-extrabold tracking-[-0.025em] text-night tabular-nums"
          >
            {statusText}
          </p>
          <label
            htmlFor="etv-compensation-slider"
            className="block text-[14px] sm:text-[15px] font-medium text-night/75"
          >
            Wertausgleich anpassen (Beispielwerte)
          </label>
        </div>

        <div className="max-w-[440px] mx-auto mt-2">
          <input
            id="etv-compensation-slider"
            type="range"
            min={0}
            max={MAX_COMPENSATION}
            step={1}
            value={compensation}
            onChange={(e) => setCompensation(Number(e.target.value))}
            aria-valuetext={ariaValueText}
            style={
              {
                "--slider-progress": `${progressPct}%`,
              } as React.CSSProperties
            }
            className="mf-etv-slider"
          />
        </div>

        {/* CTA Button */}
        <div className="mt-6 flex justify-center">
          <Link
            href="/trade"
            className={cn(
              BTN_DARK,
              "inline-flex items-center justify-center px-8 min-h-[50px] text-[15px]"
            )}
          >
            Tauschbörse ansehen
          </Link>
        </div>
      </div>
    </section>
  );
}
