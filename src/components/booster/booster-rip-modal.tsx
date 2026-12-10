"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useStore } from "@/lib/store";
import { BoosterReward } from "@/types";
import { BoosterPackCard } from "./booster-pack-card";
import {
  X,
  Zap,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
  Crown,
  Flame,
  Gift,
  Timer,
} from "lucide-react";
import confetti from "canvas-confetti";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, BTN_CLOSE } from "@/lib/design-system";
import { CrystalMark } from "@/components/brand/manaforge-brand";

type RipStage =
  | "ready" // User sees the pack with the glowing tear seam and animated swipe indicator
  | "ripping" // User is dragging / swiping across
  | "ripped" // Top cap slices off and flies away with energy flash
  | "extracting" // 3 cards slide up out from inside the open pack
  | "reveal_waiting" // Card is hovering face-down, prompt to tap to flip
  | "revealed"; // Card is flipped face up, loot shown with celebration!

function DiscordIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

export function BoosterRipModal() {
  const {
    currentUser,
    isBoosterModalOpen,
    closeBoosterModal,
    availableBoosters,
    ripBoosterPack,
    manaPoints,
    canClaimDailyBooster,
    dailyBoosterCountdown,
    claimDailyBooster,
    loginWithDiscord,
  } = useStore();

  const [stage, setStage] = useState<RipStage>("ready");
  const [tearProgress, setTearProgress] = useState(0); // 0 to 100
  const [isDragging, setIsDragging] = useState(false);
  const [reward, setReward] = useState<BoosterReward | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isClaiming, setIsClaiming] = useState(false);

  // Drag tracking refs
  const tearTrackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Sound effects simulation with Web Audio API
  const playSoundEffect = useCallback((type: "tear" | "pop" | "reveal" | "mythic") => {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }

      if (type === "tear") {
        const bufferSize = ctx.sampleRate * 0.12;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1400;
        noise.connect(filter);
        filter.connect(ctx.destination);
        noise.start();
      } else if (type === "pop") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(360, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.22);
        gain.gain.setValueAtTime(0.6, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.23);
      } else if (type === "reveal" || type === "mythic") {
        const frequencies =
          type === "mythic"
            ? [523.25, 659.25, 783.99, 1046.5]
            : [440, 554.37, 659.25];
        frequencies.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.value = freq;
          const startTime = ctx.currentTime + idx * 0.08;
          gain.gain.setValueAtTime(0, startTime);
          gain.gain.linearRampToValueAtTime(0.3, startTime + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.65);
        });
      }
    } catch {
      // Audio autoplay policy or unavailable, ignore silently
    }
  }, []);

  // Reset modal state whenever it is opened
  useEffect(() => {
    if (isBoosterModalOpen) {
      setStage("ready");
      setTearProgress(0);
      setIsDragging(false);
      setReward(null);
      setIsFlipped(false);
      setErrorMsg(null);
      setIsClaiming(false);
    }
  }, [isBoosterModalOpen]);

  // Handle closing modal with automatic rip if pack was opened/ready
  const handleCloseModal = useCallback(async () => {
    if (availableBoosters > 0 && (stage === "ready" || stage === "ripping")) {
      try {
        await ripBoosterPack();
      } catch (err) {
        console.warn("Auto-rip on close:", err);
      }
    }
    closeBoosterModal();
  }, [availableBoosters, stage, ripBoosterPack, closeBoosterModal]);

  // Beforeunload listener to ensure booster is automatically ripped if tab/browser is closed
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (isBoosterModalOpen && availableBoosters > 0 && (stage === "ready" || stage === "ripping")) {
        ripBoosterPack().catch(() => {});
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isBoosterModalOpen, availableBoosters, stage, ripBoosterPack]);

  // Execute full pack tear sequence once user crosses rip threshold
  const triggerRipComplete = useCallback(async () => {
    if (stage !== "ready" && stage !== "ripping") return;
    if (availableBoosters <= 0) {
      setErrorMsg("Keine Booster verfügbar.");
      setStage("ready");
      return;
    }

    setStage("ripped");
    setTearProgress(100);
    setIsDragging(false);
    playSoundEffect("pop");

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate([30, 40, 70]);
      } catch {}
    }

    try {
      const outcome = await ripBoosterPack();
      setReward(outcome);

      // Advance to card extraction after pack pops and top cap flies off
      setTimeout(() => {
        setStage("extracting");
        setTimeout(() => {
          setStage("reveal_waiting");
        }, 1100);
      }, 550);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Fehler beim Öffnen des Booster Packs.";
      setErrorMsg(msg);
      setStage("ready");
      setTearProgress(0);
    }
  }, [stage, availableBoosters, ripBoosterPack, playSoundEffect]);

  // Pointer drag handlers (Unified mouse and touch via Pointer Events)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== "ready" && stage !== "ripping") return;
    if (availableBoosters <= 0) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    isDraggingRef.current = true;
    setIsDragging(true);
    startXRef.current = e.clientX;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();

    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}

    setStage("ripping");
    playSoundEffect("tear");

    if (tearTrackRef.current) {
      const rect = tearTrackRef.current.getBoundingClientRect();
      const progress = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      setTearProgress(progress);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !tearTrackRef.current) return;
    const rect = tearTrackRef.current.getBoundingClientRect();
    const currentX = e.clientX;
    const progress = Math.max(0, Math.min(100, ((currentX - rect.left) / rect.width) * 100));

    const now = performance.now();
    const dt = now - lastTimeRef.current;
    const dx = currentX - lastXRef.current;
    const velocity = dt > 0 ? dx / dt : 0; // px/ms

    lastXRef.current = currentX;
    lastTimeRef.current = now;

    setTearProgress(progress);

    if (Math.random() < 0.2) {
      playSoundEffect("tear");
    }

    const totalDx = currentX - startXRef.current;
    const minSwipeDistance = rect.width * 0.28;

    // Trigger rip if reached 65% AND moved forward, OR high-velocity swipe across
    if (
      (progress >= 65 && totalDx > rect.width * 0.15) ||
      (progress >= 35 && totalDx > minSwipeDistance && velocity > 0.35)
    ) {
      isDraggingRef.current = false;
      setIsDragging(false);
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
      triggerRipComplete();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}

    const trackWidth = tearTrackRef.current ? tearTrackRef.current.getBoundingClientRect().width : 300;
    const totalDx = lastXRef.current - startXRef.current;

    if (tearProgress >= 50 && totalDx > trackWidth * 0.2) {
      triggerRipComplete();
    } else {
      setTearProgress(0);
      setStage("ready");
    }
  };

  // Flip and reveal card
  const handleRevealCard = () => {
    if (stage !== "reveal_waiting" || isFlipped) return;
    setIsFlipped(true);

    if (reward?.rarity === "mythic") {
      playSoundEffect("mythic");
      confetti({
        particleCount: 160,
        spread: 95,
        origin: { y: 0.55 },
        colors: ["#f59e0b", "#06b6d4", "#ec4899", "#8b5cf6"],
      });
    } else {
      playSoundEffect("reveal");
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.55 },
      });
    }

    setTimeout(() => {
      setStage("revealed");
    }, 700);
  };

  const handleClaimDailyInModal = async () => {
    setIsClaiming(true);
    try {
      const ok = await claimDailyBooster();
      if (ok) {
        setStage("ready");
        setTearProgress(0);
        setErrorMsg(null);
      }
    } finally {
      setIsClaiming(false);
    }
  };

  useEffect(() => {
    if (!isBoosterModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleCloseModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBoosterModalOpen]);

  if (!isBoosterModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-night/95 select-none overflow-hidden h-dvh max-h-dvh">
      {/* Close Button */}
      <button
        type="button"
        onClick={handleCloseModal}
        className={cn(BTN_CLOSE, "absolute top-4 right-4 z-50")}
        aria-label="Schließen"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Header Info Banner */}
      <div className="absolute top-4 sm:top-6 inset-x-0 mx-auto max-w-md text-center z-40 px-4 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-anvil border border-seam font-mono text-[11px] uppercase tracking-[0.06em] text-bone">
          <CrystalMark size={16} variant="solid-light" />
          <span>Manacards+ Booster</span>
          <span className="text-subtle">·</span>
          {availableBoosters > 0 ? (
            <span className="text-buy">{availableBoosters} bereit</span>
          ) : canClaimDailyBooster ? (
            <span className="text-seek">Gratis-Booster bereit</span>
          ) : (
            <span className="text-subtle">Keine übrig</span>
          )}
        </div>
      </div>

      {/* Main Interactive Stage Container */}
      <div className="relative z-30 flex flex-col items-center justify-center max-w-lg w-full min-h-[460px] sm:min-h-[560px]">
        {errorMsg && (
          <div className="mb-4 p-3 bg-error/10 border border-error text-error font-mono text-xs flex items-center gap-2">
            <span>!</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* CASE 1: NOT LOGGED IN */}
        {!currentUser && (
          <div className="flex flex-col items-center text-center space-y-5 p-6 max-w-sm bg-anvil border border-seam">
            <BoosterPackCard size="md" isLocked={true} interactive={false} />
            <div className="space-y-2">
              <h3 className="mf-h2 text-lg text-bone">Mit Discord anmelden</h3>
              <p className="text-xs text-muted leading-relaxed">
                Verbinde dein Discord-Konto und schalte deinen ersten Manacards+-Booster frei.
              </p>
            </div>
            <button
              type="button"
              onClick={() => loginWithDiscord()}
              className={cn(
                BTN_PRIMARY,
                "w-full py-3.5 px-6 text-xs uppercase tracking-[0.06em] min-h-[48px] flex items-center justify-center gap-2"
              )}
            >
              <DiscordIcon className="w-4 h-4 shrink-0" />
              <span>Mit Discord anmelden</span>
            </button>
          </div>
        )}

        {/* CASE 2: 0 PACKS & DAILY CLAIMABLE */}
        {currentUser && availableBoosters === 0 && canClaimDailyBooster && stage === "ready" && (
          <div className="flex flex-col items-center text-center space-y-5 p-6 max-w-sm bg-anvil border border-seam">
            <BoosterPackCard size="md" interactive={false} />
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-night border border-seek text-seek font-mono text-[11px] uppercase tracking-[0.06em]">
                <Gift className="w-3.5 h-3.5" />
                <span>Täglicher Bonus bereit</span>
              </div>
              <h3 className="mf-h2 text-lg text-bone">Gratis-Booster abholen</h3>
              <p className="text-xs text-muted leading-relaxed">
                Sichere dir deinen täglichen Booster und öffne ihn direkt.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClaimDailyInModal}
              disabled={isClaiming}
              className={cn(
                BTN_PRIMARY,
                "w-full py-3.5 px-6 text-xs uppercase tracking-[0.06em] min-h-[48px] flex items-center justify-center gap-2 disabled:opacity-50"
              )}
            >
              <Gift className="w-4 h-4" />
              <span>{isClaiming ? "Wird abgeholt…" : "Booster abholen & öffnen"}</span>
            </button>
          </div>
        )}

        {/* CASE 3: 0 PACKS & COOLDOWN ACTIVE */}
        {currentUser && availableBoosters === 0 && !canClaimDailyBooster && stage === "ready" && (
          <div className="flex flex-col items-center text-center space-y-5 p-6 max-w-sm bg-anvil border border-seam">
            <BoosterPackCard
              size="md"
              isLocked={true}
              lockedCountdown={dailyBoosterCountdown}
              interactive={false}
            />
            <div className="space-y-2">
              <h3 className="mf-h2 text-lg text-bone">Keine Booster mehr übrig</h3>
              <p className="text-xs text-muted leading-relaxed">
                Dein nächster täglicher Gratis-Booster erscheint in:
              </p>
              <div className="pt-1">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-night border border-seam text-bone font-mono text-xs tabular-nums">
                  <Timer className="w-4 h-4 text-sell" />
                  <span>{dailyBoosterCountdown}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCloseModal}
              className={cn(BTN_SECONDARY, "w-full py-3 px-5 text-xs min-h-[44px] flex items-center justify-center")}
            >
              Schließen
            </button>
          </div>
        )}

        {/* ACTIVE RIPPING & CARD EXTRACTION STAGES */}
        {availableBoosters > 0 &&
          (stage === "ready" || stage === "ripping" || stage === "ripped" || stage === "extracting") && (
            <div className="relative flex flex-col items-center">
              <div className="relative flex items-center justify-center">
                <BoosterPackCard
                  size="hero"
                  showRipGuide={stage === "ready" || stage === "ripping"}
                  isRipped={stage === "ripped" || stage === "extracting"}
                  tearProgress={tearProgress}
                  isDragging={isDragging}
                  interactive={false}
                  disableEffects={true}
                  enableTearInteraction={stage === "ready" || stage === "ripping"}
                  tearTrackRef={tearTrackRef}
                  onTearPointerDown={handlePointerDown}
                  onTearPointerMove={handlePointerMove}
                  onTearPointerUp={handlePointerUp}
                  onTearPointerCancel={handlePointerUp}
                />

                {/* STAGE: EXTRACTING - 3 Cards sliding up out of opened pack */}
                {stage === "extracting" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
                    <div className="absolute w-[210px] sm:w-[250px] h-[315px] sm:h-[375px] overflow-hidden border border-seam-strong bg-anvil animate-card-emerge-left z-20">
                      <img
                        src="/manaforge-card-back.png"
                        alt="Manacards+ Kartenstapel"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="absolute w-[210px] sm:w-[250px] h-[315px] sm:h-[375px] overflow-hidden border border-seam-strong bg-anvil animate-card-emerge-right z-20">
                      <img
                        src="/manaforge-card-back.png"
                        alt="Manacards+ Kartenstapel"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="relative z-30 w-[230px] sm:w-[270px] h-[345px] sm:h-[405px] overflow-hidden border border-bone bg-anvil animate-card-emerge-center">
                      <img
                        src="/manaforge-card-back.png"
                        alt="Hauptkarte"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>

              {(stage === "ready" || stage === "ripping") && (
                <div className="mt-5 w-full max-w-xs flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={triggerRipComplete}
                    className={cn(
                      BTN_PRIMARY,
                      "w-full py-3.5 px-6 text-xs uppercase tracking-[0.06em] flex items-center justify-center gap-2 min-h-[46px]"
                    )}
                  >
                    <Zap className="w-4 h-4" />
                    <span>Booster öffnen</span>
                  </button>
                  <p className="font-mono text-[10px] uppercase text-subtle text-center">
                    Oder über die Naht wischen
                  </p>
                </div>
              )}
            </div>
          )}

        {/* STAGES 3 & 4: FLOATING CARD & 3D FLIP REVEAL */}
        {(stage === "reveal_waiting" || stage === "revealed") && reward && (
          <div className="flex flex-col items-center justify-center w-full">
            <div className="text-center mb-4">
              {!isFlipped ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-anvil border border-bone/60 font-mono text-xs uppercase tracking-[0.06em] text-bone">
                  <Zap className="w-3.5 h-3.5 text-sell" />
                  <span>Karte antippen zum Aufdecken</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-anvil border border-seek font-mono text-xs uppercase tracking-[0.06em] text-seek">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Gutschrift gebucht</span>
                </div>
              )}
            </div>

            <div
              onClick={handleRevealCard}
              className="relative w-[260px] sm:w-[300px] h-[390px] sm:h-[450px] cursor-pointer group perspective-1000"
              style={{ perspective: "1200px" }}
            >
              <div
                className="relative w-full h-full transition-transform duration-700"
                style={{
                  transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
              >
                {/* 1. CARD BACK FACE */}
                <div
                  className="absolute inset-0 w-full h-full overflow-hidden border border-bone/60 bg-anvil"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <img
                    src="/manaforge-card-back.png"
                    alt="Manacards+ Rückseite"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* 2. CARD FRONT FACE */}
                <div
                  className={cn(
                    "absolute inset-0 w-full h-full overflow-hidden bg-night border-2",
                    reward.rarity === "mythic" && "border-sell",
                    reward.rarity === "epic" && "border-trade",
                    reward.rarity === "rare" && "border-buy",
                    reward.rarity === "common" && "border-seek"
                  )}
                  style={{
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                >
                  <img
                    src={reward.cardImage}
                    alt={reward.title}
                    className="w-full h-full object-cover object-center"
                  />

                  {/* Rarity Stamp Badge */}
                  <div
                    className={cn(
                      "absolute top-2.5 right-2.5 px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.08em] uppercase flex items-center gap-1 border",
                      reward.rarity === "mythic" && "bg-sell text-night border-sell",
                      reward.rarity === "epic" && "bg-trade text-night border-trade",
                      reward.rarity === "rare" && "bg-buy text-night border-buy",
                      reward.rarity === "common" && "bg-seek text-night border-seek"
                    )}
                  >
                    {reward.rarity === "mythic" && <Crown className="w-3 h-3" />}
                    <span>{reward.rarityLabel}</span>
                  </div>

                  {/* Mana Reward Banner */}
                  <div className="absolute bottom-2.5 inset-x-2.5 pointer-events-none">
                    <div className="w-full py-2 px-3 bg-night/95 border border-seam-strong flex items-center justify-between gap-2">
                      <div className="text-left min-w-0">
                        <span className="text-xs text-bone block font-semibold truncate">
                          {reward.title}
                        </span>
                        <span className="font-mono text-[10px] text-muted block truncate">
                          {reward.subtitle}
                        </span>
                      </div>
                      <div className="inline-flex items-center gap-1 px-2 py-1 bg-anvil border border-seam text-bone font-mono text-xs font-bold shrink-0 tabular-nums">
                        <Flame className="w-3.5 h-3.5 text-sell" />
                        <span>+{reward.manaPoints}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {stage === "revealed" && (
              <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm">
                {availableBoosters > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setStage("ready");
                      setTearProgress(0);
                      setReward(null);
                      setIsFlipped(false);
                    }}
                    className={cn(
                      BTN_PRIMARY,
                      "w-full flex-1 py-3 px-4 text-xs uppercase tracking-[0.06em] min-h-[44px] flex items-center justify-center gap-2"
                    )}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Nächster Booster ({availableBoosters})</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={closeBoosterModal}
                  className={cn(
                    BTN_SECONDARY,
                    "w-full sm:w-auto px-6 py-3 text-xs min-h-[44px] flex items-center justify-center gap-2"
                  )}
                >
                  <span>Schließen</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info: Current Mana Points Balance */}
      <div className="absolute bottom-4 inset-x-0 mx-auto text-center z-40 px-4 pointer-events-none">
        <p className="font-mono text-xs text-muted tabular-nums">
          Gesamtkonto: <span className="text-bone font-bold">{manaPoints.toLocaleString("de-DE")} Mana-Punkte</span>
        </p>
      </div>
    </div>
  );
}
