"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import type { AvatarFrameId } from "@/types";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import {
  PROFILE_AVATAR_PRESETS,
  RING_FRAME_LIST,
  RING_FRAMES,
  isRingFrameUnlocked,
  resolveDefaultFrame,
} from "@/components/frames/ring-frames";
import {
  ForgeCta,
  GoldCheckBadge,
  SectionBackdrop,
} from "@/components/brand/manaforge-brand";
import { toast } from "@/components/ui/toast";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Screen „Profil einrichten“ — exakt nach Übergabe (Zeilen 203–211) & Seite 35:
 * - Voreinstellung: Glutkopf mit Glutring
 * - 8 offizielle .webp Profilbilder (role="radio", 4 px goldener Auswahlring)
 * - 6 animierte 3-Ebenen-PNG-Rahmen in 3 Spalten (120 px, gewählte Karte: 3 px Gold-Rand,
 *   gesperrte Karten: opacity 0.5, Schloss-Symbol, aria-disabled)
 * - Live-Vorschau rechts auf licht-hero: 240 px Profil, Name, Gold-Chip,
 *   „So sehen dich andere“ mit 44 px Profil und Glut-Button „Profil speichern“
 */
export default function ProfileSetupPage() {
  const router = useRouter();
  const { currentUser, updateProfile, openAuthModal } = useStore();

  const [displayName, setDisplayName] = useState(
    currentUser?.username || "Mia_TCG"
  );
  const [selectedAvatar, setSelectedAvatar] = useState(
    currentUser?.avatarUrl || PROFILE_AVATAR_PRESETS[0].url
  );
  const [selectedFrame, setSelectedFrame] = useState<AvatarFrameId>(
    currentUser ? resolveDefaultFrame(currentUser) : "ember"
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.username || "");
      if (currentUser.avatarUrl) {
        setSelectedAvatar(currentUser.avatarUrl);
      }
      setSelectedFrame(resolveDefaultFrame(currentUser));
    }
  }, [currentUser]);

  const activeFrameSpec = RING_FRAMES[selectedFrame] || RING_FRAMES.ember;

  const handleSave = async () => {
    if (!currentUser) {
      openAuthModal("register");
      return;
    }
    const cleanName = displayName.trim().replace(/\s+/g, "_");
    if (!cleanName) {
      toast.error("Bitte gib einen Anzeigenamen ein.");
      return;
    }
    setIsSaving(true);
    try {
      await updateProfile({
        username: cleanName,
        avatarUrl: selectedAvatar,
        avatarFrame: selectedFrame,
      });
      toast.success(
        "Profil gespeichert",
        `Willkommen in der Community, ${cleanName}!`
      );
      router.push("/profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-12">
      {/* Mobile Stepper (Desktop stepper lives in Navbar) */}
      <div className="flex sm:hidden items-center justify-center gap-4 mb-5 text-xs font-semibold">
        <span className="inline-flex items-center gap-1.5 text-bone">
          <span className="w-5 h-5 rounded-full bg-gold text-night text-[11px] font-extrabold inline-flex items-center justify-center">
            1
          </span>
          <span>Konto</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-bone">
          <span className="w-5 h-5 rounded-full bg-bone text-night text-[11px] font-extrabold inline-flex items-center justify-center">
            2
          </span>
          <span>Profil</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-subtle">
          <span className="w-5 h-5 rounded-full bg-anvil border border-seam text-subtle text-[11px] font-bold inline-flex items-center justify-center">
            3
          </span>
          <span>Fertig</span>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Linke Karte: Name + 8 Profilbilder + 6 Rahmen (120 px) */}
        <section
          aria-labelledby="profile-setup-heading"
          className="lg:col-span-8 rounded-[32px] bg-anvil border border-seam/70 p-6 sm:p-8 lg:p-10 space-y-7"
        >
          <div className="space-y-2">
            <h1
              id="profile-setup-heading"
              className="mf-display text-[clamp(30px,4vw,44px)] text-bone leading-tight"
            >
              Richte dein Profil ein
            </h1>
            <p className="text-sm sm:text-[15.5px] text-muted leading-relaxed">
              Wähle ein Profilbild und einen Rahmen. Beides kannst du später
              jederzeit ändern.
            </p>
          </div>

          {/* Anzeigename */}
          <div className="space-y-2 max-w-[340px]">
            <label
              htmlFor="setup-display-name"
              className="block text-xs font-bold text-bone/90"
            >
              Anzeigename
            </label>
            <input
              id="setup-display-name"
              type="text"
              value={displayName}
              onChange={(e) =>
                setDisplayName(e.target.value.replace(/\s+/g, "_"))
              }
              placeholder="Mia_TCG"
              className="w-full min-h-[46px] px-4 rounded-full bg-night border border-seam focus:border-bone text-sm font-semibold text-bone placeholder:text-subtle outline-none transition-colors"
            />
          </div>

          {/* 8 offizielle Profilbilder (4 px goldener Auswahlring) */}
          <div className="space-y-3">
            <h2 className="font-display font-extrabold text-[18px] text-bone">
              Profilbild
            </h2>
            <div
              role="radiogroup"
              aria-label="Profilbild auswählen"
              className="flex flex-wrap items-center gap-3.5"
            >
              {PROFILE_AVATAR_PRESETS.map((preset) => {
                const active = selectedAvatar === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={preset.name}
                    onClick={() => setSelectedAvatar(preset.url)}
                    className={cn(
                      "w-14 h-14 sm:w-[64px] sm:h-[64px] rounded-full overflow-hidden transition-transform cursor-pointer shrink-0",
                      active
                        ? "ring-[4px] ring-gold ring-offset-2 ring-offset-anvil scale-105"
                        : "opacity-85 hover:opacity-100 hover:scale-105"
                    )}
                  >
                    <img
                      src={preset.url}
                      alt={preset.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6 animierte 3-Ebenen-Rahmen (120 px) */}
          <div className="space-y-3">
            <div>
              <h2 className="font-display font-extrabold text-[18px] text-bone">
                Rahmen
              </h2>
              <p className="text-xs sm:text-[13.5px] text-muted mt-0.5">
                Dein Status schaltet neue Rahmen frei.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Profilrahmen auswählen"
              className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 gap-3.5"
            >
              {RING_FRAME_LIST.map((frame) => {
                const unlocked = isRingFrameUnlocked(frame.id, currentUser);
                const selected = selectedFrame === frame.id;

                return (
                  <button
                    key={frame.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-disabled={!unlocked}
                    onClick={() => unlocked && setSelectedFrame(frame.id)}
                    className={cn(
                      "rounded-[24px] p-4 sm:p-5 flex flex-col items-center text-center gap-2 transition-all",
                      selected
                        ? "bg-[#312242] border-[3px] border-gold shadow-[0_0_26px_rgba(244,198,103,0.18)]"
                        : unlocked
                        ? "bg-night/60 border border-seam/70 hover:border-seam-strong cursor-pointer"
                        : "bg-night/40 border border-seam/50 opacity-50 cursor-not-allowed"
                    )}
                  >
                    <HoloAvatarFrame
                      avatarUrl={selectedAvatar}
                      username={displayName || "M"}
                      role={currentUser?.role || "member"}
                      frame={frame.id}
                      verified={Boolean(currentUser?.verified)}
                      size="lg"
                    />

                    <div className="space-y-0.5 pt-1">
                      <p className="text-sm font-extrabold text-bone leading-tight">
                        {frame.label}
                      </p>
                      <p className="text-[11.5px] text-muted inline-flex items-center justify-center gap-1 leading-snug">
                        {!unlocked && (
                          <Lock className="w-3 h-3 shrink-0 text-subtle" />
                        )}
                        <span>{frame.requirement}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Rechte Live-Vorschaukarte auf licht-hero (240 px Profil + 44 px Verkäuferzeile) */}
        <aside
          aria-label="Profil-Vorschau"
          className="lg:col-span-4 lg:sticky lg:top-24 mf-card-hero mf-grain rounded-[32px] p-6 sm:p-8 flex flex-col items-center text-center space-y-5"
        >
          <SectionBackdrop variant="hero" />

          <div className="pt-1">
            <HoloAvatarFrame
              avatarUrl={selectedAvatar}
              username={displayName || "Mia_TCG"}
              role={currentUser?.role || "founder"}
              frame={selectedFrame}
              verified={Boolean(currentUser?.verified)}
              size="2xl"
            />
          </div>

          <div className="space-y-2">
            <p className="font-display font-extrabold text-2xl sm:text-[26px] text-bone tracking-[-0.02em]">
              {displayName.trim() || "Mia_TCG"}
            </p>
            <span className="inline-flex px-4 py-1 rounded-full bg-gold text-night text-xs font-extrabold">
              {activeFrameSpec.label}
            </span>
          </div>

          {/* „So sehen dich andere“ mit 44 px Profil */}
          <div className="w-full rounded-[24px] bg-night/82 backdrop-blur-xs border border-white/10 p-4 text-left space-y-2.5">
            <p className="text-xs font-bold text-bone/85">
              So sehen dich andere
            </p>
            <div className="flex items-center gap-3">
              <HoloAvatarFrame
                avatarUrl={selectedAvatar}
                username={displayName || "Mia_TCG"}
                role={currentUser?.role || "founder"}
                frame={selectedFrame}
                verified={Boolean(currentUser?.verified)}
                size="sm"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-bone truncate">
                    {displayName.trim() || "Mia_TCG"}
                  </span>
                  <GoldCheckBadge size={15} />
                </div>
                <p className="text-xs text-bone/78 truncate mt-0.5">
                  Verkauft Pikachu ex für 189 €
                </p>
              </div>
            </div>
          </div>

          <ForgeCta
            onClick={handleSave}
            disabled={isSaving}
            className="w-full"
          >
            {isSaving ? "Speichert …" : "Profil speichern"}
          </ForgeCta>
        </aside>
      </div>
    </div>
  );
}
