"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import { VerificationShield } from "@/components/profile/verification-shield";
import { UserRole } from "@/types";
import {
  CheckCircle,
  CheckCircle2,
  ExternalLink,
  Layers,
  Save,
  Zap,
  Lock,
  Gift,
  Timer,
  ChevronRight,
  Pencil,
  Tag,
  Plus,
  FileText,
  Circle,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  listingTypeLabel,
  formatEuro,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_DANGER,
  INPUT_BASE,
} from "@/lib/design-system";
import { CrystalMark, DiscordIcon } from "@/components/brand/manaforge-brand";
import { BoosterPackCard } from "@/components/booster/booster-pack-card";
import { AvatarCustomizerModal } from "@/components/profile/avatar-customizer-modal";
import { CollectorSlabCard } from "@/components/cards/collector-slab-card";

export default function ProfilePage() {
  const {
    currentUser,
    updateProfile,
    deals,
    listings,
    confirmDeal,
    loginWithDiscord,
    logout,
    isAuthenticated,
    openAuthModal,
    manaPoints,
    availableBoosters,
    openedBoostersCount,
    canClaimDailyBooster,
    dailyBoosterCountdown,
    openBoosterModal,
    claimDailyBooster,
  } = useStore();

  const [username, setUsername] = useState(currentUser?.username || "");
  const [whatnotUsername, setWhatnotUsername] = useState(currentUser?.whatnotUsername || "");
  const [discordUsername, setDiscordUsername] = useState(currentUser?.discordUsername || "");
  const [bio, setBio] = useState(currentUser?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatarUrl || "");
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentUser?.role || "member");
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [cardTab, setCardTab] = useState<"draft" | "active" | "sold" | "all">("active");

  useEffect(() => {
    if (currentUser) {
      setUsername(currentUser.username);
      setWhatnotUsername(currentUser.whatnotUsername || "");
      setDiscordUsername(currentUser.discordUsername || "");
      setBio(currentUser.bio || "");
      setAvatarUrl(currentUser.avatarUrl);
      setSelectedRole(currentUser.role);
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 bg-anvil border border-seam text-center space-y-6">
          <div className="w-14 h-14 bg-night border border-seam flex items-center justify-center mx-auto">
            <CrystalMark size={32} variant="facets" />
          </div>

          <div className="space-y-2">
            <span className="mf-label text-muted block">MANACARDS+ // PROFIL</span>
            <h1 className="mf-h2 text-2xl text-bone">Dein Sammler-Profil</h1>
            <p className="text-xs text-muted leading-relaxed">
              Melde dich an, um deine Inserate, bestätigten Deals und dein Discord-Profil zu
              verwalten.
            </p>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className={cn(
                BTN_PRIMARY,
                "w-full py-3 px-4 text-xs uppercase tracking-[0.06em] min-h-[46px]"
              )}
            >
              Mit E-Mail anmelden oder registrieren
            </button>
            <button
              type="button"
              onClick={() => loginWithDiscord()}
              className={cn(
                BTN_SECONDARY,
                "w-full bg-night flex items-center justify-center gap-2 py-3 px-4 text-xs min-h-[46px]"
              )}
            >
              <DiscordIcon className="w-4 h-4 text-bone shrink-0" />
              <span>Mit Discord anmelden</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const myDeals = deals.filter(
    (d) => d.sellerId === currentUser.id || d.buyerId === currentUser.id
  );
  const myListings = listings.filter(
    (l) => l.userId === currentUser.id || l.user?.id === currentUser.id
  );
  const myDrafts = myListings.filter((l) => l.status === "draft");
  const myActive = myListings.filter((l) => l.status === "active" || !l.status);
  const mySold = myListings.filter((l) => l.status === "sold");

  const displayedCards =
    cardTab === "draft"
      ? myDrafts
      : cardTab === "active"
      ? myActive
      : cardTab === "sold"
      ? mySold
      : myListings;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      username,
      whatnotUsername,
      discordUsername,
      bio,
      avatarUrl,
      role: selectedRole,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      {/* 1. PROFILE HEADER */}
      <section className="p-6 sm:p-8 rounded-[32px] bg-anvil border border-seam/70 space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <button
            type="button"
            onClick={() => setIsAvatarModalOpen(true)}
            className="relative group cursor-pointer select-none shrink-0"
            title="Profilbild & Rahmen ändern"
            aria-label="Profilbild und Rahmen ändern"
          >
            <HoloAvatarFrame
              avatarUrl={avatarUrl}
              username={username}
              role={selectedRole}
              frame={currentUser.avatarFrame}
              verified={currentUser.verified}
              size="xl"
            >
              <div className="absolute inset-0 bg-night/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-bone z-20">
                <Pencil className="w-4 h-4" />
                <span className="font-mono text-[10px] uppercase tracking-[0.08em]">Ändern</span>
              </div>
            </HoloAvatarFrame>
          </button>

          <div className="flex-1 text-center sm:text-left space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="mf-h1 text-2xl sm:text-3xl text-bone truncate">{username}</h1>
              <VerificationShield dealsCount={currentUser.dealsCount} size="md" textOnly />
            </div>

            <p className="text-sm text-muted max-w-xl">{bio || "Keine Bio hinterlegt."}</p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 font-mono text-xs text-subtle">
              {discordUsername && <span className="text-muted">DISCORD @{discordUsername}</span>}
              {whatnotUsername && (
                <a
                  href={`https://whatnot.com/user/${whatnotUsername}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-sell hover:underline"
                >
                  <span>WHATNOT @{whatnotUsername}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {(currentUser.role === "admin" || currentUser.role === "founder") && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1 text-buy hover:underline"
                >
                  <span>ADMIN-ZENTRALE</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-center sm:self-start">
            <Link
              href="/profile/setup"
              className={cn(
                BTN_SECONDARY,
                "px-4 min-h-[44px] text-xs inline-flex items-center gap-1.5"
              )}
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Profil &amp; Rahmen einrichten</span>
            </Link>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => logout()}
                className={cn(
                  BTN_DANGER,
                  "px-4 min-h-[44px] text-xs inline-flex items-center gap-1.5"
                )}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Abmelden</span>
              </button>
            )}
          </div>
        </div>

        {/* Hairline Profile Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-[20px] bg-night border border-seam/70 p-4">
            <span className="font-mono text-[10px] uppercase text-subtle block">MANA-PUNKTE</span>
            <span className="font-mono text-lg font-medium text-bone tabular-nums">
              {manaPoints.toLocaleString("de-DE")}
            </span>
          </div>
          <div className="rounded-[20px] bg-night border border-seam/70 p-4">
            <span className="font-mono text-[10px] uppercase text-subtle block">BESTÄTIGTE DEALS</span>
            <span className="font-mono text-lg font-medium text-bone tabular-nums">
              {currentUser.dealsCount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setCardTab("active");
              document.getElementById("profile-cards-section")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="rounded-[20px] bg-night hover:bg-anvil-hover border border-seam/70 p-4 text-left transition-colors cursor-pointer"
          >
            <span className="font-mono text-[10px] uppercase text-subtle block">AKTIVE INSERATE</span>
            <span className="font-mono text-lg font-medium text-bone tabular-nums">{myActive.length}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCardTab("draft");
              document.getElementById("profile-cards-section")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="rounded-[20px] bg-night hover:bg-anvil-hover border border-seam/70 p-4 text-left transition-colors cursor-pointer"
          >
            <span className="font-mono text-[10px] uppercase text-subtle block">ENTWÜRFE</span>
            <span className="font-mono text-lg font-medium text-bone tabular-nums">{myDrafts.length}</span>
          </button>
        </div>
      </section>

      {/* 2. MY CARDS & DRAFTS */}
      <section id="profile-cards-section" className="p-6 sm:p-8 rounded-[32px] bg-anvil border border-seam/70 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-seam">
          <div>
            <span className="mf-label text-subtle block">SAMMLUNG</span>
            <h2 className="mf-h2 text-xl sm:text-2xl text-bone mt-0.5">
              Meine Inserate &amp; Entwürfe
            </h2>
          </div>

          <Link
            href="/create"
            className={cn(
              BTN_PRIMARY,
              "px-4 py-2.5 text-xs uppercase tracking-[0.06em] flex items-center gap-2 self-start sm:self-auto min-h-[44px]"
            )}
          >
            <Plus className="w-4 h-4" />
            <span>Neues Inserat</span>
          </Link>
        </div>

        <div className="inline-flex flex-wrap border border-seam divide-x divide-seam bg-night">
          {(
            [
              { id: "active", label: "Aktiv", count: myActive.length, icon: CheckCircle2 },
              { id: "draft", label: "Entwürfe", count: myDrafts.length, icon: FileText },
              { id: "sold", label: "Verkauft", count: mySold.length, icon: Tag },
              { id: "all", label: "Alle", count: myListings.length, icon: Layers },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = cardTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setCardTab(t.id)}
                className={cn(
                  "relative px-4 py-2.5 font-mono text-xs uppercase tracking-[0.06em] flex items-center gap-2 cursor-pointer min-h-[44px]",
                  active ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
                <span className="text-[10px] text-subtle tabular-nums">{t.count}</span>
                {active && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />}
              </button>
            );
          })}
        </div>

        {displayedCards.length === 0 ? (
          <div className="py-12 px-4 bg-night border border-seam text-center space-y-3">
            <p className="text-sm font-bold text-bone">
              {cardTab === "draft"
                ? "Keine Entwürfe vorhanden"
                : cardTab === "active"
                ? "Keine aktiven Inserate online"
                : cardTab === "sold"
                ? "Keine verkauften Karten"
                : "Noch keine Karten angelegt"}
            </p>
            <p className="text-xs text-muted max-w-md mx-auto">
              Erstelle ein Inserat für Verkauf, Tausch oder Gesuch — oder speichere es vorab als Entwurf.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-seam border border-seam">
            {displayedCards.map((card) => (
              <div key={card.id} className="bg-night p-4 flex items-start justify-center">
                <CollectorSlabCard card={card} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. MANACARDS+ BOOSTER ARENA */}
      <section className="p-6 sm:p-8 rounded-[32px] bg-anvil border border-seam/70 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-seam">
          <div>
            <span className="mf-label text-sell block">COMMUNITY-BONUS</span>
            <h2 className="mf-h2 text-2xl text-bone mt-0.5">Manacards+ Booster</h2>
            <p className="text-xs sm:text-sm text-muted max-w-xl mt-1 leading-relaxed">
              Alle 24 Stunden ein kostenloser digitaler Booster für dein Mana-Guthaben.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-px bg-seam border border-seam self-start md:self-auto">
            <div className="bg-night px-4 py-2.5">
              <span className="font-mono text-[10px] uppercase text-subtle block">VERFÜGBAR</span>
              <span className="font-mono text-lg font-medium text-bone tabular-nums">
                {availableBoosters}
              </span>
            </div>
            <div className="bg-night px-4 py-2.5">
              <span className="font-mono text-[10px] uppercase text-subtle block">GEÖFFNET</span>
              <span className="font-mono text-lg font-medium text-muted tabular-nums">
                {openedBoostersCount}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col items-center space-y-4">
            <div onClick={openBoosterModal} className="cursor-pointer select-none">
              <BoosterPackCard
                size="hero"
                showRipGuide={false}
                interactive={false}
                disableEffects={true}
                className="mx-auto"
              />
            </div>

            <div className="w-full max-w-xs">
              {availableBoosters > 0 ? (
                <button
                  type="button"
                  onClick={openBoosterModal}
                  className={cn(
                    BTN_PRIMARY,
                    "w-full py-3.5 px-5 text-xs uppercase tracking-[0.06em] min-h-[48px] flex items-center justify-center gap-2"
                  )}
                >
                  <Zap className="w-4 h-4" />
                  <span>Booster öffnen ({availableBoosters})</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : canClaimDailyBooster ? (
                <button
                  type="button"
                  onClick={async () => {
                    await claimDailyBooster();
                    openBoosterModal();
                  }}
                  className={cn(
                    BTN_PRIMARY,
                    "w-full py-3.5 px-5 text-xs uppercase tracking-[0.06em] min-h-[48px] flex items-center justify-center gap-2"
                  )}
                >
                  <Gift className="w-4 h-4" />
                  <span>Täglichen Booster abholen</span>
                </button>
              ) : (
                <div className="text-center p-3.5 bg-night border border-seam space-y-1">
                  <p className="font-mono text-[10px] uppercase text-subtle">NÄCHSTER BOOSTER IN</p>
                  <p className="font-mono text-base font-medium text-bone tabular-nums">
                    {dailyBoosterCountdown}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="p-4 sm:p-5 bg-night border border-seam flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-anvil border border-seam flex items-center justify-center text-bone shrink-0">
                  <Gift className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-bone">Täglicher Gratis-Booster</h3>
                  <p className="text-xs text-muted">Alle 24 Stunden abholbar.</p>
                </div>
              </div>
              {canClaimDailyBooster ? (
                <button
                  type="button"
                  onClick={claimDailyBooster}
                  className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs min-h-[44px] whitespace-nowrap")}
                >
                  Abholen
                </button>
              ) : (
                <span className="px-3 py-1.5 bg-anvil border border-seam font-mono text-xs text-subtle inline-flex items-center gap-1.5">
                  <Timer className="w-3.5 h-3.5" />
                  <span>{dailyBoosterCountdown}</span>
                </span>
              )}
            </div>

            <div className="p-4 sm:p-5 bg-night border border-seam flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-anvil border border-seam flex items-center justify-center text-bone shrink-0">
                  <DiscordIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-bone">Discord-Verknüpfung</h3>
                  <p className="text-xs text-muted">
                    {currentUser.discordUsername
                      ? `Verbunden als @${currentUser.discordUsername}`
                      : "Verknüpfe Discord für Direktkontakt & Willkommens-Booster."}
                  </p>
                </div>
              </div>
              {currentUser.hasReceivedDiscordWelcomePack || currentUser.discordUsername ? (
                <span className="px-3 py-1.5 bg-anvil border border-seek/50 text-seek font-mono text-[11px] uppercase inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Aktiv</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => loginWithDiscord()}
                  className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs min-h-[44px] whitespace-nowrap")}
                >
                  Discord verbinden
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. EDIT PROFILE & DEALS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Edit Profile */}
        <section className="p-6 sm:p-8 rounded-[32px] bg-anvil border border-seam/70 space-y-5">
          <div className="pb-3 border-b border-seam">
            <span className="mf-label text-subtle block">EINSTELLUNGEN</span>
            <h2 className="mf-h2 text-xl text-bone mt-0.5">Profil &amp; Rahmen bearbeiten</h2>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div>
              <label className="mf-label text-muted block mb-1.5">Benutzername</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, "_"))}
                className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px]")}
              />
            </div>

            <div className="space-y-2">
              <span className="mf-label text-muted block">Profilrahmen</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  {
                    id: "admin",
                    label: "Admin",
                    sub: "Doppel-Rahmen",
                    isLocked: currentUser?.role !== "admin" && currentUser?.role !== "founder",
                  },
                  {
                    id: "founder",
                    label: "Gründer",
                    sub: "Gold-Kante",
                    isLocked: currentUser?.role !== "founder",
                  },
                  { id: "beta", label: "Beta", sub: "Cyan-Kante", isLocked: false },
                  { id: "member", label: "Standard", sub: "Seam-Kante", isLocked: false },
                ].map((opt) => {
                  const active = selectedRole === opt.id;
                  if (opt.isLocked) {
                    return (
                      <div
                        key={opt.id}
                        className="p-2.5 border border-seam bg-night text-subtle flex flex-col items-center justify-center gap-0.5 opacity-50 min-h-[58px]"
                      >
                        <span className="flex items-center gap-1 font-bold text-xs">
                          <Lock className="w-3 h-3" /> {opt.label}
                        </span>
                        <span className="font-mono text-[11px] uppercase">Gesperrt</span>
                      </div>
                    );
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedRole(opt.id as UserRole)}
                      className={cn(
                        "p-2.5 border flex flex-col items-center justify-center gap-0.5 transition-colors min-h-[58px] cursor-pointer",
                        active
                          ? "bg-anvil-hover border-bone text-bone font-bold"
                          : "bg-night border-seam text-muted hover:text-bone"
                      )}
                    >
                      <span className="text-xs font-bold">{opt.label}</span>
                      <span
                        className={cn(
                          "font-mono text-[11px] uppercase",
                          active ? "text-muted" : "text-subtle"
                        )}
                      >
                        {opt.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mf-label text-muted block mb-1.5">Avatar Bild-URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px]")}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mf-label text-muted block mb-1.5">Whatnot (@)</label>
                <input
                  type="text"
                  value={whatnotUsername}
                  onChange={(e) => setWhatnotUsername(e.target.value)}
                  className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px]")}
                />
              </div>
              <div>
                <label className="mf-label text-muted block mb-1.5">Discord-Tag</label>
                <input
                  type="text"
                  value={discordUsername}
                  onChange={(e) => setDiscordUsername(e.target.value)}
                  className={cn(INPUT_BASE, "px-3 py-2.5 min-h-[44px]")}
                />
              </div>
            </div>

            <div>
              <label className="mf-label text-muted block mb-1.5">Bio / Sammel-Fokus</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className={cn(INPUT_BASE, "p-3")}
              />
            </div>

            <button
              type="submit"
              className={cn(
                BTN_PRIMARY,
                "px-6 py-3 text-xs uppercase tracking-[0.06em] inline-flex items-center gap-2 min-h-[44px]"
              )}
            >
              <Save className="w-4 h-4" />
              <span>{savedSuccess ? "Gespeichert" : "Profil speichern"}</span>
            </button>
          </form>
        </section>

        {/* Deals & Mutual Confirmation */}
        <section className="p-6 sm:p-8 rounded-[32px] bg-anvil border border-seam/70 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-seam">
            <div>
              <span className="mf-label text-subtle block">TRANSAKTIONEN</span>
              <h2 className="mf-h2 text-xl text-bone mt-0.5">Deals ({myDeals.length})</h2>
            </div>
            <span className="font-mono text-[10px] uppercase text-subtle">
              BEIDSEITIGE BESTÄTIGUNG
            </span>
          </div>

          <p className="text-xs text-muted leading-relaxed">
            Sobald beide Parteien einen Deal als abgeschlossen bestätigen, steigt euer Zähler. Ab 3
            Deals wird das Manacards+-Siegel vergeben.
          </p>

          <div className="space-y-3 pt-1">
            {myDeals.length === 0 ? (
              <div className="text-center py-12 bg-night border border-seam text-subtle text-xs px-4">
                Noch keine Deals gestartet. Öffne eine Karte im Marktplatz und sende eine
                Kaufanfrage oder ein Tauschangebot.
              </div>
            ) : (
              myDeals.map((deal) => {
                const isSeller = deal.sellerId === currentUser.id;
                const myConfirmed = isSeller ? deal.sellerConfirmed : deal.buyerConfirmed;
                const partnerName = isSeller ? deal.buyerUsername : deal.sellerUsername;

                return (
                  <div key={deal.id} className="p-4 bg-night border border-seam space-y-3">
                    <div className="flex items-start justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-bone truncate">{deal.listingTitle}</p>
                        <p className="font-mono text-[11px] text-subtle mt-0.5">
                          {partnerName} · {listingTypeLabel(deal.listingType)}
                          {deal.priceOrValue ? ` · ${formatEuro(deal.priceOrValue)}` : ""}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "px-2 py-0.5 font-mono text-[10px] uppercase border shrink-0",
                          deal.status === "completed"
                            ? "border-seek/50 text-seek bg-anvil"
                            : "border-sell/50 text-sell bg-anvil"
                        )}
                      >
                        {deal.status === "completed" ? "Abgeschlossen" : "Offen"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-anvil p-2.5 border border-seam">
                      <div className="flex items-center gap-1.5">
                        {deal.sellerConfirmed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-seek shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-subtle shrink-0" />
                        )}
                        <span className="text-muted truncate">Verkäufer ({deal.sellerUsername})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {deal.buyerConfirmed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-seek shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-subtle shrink-0" />
                        )}
                        <span className="text-muted truncate">Käufer ({deal.buyerUsername})</span>
                      </div>
                    </div>

                    {deal.status !== "completed" &&
                      (myConfirmed ? (
                        <p className="font-mono text-[11px] text-sell text-center">
                          Bestätigt — warte auf {partnerName}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => confirmDeal(deal.id, isSeller ? "seller" : "buyer")}
                          className={cn(
                            BTN_PRIMARY,
                            "w-full min-h-[44px] text-xs uppercase tracking-[0.06em] flex items-center justify-center gap-1.5"
                          )}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Deal bestätigen</span>
                        </button>
                      ))}
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      <AvatarCustomizerModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatarUrl={avatarUrl}
        currentRole={selectedRole}
        currentFrame={currentUser.avatarFrame}
        dealsCount={currentUser.dealsCount}
        username={username}
        verified={currentUser.verified}
        userRole={currentUser.role}
        onSave={({ avatarUrl: newAvatar, role: newRole, avatarFrame: newFrame }) => {
          setAvatarUrl(newAvatar);
          setSelectedRole(newRole);
          updateProfile({
            avatarUrl: newAvatar,
            role: newRole,
            avatarFrame: newFrame,
          });
          setSavedSuccess(true);
          setTimeout(() => setSavedSuccess(false), 2500);
        }}
      />
    </div>
  );
}
