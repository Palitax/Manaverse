"use client";

import { cn } from "@/lib/utils";
import { UserRole } from "@/types";
import { AdminMoltenFrame } from "./admin-molten-frame";

interface HoloAvatarFrameProps {
  avatarUrl: string;
  username: string;
  role: UserRole;
  verified: boolean;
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

/**
 * Brand Kit v1.0 Avatar Frame:
 * Sharp 0px square container, 1px hairline seam border (no shadows, no glow).
 * Role distinction uses subtle crisp borders on-palette.
 */
export function HoloAvatarFrame({
  avatarUrl,
  username,
  role,
  verified,
  size = "md",
  showBadges = true,
  className,
  children,
  imageTransform,
}: HoloAvatarFrameProps) {
  if (role === "admin") {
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

  const sizeMap = {
    sm: "w-8 h-8 text-[11px]",
    md: "w-11 h-11 text-xs",
    lg: "w-16 h-16 text-sm",
    xl: "w-24 h-24 text-lg",
    "2xl": "w-32 h-32 text-2xl",
  };

  const borderByRole: Record<UserRole, string> = {
    founder: "border-sell p-[2px] bg-night",
    beta: "border-buy p-[2px] bg-night",
    admin: "border-bone p-[2px] bg-night",
    member: "border-seam bg-night",
  };

  return (
    <div className={cn("relative inline-block select-none shrink-0", className)}>
      <div className={cn("rounded-none border", borderByRole[role] || borderByRole.member)}>
        <div
          className={cn(
            "rounded-none overflow-hidden bg-anvil flex items-center justify-center relative",
            sizeMap[size]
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
