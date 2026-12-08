"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface AdminMoltenFrameProps {
  avatarUrl: string;
  username: string;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  verified?: boolean;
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
 * Brand Kit v1.0 Admin Frame ("From lava to crystal"):
 * Sharp 0px double hairline frame in Bone + Seam, zero lava glow or shadow.
 */
export function AdminMoltenFrame({
  avatarUrl,
  username,
  size = "md",
  className,
  children,
  imageTransform,
}: AdminMoltenFrameProps) {
  const avatarSizeMap = {
    sm: "w-8 h-8 text-[11px]",
    md: "w-11 h-11 text-xs",
    lg: "w-16 h-16 text-sm",
    xl: "w-24 h-24 text-lg",
    "2xl": "w-32 h-32 text-2xl",
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center select-none shrink-0", className)}>
      <div className="rounded-full p-[2px] border border-bone bg-night">
        <div
          className={cn(
            "rounded-full overflow-hidden bg-anvil border border-seam flex items-center justify-center relative",
            avatarSizeMap[size]
          )}
        >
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
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-mono font-bold text-bone uppercase">
              {username.slice(0, 2)}
            </span>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
