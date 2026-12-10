"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/lib/store";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import {
  X,
  CheckCircle2,
  User,
  Radio,
  Save,
  ArrowRight,
  Zap,
  Link2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_CLOSE,
  INPUT_BASE,
  MODAL_OVERLAY,
  MODAL_PANEL,
} from "@/lib/design-system";
import { Portal } from "@/components/ui/portal";
import { CrystalMark, DiscordIcon, ManaCardsWordmark } from "@/components/brand/manaforge-brand";
import confetti from "canvas-confetti";

const AVATAR_PRESETS = [
  { name: "Rayquaza", url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/384.png" },
  { name: "Glurak", url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/6.png" },
  { name: "Pikachu", url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png" },
  { name: "Mewtu", url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/150.png" },
  { name: "Gengar", url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png" },
  { name: "Evoli", url: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/133.png" },
];

export function DiscordWelcomeModal() {
  const { currentUser, updateProfile, openBoosterModal } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [whatnotUsername, setWhatnotUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [showCustomAvatarInput, setShowCustomAvatarInput] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const hasWelcomeParam =
      params.get("discord_welcome") === "1" ||
      params.get("welcome") === "discord" ||
      params.get("discord_onboarding") === "1";
    const hasStorageFlag = sessionStorage.getItem("manaforge_discord_welcome") === "true";

    if (hasWelcomeParam || hasStorageFlag) {
      setIsOpen(true);
      if (hasWelcomeParam) {
        const url = new URL(window.location.href);
        url.searchParams.delete("discord_welcome");
        url.searchParams.delete("welcome");
        url.searchParams.delete("discord_onboarding");
        window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
      }
      sessionStorage.removeItem("manaforge_discord_welcome");
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      setUsername(currentUser.username || "");
      setWhatnotUsername(currentUser.whatnotUsername || "");
      setBio(currentUser.bio || "");
      setAvatarUrl(currentUser.avatarUrl || "");
    }
  }, [currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => setIsOpen(false);

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({
        username: username.trim() || currentUser?.username || "Trainer",
        avatarUrl: avatarUrl || currentUser?.avatarUrl,
        whatnotUsername: whatnotUsername.trim() || undefined,
        bio: bio.trim() || undefined,
      });
      try {
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      } catch {
        // optional
      }
      setTimeout(() => {
        setIsSaving(false);
        setIsOpen(false);
      }, 500);
    } catch (err) {
      console.error("Fehler beim Speichern des Profils:", err);
      setIsSaving(false);
      setIsOpen(false);
    }
  };

  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Willkommen bei ManaCards+"
        onClick={handleClose}
        className={cn(MODAL_OVERLAY, "z-[9999] overlay-fade")}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(MODAL_PANEL, "max-w-lg p-6 sm:p-7 panel-rise")}
        >
          <button
            type="button"
            onClick={handleClose}
            className={cn(BTN_CLOSE, "absolute top-4 right-4 z-20")}
            aria-label="Schließen"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="space-y-3 mb-6 pr-12">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-night border border-seam flex items-center justify-center">
                <CrystalMark size={28} variant="facets" />
              </div>
              <Link2 className="w-4 h-4 text-subtle" />
              <div className="w-12 h-12 bg-night border border-seam flex items-center justify-center text-bone">
                <DiscordIcon className="w-6 h-6" />
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-night border border-seek/50 text-seek font-mono text-[10px] uppercase tracking-[0.08em]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mit Discord verbunden</span>
            </div>

            <h2 className="mf-h2 text-2xl text-bone">
              Willkommen bei <ManaCardsWordmark className="text-2xl" />
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              Dein Discord-Konto ist verknüpft. Passe jetzt Trainer-Name, Bio und Profilbild an.
            </p>
          </div>

          {/* Free Welcome Booster */}
          <div className="mb-6 p-4 bg-night border border-seam flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-14 border border-seam overflow-hidden shrink-0 bg-anvil">
                <img src="/manaforge-booster.png" alt="Manaforge Booster" className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-sell block">
                  DISCORD-BONUS
                </span>
                <h3 className="text-sm font-bold text-bone">1x Gratis ManaCards+ Booster</h3>
                <p className="text-[11px] text-muted">Digital öffnen und Mana-Punkte sammeln.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openBoosterModal();
              }}
              className={cn(
                BTN_SECONDARY,
                "w-full sm:w-auto px-3.5 py-2 text-xs min-h-[44px] flex items-center justify-center gap-1.5 whitespace-nowrap"
              )}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Booster öffnen</span>
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            {/* Avatar Picker */}
            <div className="bg-night p-4 border border-seam space-y-3">
              <span className="mf-label text-muted block">Profilbild</span>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <HoloAvatarFrame
                  avatarUrl={avatarUrl}
                  username={username || "Trainer"}
                  role={currentUser?.role || "member"}
                  verified={Boolean(currentUser?.verified)}
                  size="lg"
                />
                <div className="flex-1 w-full space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {currentUser?.avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl(currentUser.avatarUrl)}
                        className={cn(
                          "px-2.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer min-h-[36px] flex items-center gap-1.5",
                          avatarUrl === currentUser.avatarUrl
                            ? "bg-anvil-hover text-bone border-bone"
                            : "bg-anvil text-muted border-seam hover:text-bone"
                        )}
                      >
                        <DiscordIcon className="w-3.5 h-3.5" />
                        <span>Discord</span>
                      </button>
                    )}
                    {AVATAR_PRESETS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() => setAvatarUrl(p.url)}
                        className={cn(
                          "px-2.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer min-h-[36px] flex items-center gap-1.5",
                          avatarUrl === p.url
                            ? "bg-anvil-hover text-bone border-bone"
                            : "bg-anvil text-muted border-seam hover:text-bone"
                        )}
                      >
                        <img src={p.url} alt={p.name} className="w-4 h-4 object-contain" />
                        <span>{p.name}</span>
                      </button>
                    ))}
                  </div>

                  {!showCustomAvatarInput ? (
                    <button
                      type="button"
                      onClick={() => setShowCustomAvatarInput(true)}
                      className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted hover:text-bone underline cursor-pointer"
                    >
                      + Eigene Bild-URL eingeben
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="url"
                        placeholder="https://dein-bild.jpg"
                        value={customAvatarUrl}
                        onChange={(e) => setCustomAvatarUrl(e.target.value)}
                        className={cn(INPUT_BASE, "flex-1 px-3 py-1.5 text-xs min-h-[38px]")}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customAvatarUrl.trim()) setAvatarUrl(customAvatarUrl.trim());
                        }}
                        className={cn(BTN_SECONDARY, "px-3 py-1.5 text-xs min-h-[38px]")}
                      >
                        Übernehmen
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="welcome-username" className="mf-label text-muted block mb-1.5">
                Trainer-Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="welcome-username"
                  type="text"
                  required
                  placeholder="All_Out_Luffy"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/\s+/g, "_"))}
                  className={cn(INPUT_BASE, "pl-9 pr-3 py-2.5 text-xs min-h-[44px]")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="welcome-whatnot" className="mf-label text-muted block mb-1.5">
                Whatnot-Nutzername (optional)
              </label>
              <div className="relative">
                <Radio className="w-4 h-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="welcome-whatnot"
                  type="text"
                  placeholder="all_out_luffy"
                  value={whatnotUsername}
                  onChange={(e) => setWhatnotUsername(e.target.value)}
                  className={cn(INPUT_BASE, "pl-9 pr-3 py-2.5 text-xs min-h-[44px]")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="welcome-bio" className="mf-label text-muted block mb-1.5">
                Über dich (optional)
              </label>
              <textarea
                id="welcome-bio"
                rows={2}
                placeholder="z. B. Sammle Vintage WOTC Holos & japanische Promos …"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={cn(INPUT_BASE, "p-3 text-xs resize-none")}
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5">
              <button
                type="button"
                onClick={handleClose}
                className={cn(BTN_SECONDARY, "px-5 py-3 text-xs min-h-[44px]")}
              >
                Später anpassen
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className={cn(
                  BTN_PRIMARY,
                  "flex-1 py-3 px-5 text-xs uppercase tracking-[0.06em] min-h-[44px] flex items-center justify-center gap-2"
                )}
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? "Wird gespeichert …" : "Speichern & Starten"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}
