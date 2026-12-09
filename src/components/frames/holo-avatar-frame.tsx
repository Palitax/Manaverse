"use client";

import React from "react";
import { cn } from "@/lib/utils";
import type { AvatarFrameId, UserRole } from "@/types";
import { RING_FRAMES } from "./ring-frames";

interface HoloAvatarFrameProps {
  avatarUrl: string;
  username: string;
  role: UserRole;
  verified: boolean;
  frame?: AvatarFrameId;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  showBadges?: boolean;
  className?: string;
  children?: React.ReactNode;
  imageTransform?: {
    zoom: number;
    pan: { x: number; y: number };
    rotation: number;
  };
}

/**
 * Exakte Größen aus der Übergabe-Spezifikation:
 * - sm:  44 px (Verkäuferzeile, "So sehen dich andere")
 * - md:  56 px (Vitrine)
 * - lg:  120 px (Auswahlkarte Profil einrichten)
 * - xl:  160 px (Profil-Kopfbereich)
 * - 2xl: 240 px (Große Live-Vorschau)
 */
const PROFIL_SIZES: Record<
  NonNullable<HoloAvatarFrameProps["size"]>,
  { px: number; text: string }
> = {
  xs: { px: 38, text: "text-[11px]" },
  sm: { px: 44, text: "text-xs" },
  md: { px: 56, text: "text-sm" },
  lg: { px: 120, text: "text-xl" },
  xl: { px: 160, text: "text-2xl" },
  "2xl": { px: 240, text: "text-4xl" },
};

const INITIAL_BG_COLORS = [
  "bg-[#F4C667] text-night",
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
 * Manaforge Profilbild mit 3-Ebenen-PNG-Rahmen (exakt nach Übergabe & beispiele.html).
 * Profilbild liegt bei left: 16%, top: 16%, width: 68%, height: 68%, border-radius: 50%;
 * die drei transparenten PNG-Rahmenebenen (rg-<name>1–3.png) liegen bei inset: 0 darüber.
 */
export function HoloAvatarFrame({
  avatarUrl,
  username,
  role,
  verified,
  frame,
  size = "sm",
  className,
  children,
  imageTransform,
}: HoloAvatarFrameProps) {
  const effectiveFrame: AvatarFrameId =
    frame && RING_FRAMES[frame]
      ? frame
      : role === "founder" || role === "admin"
      ? "ember"
      : role === "beta"
      ? "vortex"
      : verified
      ? "storm"
      : "frost";

  const spec = RING_FRAMES[effectiveFrame];
  const dims = PROFIL_SIZES[size];

  return (
    <span
      className={cn("profil", className)}
      style={{ width: dims.px, height: dims.px }}
    >
      {/* Profilbild im inneren 68%-Kreis (16% Inset) */}
      <span className="pb bg-night flex items-center justify-center">
        {avatarUrl ? (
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
            className="w-full h-full object-cover rounded-full"
          />
        ) : (
          <span
            className={cn(
              "w-full h-full flex items-center justify-center font-extrabold uppercase rounded-full",
              getInitialColor(username || "M"),
              dims.text
            )}
          >
            {(username || "M").slice(0, 1)}
          </span>
        )}
        {children}
      </span>

      {/* 3 unabhängige transparente PNG-Rahmenebenen */}
      {spec.layers.map((layer) => (
        <img
          key={layer.src}
          src={layer.src}
          alt=""
          aria-hidden="true"
          className={layer.animClass}
        />
      ))}
    </span>
  );
}
