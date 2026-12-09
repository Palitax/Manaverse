"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { AvatarFrameId, UserRole } from "@/types";
import { AdminMoltenFrame } from "./admin-molten-frame";
import { RING_FRAMES } from "./ring-frames";

interface HoloAvatarFrameProps {
  avatarUrl: string;
  username: string;
  role: UserRole;
  verified: boolean;
  frame?: AvatarFrameId;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  showBadges?: boolean;
  className?: string;
  children?: React.ReactNode;
  imageTransform?: {
    zoom: number;
    pan: { x: number; y: number };
    rotation: number;
  };
}

const RING_DIMENSIONS: Record<
  NonNullable<HoloAvatarFrameProps["size"]>,
  { s: string; rw: string; text: string }
> = {
  sm: { s: "32px", rw: "2px", text: "text-[11px]" },
  md: { s: "44px", rw: "2.5px", text: "text-xs" },
  lg: { s: "68px", rw: "3px", text: "text-sm" },
  xl: { s: "96px", rw: "4px", text: "text-lg" },
  "2xl": { s: "148px", rw: "6px", text: "text-2xl" },
};

const INITIAL_BG_COLORS = [
  "bg-[#F1C367] text-night",
  "bg-[#5CC2B6] text-night",
  "bg-[#9A8BFF] text-night",
  "bg-[#E5806E] text-night",
  "bg-[#7AD3B8] text-night",
  "bg-[#F29D52] text-night",
];

export function getInitialColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return INITIAL_BG_COLORS[Math.abs(hash) % INITIAL_BG_COLORS.length];
}

/**
 * Leichte SVG-Akzente für große Profilrahmen (lg, xl, 2xl).
 * Keine schweren Filter und keine 4-Zacken-Sparkle-Sterne.
 */
function RingDetailOverlay({
  frameId,
  size,
}: {
  frameId: AvatarFrameId;
  size: NonNullable<HoloAvatarFrameProps["size"]>;
}) {
  if (size === "sm" || size === "md") return null;

  if (frameId === "frost") {
    return (
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute -inset-[6%] w-[112%] h-[112%] pointer-events-none z-10"
      >
        {[
          { cx: 18, cy: 16, r: 1.8, d: "0s" },
          { cx: 82, cy: 18, r: 1.5, d: "0.7s" },
          { cx: 92, cy: 52, r: 1.9, d: "1.4s" },
          { cx: 80, cy: 86, r: 1.6, d: "0.3s" },
          { cx: 20, cy: 84, r: 1.7, d: "1.1s" },
          { cx: 8, cy: 48, r: 1.5, d: "1.8s" },
          { cx: 50, cy: 4, r: 1.8, d: "0.5s" },
          { cx: 52, cy: 96, r: 1.5, d: "1.3s" },
        ].map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill="#E8F6FF"
            style={{
              animation: `mf-ring-twinkle 2.8s ease-in-out ${dot.d} infinite`,
            }}
          />
        ))}
      </svg>
    );
  }

  if (frameId === "storm") {
    return (
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        fill="none"
        className="absolute -inset-[4%] w-[108%] h-[108%] pointer-events-none z-10"
      >
        <polyline
          points="15,24 22,19 20,27 28,22"
          stroke="#BFD3FF"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ animation: "mf-ring-twinkle 1.9s steps(3) infinite" }}
        />
        <polyline
          points="77,16 83,22 79,26 87,32"
          stroke="#9BB8FF"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ animation: "mf-ring-twinkle 2.3s steps(3) 0.6s infinite" }}
        />
        <polyline
          points="73,83 80,79 78,86 86,81"
          stroke="#BFD3FF"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ animation: "mf-ring-twinkle 2.1s steps(3) 1.1s infinite" }}
        />
      </svg>
    );
  }

  if (frameId === "ember" && size === "2xl") {
    return (
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="absolute -inset-[6%] w-[112%] h-[112%] pointer-events-none z-10"
      >
        {[
          { cx: 22, cy: 13, r: 1.9, c: "#FFC15A", d: "0s" },
          { cx: 83, cy: 20, r: 1.7, c: "#FF9240", d: "0.8s" },
          { cx: 89, cy: 76, r: 1.8, c: "#FFC15A", d: "1.4s" },
          { cx: 14, cy: 72, r: 1.6, c: "#FF8438", d: "0.4s" },
        ].map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            fill={dot.c}
            style={{
              animation: `mf-ring-twinkle 2.4s ease-in-out ${dot.d} infinite`,
            }}
          />
        ))}
      </svg>
    );
  }

  return null;
}

/**
 * Manaforge Avatar-Rahmen (Redesign v2.1):
 * Unterstützt die 6 sammelbaren Profilrahmen (Frostfunken, Smaragdnebel, Sturmring,
 * Sonnenring, Strudel, Glutring) sowie abwärtskompatible Rollen-Rahmen.
 */
export function HoloAvatarFrame({
  avatarUrl,
  username,
  role,
  verified,
  frame,
  size = "md",
  showBadges = true,
  className,
  children,
  imageTransform,
}: HoloAvatarFrameProps) {
  const effectiveFrame: AvatarFrameId | undefined =
    frame && RING_FRAMES[frame]
      ? frame
      : role === "founder"
      ? "ember"
      : role === "beta"
      ? "vortex"
      : undefined;

  if (!frame && role === "admin") {
    return (
      <AdminMoltenFrame
        avatarUrl={avatarUrl}
        username={username}
        size={size}
        verified={verified}
        showBadges={showBadges}
        className={className}
        imageTransform={imageTransform}
      >
        {children}
      </AdminMoltenFrame>
    );
  }

  const dims = RING_DIMENSIONS[size];
  const imgContent = avatarUrl ? (
    <img
      src={avatarUrl}
      alt={username}
      style={
        imageTransform
          ? {
              position: "absolute",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `translate(${imageTransform.pan.x}px, ${imageTransform.pan.y}px) rotate(${imageTransform.rotation}deg) scale(${imageTransform.zoom})`,
              transformOrigin: "center center",
              userSelect: "none",
              pointerEvents: "none",
            }
          : undefined
      }
      className="w-full h-full object-cover"
    />
  ) : (
    <span
      className={cn(
        "w-full h-full flex items-center justify-center font-extrabold uppercase",
        getInitialColor(username || "M"),
        dims.text
      )}
    >
      {(username || "M").slice(0, 1)}
    </span>
  );

  if (effectiveFrame) {
    const spec = RING_FRAMES[effectiveFrame];
    return (
      <div
        data-size={size}
        data-frame={effectiveFrame}
        className={cn("mf-ring select-none shrink-0", className)}
        style={
          {
            "--s": dims.s,
            "--rw": dims.rw,
            "--r1": spec.r1,
            "--r2": spec.r2,
            "--r3": spec.r3,
            "--r4": spec.r4,
            "--glow": spec.glow,
            "--spin": spec.spin,
          } as React.CSSProperties
        }
      >
        <div className="w-full h-full rounded-full overflow-hidden bg-night flex items-center justify-center relative">
          {imgContent}
          {children}
        </div>
        <RingDetailOverlay frameId={effectiveFrame} size={size} />
      </div>
    );
  }

  return (
    <div
      data-size={size}
      className={cn("relative inline-block select-none shrink-0", className)}
      style={{ width: dims.s, height: dims.s }}
    >
      <div className="w-full h-full rounded-full border border-seam bg-night p-[1px]">
        <div className="w-full h-full rounded-full overflow-hidden bg-anvil flex items-center justify-center relative">
          {imgContent}
          {children}
        </div>
      </div>
    </div>
  );
}
