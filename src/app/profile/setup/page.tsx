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
import { ForgeCta, GoldCheckBadge } from "@/components/brand/manaforge-brand";
import { toast } from "@/components/ui/toast";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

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
    resolveDefaultFrame(currentUser) || "frost"
  );
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.username || "");
      if (currentUser.avatarUrl) {
        setSelectedAvatar(currentUser.avatarUrl);
      }
      const resolved = resolveDefaultFrame(currentUser);
      if (resolved) setSelectedFrame(resolved);
    }
  }, [currentUser]);

  const activeFrameSpec = RING_FRAMES[selectedFrame] || RING_FRAMES.frost;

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
        {/* Left Main Card: Name + 8 Avatars + 6 Frames (Page 35) */}
        <section
          aria-labelledby="profile-setup-heading"
          className="lg:col-span-8 rounded-[28px] bg-anvil border border-seam/70 p-6 sm:p-8 lg:p-10 space-y-7"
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

          {/* 8 Profilbilder */}
          <div className="space-y-3">
            <h2 className="font-display font-extrabold text-[17px] text-bone">
              Profilbild
            </h2>
            <div
              role="radiogroup"
              aria-label="Profilbild auswählen"
              className="flex flex-wrap items-center gap-3 sm:gap-3.5"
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
                      "w-14 h-14 sm:w-[62px] sm:h-[62px] rounded-full overflow-hidden p-0.5 transition-transform cursor-pointer shrink-0",
                      active
                        ? "ring-[3px] ring-gold ring-offset-2 ring-offset-anvil scale-105"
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

          {/* 6 Rahmen */}
          <div className="space-y-3">
            <div>
              <h2 className="font-display font-extrabold text-[17px] text-bone">
                Rahmen
              </h2>
              <p className="text-xs sm:text-[13px] text-muted mt-0.5">
                Dein Status schaltet neue Rahmen frei.
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="Profilrahmen auswählen"
              className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-3.5"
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
                    disabled={!unlocked}
                    onClick={() => unlocked && setSelectedFrame(frame.id)}
                    className={cn(
                      "rounded-[20px] p-4 sm:p-5 flex flex-col items-center text-center gap-3 border transition-all min-h-[156px]",
                      selected
                        ? "bg-[#2C1F3C] border-2 border-gold shadow-[0_0_24px_rgba(241,195,103,0.16)]"
                        : unlocked
                        ? "bg-night/55 border-seam/70 hover:border-seam-strong cursor-pointer"
                        : "bg-night/35 border-seam/50 opacity-55 cursor-not-allowed"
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

                    <div className="space-y-0.5">
                      <p className="text-sm font-extrabold text-bone leading-tight">
                        {frame.label}
                      </p>
                      <p className="text-[11px] text-muted inline-flex items-center justify-center gap-1 leading-snug">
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

        {/* Right Live Preview Card (Page 35 Right) */}
        <aside
          aria-label="Profil-Vorschau"
          className="lg:col-span-4 lg:sticky lg:top-24 mf-card-hero mf-grain rounded-[28px] p-6 sm:p-8 flex flex-col items-center text-center space-y-5"
        >
          <div className="pt-2">
            <HoloAvatarFrame
              avatarUrl={selectedAvatar}
              username={displayName || "Mia_TCG"}
              role={currentUser?.role || "member"}
              frame={selectedFrame}
              verified={Boolean(currentUser?.verified)}
              size="2xl"
            />
          </div>

          <div className="space-y-2">
            <p className="font-display font-extrabold text-2xl text-bone tracking-[-0.02em]">
              {displayName.trim() || "Mia_TCG"}
            </p>
            <span className="inline-flex px-3.5 py-1 rounded-full bg-gold text-night text-xs font-extrabold">
              {activeFrameSpec.label}
            </span>
          </div>

          {/* "So sehen dich andere" Preview Strip */}
          <div className="w-full rounded-[20px] bg-night/80 backdrop-blur-xs border border-white/10 p-4 text-left space-y-2.5">
            <p className="text-xs font-bold text-bone/85">
              So sehen dich andere
            </p>
            <div className="flex items-center gap-3">
              <HoloAvatarFrame
                avatarUrl={selectedAvatar}
                username={displayName || "Mia_TCG"}
                role={currentUser?.role || "member"}
                frame={selectedFrame}
                verified={Boolean(currentUser?.verified)}
                size="sm"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-bone truncate">
                    {displayName.trim() || "Mia_TCG"}
                  </span>
                  <GoldCheckBadge size={14} />
                </div>
                <p className="text-[11.5px] text-bone/75 truncate mt-0.5">
                  Verkauft Pikachu ex für 189 €
                </p>
              </div>
            </div>
          </div>

          <ForgeCta
            onClick={handleSave}
            disabled={isSaving}
            className="w-full min-h-[48px]"
          >
            {isSaving ? "Speichert …" : "Profil speichern"}
          </ForgeCta>
        </aside>
      </div>
    </div>
  );
}
