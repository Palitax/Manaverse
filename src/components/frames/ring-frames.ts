import type { AvatarFrameId, PublicUserProfile } from "@/types";

export interface ProfileAvatarPreset {
  id: string;
  name: string;
  url: string;
}

/**
 * 8 maßgeschneiderte Manaforge Profilbilder aus dem Redesign (Seite 35).
 */
export const PROFILE_AVATAR_PRESETS: ProfileAvatarPreset[] = [
  { id: "glutgeist", name: "Glutgeist", url: "/redesign/avatars/glutgeist.png" },
  { id: "sternlicht", name: "Sternlicht", url: "/redesign/avatars/sternlicht.png" },
  { id: "nachtkatze", name: "Nachtkatze", url: "/redesign/avatars/nachtkatze.png" },
  { id: "mondkatze", name: "Mondkatze", url: "/redesign/avatars/mondkatze.png" },
  { id: "schatten", name: "Schatten", url: "/redesign/avatars/schatten.png" },
  { id: "krone", name: "Krone", url: "/redesign/avatars/krone.png" },
  { id: "geist", name: "Geist", url: "/redesign/avatars/geist.png" },
  { id: "irrlicht", name: "Irrlicht", url: "/redesign/avatars/irrlicht.png" },
];

export interface RingFrameSpec {
  id: AvatarFrameId;
  label: string;
  requirement: string;
  r1: string;
  r2: string;
  r3: string;
  r4: string;
  glow: string;
  spin: string;
}

/**
 * 6 sammelbare Profilrahmen aus dem Redesign (Seite 35):
 * Frostfunken, Smaragdnebel, Sturmring, Sonnenring, Strudel, Glutring.
 */
export const RING_FRAMES: Record<AvatarFrameId, RingFrameSpec> = {
  frost: {
    id: "frost",
    label: "Frostfunken",
    requirement: "Für alle",
    r1: "#E8F6FF",
    r2: "#9FD8FF",
    r3: "#4FA8E8",
    r4: "#C9ECFF",
    glow: "rgb(140 205 255 / 0.5)",
    spin: "18s",
  },
  emerald: {
    id: "emerald",
    label: "Smaragdnebel",
    requirement: "Ab 5 Abschlüssen",
    r1: "#0F6B4F",
    r2: "#2FBF85",
    r3: "#9BF0C8",
    r4: "#1E8F66",
    glow: "rgb(47 191 133 / 0.55)",
    spin: "22s",
  },
  storm: {
    id: "storm",
    label: "Sturmring",
    requirement: "Für verifizierte Verkäufer",
    r1: "#1B2C8F",
    r2: "#3D6BFF",
    r3: "#BFD3FF",
    r4: "#2747D6",
    glow: "rgb(61 107 255 / 0.55)",
    spin: "10s",
  },
  sun: {
    id: "sun",
    label: "Sonnenring",
    requirement: "Ab 50 Abschlüssen",
    r1: "#FFF3C4",
    r2: "#F1C367",
    r3: "#E89A2C",
    r4: "#FFE08A",
    glow: "rgb(241 195 103 / 0.55)",
    spin: "30s",
  },
  vortex: {
    id: "vortex",
    label: "Strudel",
    requirement: "Saison-Belohnung",
    r1: "#0E5E6F",
    r2: "#2BB3B1",
    r3: "#7FE3E0",
    r4: "#2A6FD6",
    glow: "rgb(43 179 177 / 0.5)",
    spin: "7s",
  },
  ember: {
    id: "ember",
    label: "Glutring",
    requirement: "Nur für Gründungsmitglieder",
    r1: "#8E2F4E",
    r2: "#C8361A",
    r3: "#E8692F",
    r4: "#FFC15A",
    glow: "rgb(232 105 47 / 0.62)",
    spin: "12s",
  },
};

export const RING_FRAME_LIST: RingFrameSpec[] = [
  RING_FRAMES.frost,
  RING_FRAMES.emerald,
  RING_FRAMES.storm,
  RING_FRAMES.sun,
  RING_FRAMES.vortex,
  RING_FRAMES.ember,
];

/** Prüft, ob ein Sammler den jeweiligen Profilrahmen freigeschaltet hat. */
export function isRingFrameUnlocked(
  frameId: AvatarFrameId,
  user?: Pick<PublicUserProfile, "role" | "verified" | "dealsCount"> | null
): boolean {
  if (!user) return frameId === "frost";
  if (user.role === "admin" || user.role === "founder") return true;
  const deals = user.dealsCount || 0;
  switch (frameId) {
    case "frost":
      return true;
    case "emerald":
      return deals >= 5;
    case "storm":
      return Boolean(user.verified) || deals >= 3;
    case "sun":
      return deals >= 50;
    case "vortex":
      return user.role === "beta" || deals >= 15;
    case "ember":
      return false;
    default:
      return false;
  }
}

/** Leitet einen passenden Standard-Rahmen aus Rolle & Deals ab, falls kein individueller Rahmen gesetzt ist. */
export function resolveDefaultFrame(
  user?: Pick<PublicUserProfile, "role" | "verified" | "dealsCount" | "avatarFrame"> | null
): AvatarFrameId | undefined {
  if (!user) return undefined;
  if (user.avatarFrame && RING_FRAMES[user.avatarFrame]) return user.avatarFrame;
  if (user.role === "founder" || user.role === "admin") return "ember";
  if (user.role === "beta") return "vortex";
  return undefined;
}
