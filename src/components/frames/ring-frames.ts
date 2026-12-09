import type { AvatarFrameId, PublicUserProfile } from "@/types";

export interface ProfileAvatarPreset {
  id: string;
  name: string;
  url: string;
}

/**
 * 8 offizielle Manaforge-Profilbilder aus manaforge-uebergabe.zip (400 × 400 px .webp).
 */
export const PROFILE_AVATAR_PRESETS: ProfileAvatarPreset[] = [
  { id: "glutkopf", name: "Glutkopf", url: "/redesign/grafiken/av-glutkopf.webp" },
  { id: "prisma", name: "Prisma", url: "/redesign/grafiken/av-prisma.webp" },
  { id: "nachtkatze", name: "Nachtkatze", url: "/redesign/grafiken/av-nachtkatze.webp" },
  { id: "neonkatze", name: "Neonkatze", url: "/redesign/grafiken/av-neonkatze.webp" },
  { id: "kapuze", name: "Kapuze", url: "/redesign/grafiken/av-kapuze.webp" },
  { id: "kristallkopf", name: "Kristallkopf", url: "/redesign/grafiken/av-kristallkopf.webp" },
  { id: "schaedel", name: "Schädel", url: "/redesign/grafiken/av-schaedel.webp" },
  { id: "funkengeist", name: "Funkengeist", url: "/redesign/grafiken/av-funkengeist.webp" },
];

export type FrameAnimClass = "fa" | "fs" | "fb" | "fp" | "fk" | "fk2";

export interface RingFrameLayer {
  src: string;
  animClass: FrameAnimClass;
}

export interface RingFrameSpec {
  id: AvatarFrameId;
  label: string;
  requirement: string;
  layers: [RingFrameLayer, RingFrameLayer, RingFrameLayer];
}

/**
 * 6 animierte 3-Ebenen-Profilrahmen (exakt nach manaforge-uebergabe.zip & beispiele.html).
 * Jeder Rahmen besteht aus drei transparenten PNG-Ebenen mit unabhängigen Bewegungsklassen.
 */
export const RING_FRAMES: Record<AvatarFrameId, RingFrameSpec> = {
  frost: {
    id: "frost",
    label: "Frostfunken",
    requirement: "Für alle",
    layers: [
      { src: "/redesign/grafiken/rg-frost1.png", animClass: "fa" },
      { src: "/redesign/grafiken/rg-frost2.png", animClass: "fb" },
      { src: "/redesign/grafiken/rg-frost3.png", animClass: "fp" },
    ],
  },
  emerald: {
    id: "emerald",
    label: "Smaragdnebel",
    requirement: "Ab 5 Abschlüssen",
    layers: [
      { src: "/redesign/grafiken/rg-smaragd1.png", animClass: "fa" },
      { src: "/redesign/grafiken/rg-smaragd2.png", animClass: "fb" },
      { src: "/redesign/grafiken/rg-smaragd3.png", animClass: "fp" },
    ],
  },
  storm: {
    id: "storm",
    label: "Sturmring",
    requirement: "Für verifizierte Verkäufer",
    layers: [
      { src: "/redesign/grafiken/rg-sturm1.png", animClass: "fk" },
      { src: "/redesign/grafiken/rg-sturm2.png", animClass: "fk2" },
      { src: "/redesign/grafiken/rg-sturm3.png", animClass: "fa" },
    ],
  },
  sun: {
    id: "sun",
    label: "Sonnenring",
    requirement: "Ab 50 Abschlüssen",
    layers: [
      { src: "/redesign/grafiken/rg-sonne1.png", animClass: "fa" },
      { src: "/redesign/grafiken/rg-sonne2.png", animClass: "fb" },
      { src: "/redesign/grafiken/rg-sonne3.png", animClass: "fp" },
    ],
  },
  vortex: {
    id: "vortex",
    label: "Strudel",
    requirement: "Saison-Belohnung",
    layers: [
      { src: "/redesign/grafiken/rg-strudel1.png", animClass: "fs" },
      { src: "/redesign/grafiken/rg-strudel2.png", animClass: "fb" },
      { src: "/redesign/grafiken/rg-strudel3.png", animClass: "fp" },
    ],
  },
  ember: {
    id: "ember",
    label: "Glutring",
    requirement: "Nur für Gründungsmitglieder",
    layers: [
      { src: "/redesign/grafiken/rg-glut1.png", animClass: "fa" },
      { src: "/redesign/grafiken/rg-glut2.png", animClass: "fb" },
      { src: "/redesign/grafiken/rg-glut3.png", animClass: "fp" },
    ],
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
  if (!user) return frameId === "frost" || frameId === "ember";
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

/** Leitet einen passenden Standard-Rahmen aus Rolle & gespeicherter Auswahl ab. */
export function resolveDefaultFrame(
  user?: Pick<PublicUserProfile, "role" | "verified" | "dealsCount" | "avatarFrame"> | null
): AvatarFrameId {
  if (!user) return "ember";
  if (user.avatarFrame && RING_FRAMES[user.avatarFrame]) return user.avatarFrame;
  if (user.role === "founder" || user.role === "admin") return "ember";
  if (user.role === "beta") return "vortex";
  if (user.verified || (user.dealsCount || 0) >= 3) return "storm";
  return "frost";
}
