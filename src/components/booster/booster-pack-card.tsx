"use client";

import React, { useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Lock, ChevronRight } from "lucide-react";

interface BoosterPackCardProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  showRipGuide?: boolean;
  isRipped?: boolean;
  tearProgress?: number; // 0 to 100
  onClick?: () => void;
  interactive?: boolean;
  isLocked?: boolean;
  lockedCountdown?: string;
  isDragging?: boolean;
  enableTearInteraction?: boolean;
  onTearPointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onTearPointerMove?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onTearPointerUp?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onTearPointerCancel?: (e: React.PointerEvent<HTMLDivElement>) => void;
  tearTrackRef?: React.RefObject<HTMLDivElement | null>;
  disableEffects?: boolean;
}

export function BoosterPackCard({
  className,
  size = "md",
  showRipGuide = false,
  isRipped = false,
  tearProgress = 0,
  onClick,
  interactive = true,
  isLocked = false,
  lockedCountdown,
  isDragging = false,
  enableTearInteraction = false,
  disableEffects = false,
  onTearPointerDown,
  onTearPointerMove,
  onTearPointerUp,
  onTearPointerCancel,
  tearTrackRef,
}: BoosterPackCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glarePosition, setGlarePosition] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !interactive || isDragging || enableTearInteraction || disableEffects) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotX = ((y - centerY) / centerY) * -8;
    const rotY = ((x - centerX) / centerX) * 8;

    setRotateX(rotX);
    setRotateY(rotY);

    setGlarePosition({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
    });
  };

  const handleMouseLeave = () => {
    if (isDragging) return;
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
    setGlarePosition({ x: 50, y: 50 });
  };

  const handleMouseEnter = () => {
    if (interactive && !isDragging && !enableTearInteraction && !disableEffects) {
      setIsHovered(true);
    }
  };

  const sizeClasses = {
    sm: "w-[150px] h-[284px]",
    md: "w-[205px] h-[389px]",
    lg: "w-[260px] h-[493px]",
    hero: "w-[250px] h-[474px] sm:w-[295px] sm:h-[559px] md:w-[324px] md:h-[614px]",
  }[size];

  const isTearing = tearProgress > 0 && !isRipped;

  return (
    <div
      className={cn(
        "relative perspective-1000 select-none",
        sizeClasses,
        interactive && "cursor-pointer group",
        className
      )}
      onClick={onClick}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          transform:
            !enableTearInteraction && !disableEffects
              ? `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
              : undefined,
          transformStyle: !enableTearInteraction && !disableEffects ? "preserve-3d" : undefined,
          transition: isHovered
            ? "transform 0.1s ease-out"
            : "transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
        className="relative w-full h-full overflow-hidden border border-seam-strong bg-anvil"
      >
        {/* Background cards peeking out when torn/ripped */}
        {(isTearing || isRipped) && (
          <div className="absolute inset-x-3 top-2.5 h-44 overflow-hidden border border-seam z-0">
            <img
              src="/manaforge-card-back.png"
              alt="Karten im Booster"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-night/35 pointer-events-none" />
          </div>
        )}

        {/* Untorn base image */}
        {!isRipped && (
          <div className="absolute inset-0 z-[5] pointer-events-none">
            <img
              src="/manaforge-booster.png"
              alt="ManaCards+ Booster Pack"
              className="w-full h-full object-cover object-center pointer-events-none"
            />
          </div>
        )}

        {/* Bottom pack body below 15.4% tear seam */}
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            clipPath: "polygon(0% 15.4%, 100% 15.4%, 100% 100%, 0% 100%)",
          }}
        >
          <img
            src="/manaforge-booster.png"
            alt="ManaCards+ Booster Korpus"
            className="w-full h-full object-cover object-center pointer-events-none"
          />

          {/* Neutral Bone foil sheen */}
          {!disableEffects && (
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-300"
              style={{
                opacity: isHovered ? 0.35 : 0.12,
                background: `radial-gradient(circle at ${glarePosition.x}% ${glarePosition.y}%, rgba(244,241,234,0.6) 0%, rgba(244,241,234,0.12) 38%, transparent 72%)`,
              }}
            />
          )}
        </div>

        {/* Top cap above 15.4% tear line */}
        <div
          className={cn(
            "absolute inset-x-0 top-0 z-20 pointer-events-none",
            isRipped
              ? "animate-cap-flyoff"
              : isTearing
              ? "duration-75 ease-out transition-transform"
              : "duration-300 transition-transform"
          )}
          style={{
            height: "15.4%",
            transformOrigin: isRipped ? "center center" : "100% 100%",
            transform: isRipped
              ? undefined
              : isTearing
              ? `rotate(-${Math.min(10, (tearProgress / 100) * 10)}deg) translateY(-${(tearProgress / 100) * 8}px)`
              : "none",
          }}
        >
          <div className="w-full h-full overflow-hidden relative">
            <img
              src="/manaforge-booster.png"
              alt="ManaCards+ Booster Deckel"
              className="absolute top-0 left-0 w-full object-cover object-top pointer-events-none"
              style={{ height: "649.35%" }}
            />
          </div>
        </div>

        {/* Momentary Bone flash on rip */}
        {isRipped && (
          <div
            className="absolute inset-x-0 z-30 pointer-events-none flex items-center justify-center -translate-y-1/2"
            style={{ top: "15.4%" }}
          >
            <div className="w-full h-1 bg-bone animate-rip-flash" />
          </div>
        )}

        {/* Perforated tear seam & swipe cue */}
        {showRipGuide && !isRipped && (
          <div
            className="absolute inset-x-0 z-30 pointer-events-none transition-opacity duration-300"
            style={{ top: "15.4%" }}
          >
            <div className="relative -translate-y-1/2 flex items-center">
              <div
                className={cn(
                  "w-full h-0 border-t-2 border-dashed transition-colors relative z-10",
                  isHovered || isDragging || tearProgress > 0 ? "border-bone" : "border-bone/70"
                )}
              />

              {/* Edge notch markers */}
              <div className="absolute left-0 -top-1.5 w-2.5 h-2.5 bg-bone rotate-45 -translate-x-1 z-10" />
              <div className="absolute right-0 -top-1.5 w-2.5 h-2.5 bg-bone rotate-45 translate-x-1 z-10" />

              {/* Active tear progress bar */}
              {tearProgress > 0 && (
                <>
                  <div
                    className="absolute left-0 -top-0.5 h-1 bg-bone z-20"
                    style={{ width: `${tearProgress}%` }}
                  />
                  <div
                    className="absolute -top-2 z-30 -translate-x-1/2 w-4 h-4 bg-bone border border-night rotate-45 pointer-events-none"
                    style={{ left: `${tearProgress}%` }}
                  />
                </>
              )}

              {/* Idle swipe hint */}
              {!isDragging && tearProgress === 0 && (
                <>
                  <div className="absolute top-1/2 -translate-y-1/2 z-20 animate-swipe-glide pointer-events-none">
                    <div className="w-5 h-5 bg-bone border border-night flex items-center justify-center">
                      <ChevronRight className="w-3.5 h-3.5 text-night stroke-[2.5]" />
                    </div>
                  </div>

                  <div className="absolute left-1/2 -translate-x-1/2 -top-8 z-30 pointer-events-none flex items-center gap-1 px-2.5 py-1 bg-night border border-bone/60 animate-swipe-text">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-bone whitespace-nowrap">
                      Hier wischen
                    </span>
                    <ChevronRight className="w-3 h-3 text-bone shrink-0" />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Seam gesture capture layer */}
        {enableTearInteraction && !isRipped && (
          <div
            ref={tearTrackRef}
            onPointerDown={onTearPointerDown}
            onPointerMove={onTearPointerMove}
            onPointerUp={onTearPointerUp}
            onPointerCancel={onTearPointerCancel}
            className="absolute inset-x-0 h-20 -translate-y-1/2 z-40 cursor-grab active:cursor-grabbing touch-none select-none"
            style={{ top: "15.4%" }}
            title="Wische hier entlang zum Öffnen"
            aria-label="Booster-Naht Wischbereich"
            role="slider"
            aria-valuenow={tearProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            tabIndex={0}
          />
        )}

        {/* Crisp inner hairline */}
        <div className="absolute inset-0 border border-bone/15 pointer-events-none" />

        {/* Locked cooldown overlay */}
        {isLocked && (
          <div className="absolute inset-0 z-40 bg-night/85 flex flex-col items-center justify-center p-4 text-center">
            <div className="w-11 h-11 bg-anvil border border-seam-strong flex items-center justify-center text-bone mb-3">
              <Lock className="w-5 h-5" />
            </div>
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-bone">
              Booster gesperrt
            </span>
            {lockedCountdown && (
              <span className="font-mono text-[11px] text-muted mt-1.5 tabular-nums">
                Bereit in {lockedCountdown}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
