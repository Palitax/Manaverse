"use client";

import React, { useState } from "react";
import { ForgeCta } from "@/components/brand/manaforge-brand";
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
    ? "Ausgeglichen. Fairer Tausch!"
    : diff > 0
    ? `Noch ${diff} € Unterschied`
    : `${Math.abs(diff)} € Überschuss`;

  const ariaValueText = isBalanced
    ? `Wertausgleich plus ${compensation} Euro, Ausgeglichen. Fairer Tausch!`
    : diff > 0
    ? `Wertausgleich plus ${compensation} Euro, noch ${diff} Euro Unterschied`
    : `Wertausgleich plus ${compensation} Euro, ${Math.abs(diff)} Euro Überschuss`;

  return (
    <section
      aria-labelledby="trade-heading"
      className="relative overflow-hidden bg-[#1F2127] border border-[#2F323B] mf-section-radius px-6 py-10 sm:px-10 sm:py-12 lg:px-16 lg:py-16 text-bone"
    >
      {/* Dezenter warmer Akzent-Schimmer hinter der Waage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_50%_62%,rgba(242,122,51,0.07),transparent_72%)]"
      />

      <div className="relative z-10">
        {/* Centered Heading & Intro */}
        <div className="max-w-[660px] mx-auto text-center space-y-4">
          <h2
            id="trade-heading"
            className="mf-h1 text-[clamp(30px,4.2vw,52px)] text-bone leading-[1.06]"
          >
            Fairer 1:1 Kartentausch
            <br />
            mit ETV-Wertausgleich
          </h2>
          <p className="text-[15.5px] sm:text-[17px] text-[#B4B7C2] max-w-[560px] mx-auto leading-[1.5]">
            Nicht jede Karte ist gleich viel wert. Damit trotzdem beide fair
            rauskommen, gleicht der ETV-Wertausgleich die Differenz in Euro aus.
          </p>
        </div>

        {/* 3 Dark Anthracite ETV Explanation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 max-w-[820px] mx-auto mt-8">
          {[
            {
              num: "1",
              title: "Wert ermitteln",
              desc: "Jede Karte bekommt einen ETV: ihren aktuellen Marktwert in Euro.",
            },
            {
              num: "2",
              title: "Differenz sehen",
              desc: "Die Waage zeigt dir auf den Cent, wie weit beide Karten auseinanderliegen.",
            },
            {
              num: "3",
              title: "Fair ausgleichen",
              desc: "Wer die günstigere Karte gibt, legt die Differenz in Euro drauf.",
            },
          ].map((step) => (
            <div
              key={step.num}
              className="rounded-[20px] bg-[#16171B] border border-[#2F323B] p-4 sm:p-5 flex items-start gap-3 text-left"
            >
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-full bg-[#F27A33]/15 border border-[#F27A33]/40 text-[#FF9B5E] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5"
              >
                {step.num}
              </span>
              <div>
                <h3 className="font-extrabold text-[14.5px] text-bone leading-snug">
                  {step.title}
                </h3>
                <p className="text-[12.5px] text-[#B4B7C2] leading-[1.42] mt-1">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive ETV Balance Scale */}
        <div className="max-w-[680px] mx-auto mt-10 sm:mt-12">
          <div className="pt-4 pb-2">
            {/* Tilting Beam + Cards + Ember Compensation Coin */}
            <div
              className="origin-bottom transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{ transform: `rotate(${tiltDeg}deg)` }}
            >
              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-5 px-2 sm:px-8 pb-2.5">
                {/* Left Side: Your Card (85 €) */}
                <div className="flex flex-col items-center">
                  <span className="inline-flex items-center justify-center px-3.5 sm:px-4 py-1.5 rounded-full bg-[#16171B] border border-[#2F323B] text-bone font-extrabold text-[12px] sm:text-[13.5px] shadow-sm mb-3 tabular-nums whitespace-nowrap">
                    Deine: {YOUR_VALUE} €
                  </span>
                  <img
                    src="/redesign/card-charizard-ex.png"
                    alt="Glurak ex SAR Tauschkarte mit Beispielwert 85 Euro"
                    loading="lazy"
                    width={434}
                    height={618}
                    className="w-full max-w-[140px] sm:max-w-[190px] h-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.52)] select-none"
                  />
                </div>

                {/* Center Ember Compensation Coin */}
                <div className="flex flex-col items-center justify-end pb-1">
                  <span
                    className={cn(
                      "w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-full border-2 font-extrabold text-[14px] sm:text-[16px] flex items-center justify-center tabular-nums transition-all duration-200 motion-reduce:transition-none",
                      isBalanced
                        ? "bg-[#F27A33] border-[#F27A33] text-[#16171B] scale-110 shadow-[0_0_24px_rgba(242,122,51,0.45)]"
                        : "bg-[#272A32] border-[#F27A33]/75 text-[#FF9B5E] shadow-[0_8px_20px_rgba(0,0,0,0.42)]"
                    )}
                  >
                    +{compensation}€
                  </span>
                </div>

                {/* Right Side: Their Card (70 €) */}
                <div className="flex flex-col items-center">
                  <span className="inline-flex items-center justify-center px-3.5 sm:px-4 py-1.5 rounded-full bg-[#16171B] border border-[#2F323B] text-bone font-extrabold text-[12px] sm:text-[13.5px] shadow-sm mb-3 tabular-nums whitespace-nowrap">
                    Ihre: {THEIR_VALUE} €
                  </span>
                  <img
                    src="/redesign/card-pikachu-ar.png"
                    alt="Pikachu Art Rare Tauschkarte mit Beispielwert 70 Euro"
                    loading="lazy"
                    width={434}
                    height={618}
                    className="w-full max-w-[140px] sm:max-w-[190px] h-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.52)] select-none"
                  />
                </div>
              </div>

              {/* Balance Beam */}
              <div
                className={cn(
                  "h-2.5 sm:h-3 w-full rounded-full transition-colors duration-200",
                  isBalanced ? "bg-[#F27A33]" : "bg-[#3B3F4A]"
                )}
              />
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
                  fill="#2F323B"
                  stroke="#3B3F4A"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>

          {/* Live Difference Status + Accessible Native Range Slider */}
          <div className="mt-5 text-center space-y-1.5">
            <p
              aria-live="polite"
              className={cn(
                "text-[22px] sm:text-[26px] font-extrabold tracking-[-0.025em] tabular-nums transition-colors duration-200",
                isBalanced ? "text-[#FF9B5E]" : "text-bone"
              )}
            >
              {statusText}
            </p>
            <label
              htmlFor="etv-compensation-slider"
              className="block text-[14px] sm:text-[15px] font-medium text-[#878B97]"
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
              className="mf-etv-slider mf-etv-slider-anthracite"
            />
          </div>

          {/* CTA Button */}
          <div className="mt-6 flex justify-center">
            <ForgeCta href="/trade">Tauschbörse ansehen</ForgeCta>
          </div>
        </div>
      </div>
    </section>
  );
}
