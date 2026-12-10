"use client";

import React, { useState } from "react";
import { useStore } from "@/lib/store";
import { HoloAvatarFrame } from "@/components/frames/holo-avatar-frame";
import { UserRole } from "@/types";
import {
  Settings,
  Send,
  Inbox,
  ShieldAlert,
  Lock,
  ArrowLeft,
  CheckCircle2,
  Users,
  Search,
  ShieldCheck,
  AlertCircle,
  X,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { VerifiedSeal } from "@/components/ui/verified-seal";
import { getVerificationTier } from "@/components/profile/verification-shield";
import { toast } from "@/components/ui/toast";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_DANGER,
  INPUT_BASE,
  formatEuro,
} from "@/lib/design-system";

export default function AdminPage() {
  const { currentUser, bulkSubmissions, users, assignUserRole, updateBulkSubmissionStatus } = useStore();
  const [activeTab, setActiveTab] = useState<"roles" | "bulk" | "discord">("roles");
  const [testStatus, setTestStatus] = useState<string | null>(null);
  const [testingChannel, setTestingChannel] = useState<string | null>(null);

  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "founder" | "member">("all");
  const [roleFeedback, setRoleFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [processingUserId, setProcessingUserId] = useState<string | null>(null);

  const hasAdminAccess = currentUser?.role === "founder" || currentUser?.role === "admin";

  if (!hasAdminAccess) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 bg-anvil border border-error/50 text-center space-y-4">
          <div className="w-14 h-14 bg-night text-error border border-error/50 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <span className="mf-label text-error block">403 // ZUGRIFF VERWEIGERT</span>
          <h1 className="mf-h2 text-2xl text-bone">Geschützter Bereich</h1>
          <p className="text-xs text-muted leading-relaxed">
            Dieser Bereich ist ausschließlich für Administratoren und Gründer von Manacards
            freigegeben.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className={cn(
                BTN_SECONDARY,
                "inline-flex items-center gap-1.5 px-5 py-2.5 text-xs min-h-[44px]"
              )}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Zurück zur Startseite</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    const q = userSearch.toLowerCase();
    const matchesSearch =
      u.username.toLowerCase().includes(q) ||
      (u.discordUsername && u.discordUsername.toLowerCase().includes(q)) ||
      (u.whatnotUsername && u.whatnotUsername.toLowerCase().includes(q));
    if (!matchesSearch) return false;
    if (roleFilter === "admin") return u.role === "admin";
    if (roleFilter === "founder") return u.role === "founder";
    if (roleFilter === "member") return u.role === "member" || u.role === "beta";
    return true;
  });

  const handleRoleChange = async (userId: string, newRole: UserRole, targetUsername: string) => {
    setProcessingUserId(userId);
    setRoleFeedback(null);

    if (userId === currentUser?.id && newRole !== "admin" && newRole !== "founder") {
      setRoleFeedback({
        type: "error",
        text: "Du kannst dir deine eigenen Administrator-Rechte nicht selbst entziehen.",
      });
      setProcessingUserId(null);
      return;
    }

    try {
      const result = await assignUserRole(userId, newRole);
      if (result.success) {
        setRoleFeedback({
          type: "success",
          text: `Rolle von ${targetUsername} wurde auf „${newRole}“ geändert.`,
        });
      } else {
        setRoleFeedback({
          type: "error",
          text: result.error || "Rollenänderung fehlgeschlagen.",
        });
      }
    } catch (e) {
      setRoleFeedback({
        type: "error",
        text: (e as Error).message || "Unerwarteter Fehler bei der Rollenzuweisung.",
      });
    } finally {
      setProcessingUserId(null);
    }
  };

  const handleTestChannel = async (channel: "sell" | "trade" | "looking_for" | "bulk") => {
    setTestingChannel(channel);
    setTestStatus(`Sende Test-Signal für „${channel}“ an Discord …`);

    const currentName = currentUser?.username || "Admin";
    const currentDiscord = currentUser?.discordUsername || "Levin";

    const sampleEmbeds: Record<string, any> = {
      sell: {
        title: "Nachtara VMAX #215/203 — Drachenwandel",
        description: "Test-Inserat aus der Manacards+ Admin-Zentrale.",
        photoUrl: "/background-slabs/pokemon-umbreon-moonbreon.png",
        fields: [
          { name: "Zustand", value: "NM", inline: true },
          { name: "Sprache", value: "DE", inline: true },
          { name: "Preis", value: "35,00 €", inline: true },
        ],
        slabData: {
          name: "Nachtara VMAX",
          set: "Drachenwandel",
          cardNumber: "215/203",
          condition: "NM",
          language: "DE",
          type: "sell",
          price: "35,00",
          photoUrl: "/background-slabs/pokemon-umbreon-moonbreon.png",
          username: currentName,
          discordUsername: currentDiscord,
          avatarUrl: currentUser?.avatarUrl,
          dealsCount: 18,
          allowOffers: true,
        },
      },
      trade: {
        title: "Nachtara VMAX #215/203 — 1:1 Tausch",
        description: "Suche gleichwertigen Tausch gegen Rayquaza VMAX Alt Art.",
        photoUrl: "/background-slabs/pokemon-crystal-lugia-30th.webp",
        fields: [
          { name: "Zustand", value: "NM", inline: true },
          { name: "Sprache", value: "EN", inline: true },
          { name: "ETV", value: "850,00 €", inline: true },
        ],
        slabData: {
          name: "Nachtara VMAX",
          set: "Evolving Skies",
          cardNumber: "215/203",
          condition: "NM",
          language: "EN",
          type: "trade",
          estimatedTradeValue: "850,00",
          photoUrl: "/background-slabs/pokemon-crystal-lugia-30th.webp",
          username: currentName,
          discordUsername: currentDiscord,
          avatarUrl: currentUser?.avatarUrl,
          dealsCount: 18,
          allowOffers: true,
        },
      },
      looking_for: {
        title: "Gesucht: Pikachu mit Grauem Filzhut (Van Gogh Promo)",
        description: "Suche versiegelt oder im Near-Mint-Zustand.",
        photoUrl: "/background-slabs/pokemon-pikachu-ex-asc.jpg",
        fields: [
          { name: "Zustand", value: "NM", inline: true },
          { name: "Sprache", value: "EN", inline: true },
          { name: "Budget", value: "130,00 €", inline: true },
        ],
        slabData: {
          name: "Pikachu mit Grauem Filzhut",
          set: "Van Gogh Promo",
          cardNumber: "085",
          condition: "NM",
          language: "EN",
          type: "looking_for",
          price: "130,00",
          photoUrl: "/background-slabs/pokemon-pikachu-ex-asc.jpg",
          username: currentName,
          discordUsername: currentDiscord,
          avatarUrl: currentUser?.avatarUrl,
          dealsCount: 18,
          allowOffers: true,
        },
      },
      bulk: {
        title: "Sammlungs-Ankauf: 14 Holo & Secret Rare Karten",
        description: "Sammlung zur Prüfung an Manacards eingereicht.",
        photoUrl: "/background-slabs/pokemon-lugia-v-alt.jpeg",
        fields: [
          { name: "Karten", value: "14", inline: true },
          { name: "Wunschpreis", value: "320,00 €", inline: true },
        ],
        slabData: {
          name: "14x Holo Sammlung",
          set: "Verschiedene Sets",
          cardNumber: "14x",
          condition: "NM",
          language: "DE",
          type: "bulk",
          price: "320,00",
          photoUrl: "/background-slabs/pokemon-lugia-v-alt.jpeg",
          username: currentName,
          discordUsername: currentDiscord,
          avatarUrl: currentUser?.avatarUrl,
          dealsCount: 18,
          allowOffers: true,
        },
      },
    };

    const sample = sampleEmbeds[channel];
    try {
      const res = await fetch("/api/discord", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          embed: {
            title: sample.title,
            description: sample.description,
            fields: sample.fields,
            image: { url: sample.photoUrl },
          },
          slabData: sample.slabData,
        }),
      });
      const data = await res.json();
      setTestStatus(
        data.success
          ? `Erfolgreich gesendet: „${channel}“ wurde in Discord veröffentlicht.`
          : `Hinweis: ${data.error}`
      );
    } catch (e) {
      setTestStatus(`Verbindungsfehler: ${(e as Error).message}`);
    } finally {
      setTestingChannel(null);
    }
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      <header className="pb-6 border-b border-seam space-y-2">
        <span className="mf-label text-muted block">ADMINISTRATION // MANACARDS</span>
        <h1 className="mf-h1 text-[clamp(28px,4vw,42px)] text-bone">Admin-Zentrale</h1>
        <p className="text-sm text-muted">
          Rollenverwaltung, eingegangene Sammlungs-Ankäufe und Discord-Webhook-Diagnostik.
        </p>
      </header>

      {/* Hairline Tabs */}
      <div className="inline-flex border border-seam divide-x divide-seam bg-anvil overflow-x-auto no-scrollbar max-w-full">
        {(
          [
            { id: "roles", label: "Rollen", count: users.length, icon: Users },
            { id: "bulk", label: "Ankäufe", count: bulkSubmissions.length, icon: Inbox },
            { id: "discord", label: "Discord", count: null, icon: Settings },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "relative flex items-center gap-2 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.06em] whitespace-nowrap min-h-[46px] cursor-pointer",
                active ? "bg-night text-bone font-bold" : "text-muted hover:text-bone"
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
              {t.count !== null && (
                <span className="text-[10px] text-subtle tabular-nums">{t.count}</span>
              )}
              {active && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ROLES */}
      {activeTab === "roles" && (
        <div className="space-y-4">
          {roleFeedback && (
            <div
              className={cn(
                "p-4 bg-anvil border flex items-center justify-between gap-3 text-xs",
                roleFeedback.type === "success"
                  ? "border-seek/60 text-seek"
                  : "border-error/60 text-error"
              )}
            >
              <div className="flex items-center gap-2">
                {roleFeedback.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{roleFeedback.text}</span>
              </div>
              <button
                type="button"
                aria-label="Schließen"
                onClick={() => setRoleFeedback(null)}
                className="min-w-[36px] min-h-[36px] flex items-center justify-center hover:bg-night cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="p-3 bg-anvil border border-seam flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Benutzer nach Name, Discord oder Whatnot suchen …"
                className={cn(INPUT_BASE, "pl-10 pr-9 py-2.5 text-xs min-h-[44px]")}
              />
            </div>

            <div className="inline-flex border border-seam divide-x divide-seam bg-night overflow-x-auto no-scrollbar">
              {[
                { id: "all", label: "Alle" },
                { id: "admin", label: "Admins" },
                { id: "founder", label: "Gründer" },
                { id: "member", label: "Mitglieder" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRoleFilter(f.id as any)}
                  className={cn(
                    "px-3.5 py-2 font-mono text-[11px] uppercase whitespace-nowrap min-h-[44px] cursor-pointer",
                    roleFilter === f.id ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-seam border border-seam bg-night">
            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-subtle text-xs">
                Keine Benutzer für „{userSearch}“ gefunden.
              </div>
            ) : (
              filteredUsers.map((user) => {
                const isAdmin = user.role === "admin";
                const isSelf = user.id === currentUser?.id;
                const isProcessing = processingUserId === user.id;

                return (
                  <div
                    key={user.id}
                    className="p-4 sm:p-5 bg-night hover:bg-anvil/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <HoloAvatarFrame
                        avatarUrl={user.avatarUrl}
                        username={user.username}
                        role={user.role}
                        verified={user.verified}
                        size="md"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-bold text-bone flex items-center gap-1.5">
                            {user.username}
                            {(user.verified || (user.dealsCount || 0) >= 3) && (
                              <VerifiedSeal
                                level={Math.max(1, getVerificationTier(user.dealsCount || 0).level)}
                                size={15}
                              />
                            )}
                          </p>
                          <span className="font-mono text-[10px] uppercase px-2 py-0.5 bg-anvil border border-seam text-muted">
                            {user.role}
                          </span>
                          {isSelf && (
                            <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 bg-bone text-night font-bold">
                              DU
                            </span>
                          )}
                        </div>
                        <p className="font-mono text-[11px] text-subtle">
                          {user.discordUsername ? `@${user.discordUsername}` : "Kein Discord"} ·{" "}
                          {user.dealsCount} Deals
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                      {!isAdmin ? (
                        <button
                          type="button"
                          disabled={isProcessing}
                          onClick={() => handleRoleChange(user.id, "admin", user.username)}
                          className={cn(BTN_SECONDARY, "px-3.5 py-2 text-xs min-h-[44px]")}
                        >
                          Zum Admin ernennen
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isProcessing || isSelf}
                          onClick={() => handleRoleChange(user.id, "member", user.username)}
                          className={cn(BTN_DANGER, "px-3.5 py-2 text-xs min-h-[44px]")}
                        >
                          Rechte entziehen
                        </button>
                      )}

                      <select
                        aria-label={`Rolle für ${user.username}`}
                        value={user.role}
                        disabled={isProcessing || (isSelf && user.role === "founder")}
                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole, user.username)}
                        className={cn(INPUT_BASE, "w-auto px-3 py-2 text-xs min-h-[44px] cursor-pointer")}
                      >
                        <option value="admin">Administrator</option>
                        <option value="founder">Gründer</option>
                        <option value="beta">Beta</option>
                        <option value="member">Mitglied</option>
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: BULK SUBMISSIONS */}
      {activeTab === "bulk" && (
        <div className="space-y-4">
          {bulkSubmissions.length === 0 ? (
            <div className="p-10 text-center bg-anvil border border-seam text-subtle text-xs">
              Noch keine Sammlungs-Ankäufe eingegangen.
            </div>
          ) : (
            <div className="space-y-4">
              {bulkSubmissions.map((sub) => (
                <div key={sub.id} className="relative p-5 bg-anvil border border-seam space-y-4">
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-sell" />
                  <div className="flex items-center justify-between pb-3 border-b border-seam">
                    <div className="flex items-center gap-3">
                      <HoloAvatarFrame
                        avatarUrl={sub.user.avatarUrl}
                        username={sub.user.username}
                        role={sub.user.role}
                        verified={sub.user.verified}
                        size="sm"
                      />
                      <div>
                        <p className="text-xs font-bold text-bone">{sub.user.username}</p>
                        <p className="font-mono text-[10px] text-subtle">
                          Discord: {sub.user.discordUsername || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-[10px] uppercase text-subtle block">WUNSCHSUMME</span>
                      <span className="font-mono text-sm font-medium text-sell tabular-nums">
                        {sub.askingPrice ? formatEuro(sub.askingPrice) : "Gebot erbeten"}
                      </span>
                    </div>
                  </div>

                  {sub.notes && (
                    <div className="text-xs bg-night p-3 border border-seam text-muted">
                      „{sub.notes}“
                    </div>
                  )}

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {sub.cards.map((c, idx) => (
                      <div key={idx} className="p-2 bg-night border border-seam text-[10px]">
                        <div className="aspect-[3/4] bg-anvil mb-1 overflow-hidden">
                          <img src={c.image} alt="" className="w-full h-full object-contain" />
                        </div>
                        <p className="font-bold text-bone truncate">{c.name || "Karte"}</p>
                        <p className="font-mono text-subtle">
                          {c.condition} · {c.language}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await updateBulkSubmissionStatus(sub.id, "offer_sent");
                        if (sub.user.discordUsername) {
                          try {
                            await navigator.clipboard.writeText(sub.user.discordUsername);
                          } catch {}
                        }
                        if (ok) toast.success("Status auf „Angebot gesendet“ gesetzt");
                        else toast.error("Status konnte nicht gespeichert werden");
                      }}
                      className={cn(BTN_PRIMARY, "flex-1 py-2.5 px-4 text-xs uppercase tracking-[0.06em] min-h-[44px]")}
                    >
                      Ankaufsangebot markieren
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextStatus = sub.status === "reviewing" ? "completed" : "reviewing";
                        const ok = await updateBulkSubmissionStatus(sub.id, nextStatus);
                        if (ok) toast.success(nextStatus === "completed" ? "Abgeschlossen" : "In Prüfung");
                        else toast.error("Status konnte nicht gespeichert werden");
                      }}
                      className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs min-h-[44px]")}
                    >
                      {sub.status === "reviewing" ? "Abschließen" : "In Prüfung"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DISCORD */}
      {activeTab === "discord" && (
        <div className="space-y-4">
          <div className="p-4 bg-anvil border border-seam text-xs text-muted flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-seek shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-bone flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Serverseitige Webhook-Sicherheit</span>
              </p>
              <p className="mt-1 leading-relaxed">
                Webhook-Tokens liegen ausschließlich serverseitig in Umgebungsvariablen (
                <code className="font-mono text-bone">DISCORD_WEBHOOK_URL</code>) und sind im
                Browser nicht einsehbar.
              </p>
            </div>
          </div>

          <div className="divide-y divide-seam border border-seam bg-night">
            {[
              { id: "bulk", num: "01", name: "#verkaufen · Sammlungs-Ankauf", stripe: "border-l-sell" },
              { id: "sell", num: "02", name: "#kaufen · Sofortkauf-Inserat", stripe: "border-l-buy" },
              { id: "trade", num: "03", name: "#tauschen · 1:1 Tausch", stripe: "border-l-trade" },
              { id: "looking_for", num: "04", name: "#gesucht · Suchanfrage", stripe: "border-l-seek" },
            ].map((ch) => (
              <div
                key={ch.id}
                className={cn(
                  "p-4 border-l-[3px] flex flex-col sm:flex-row sm:items-center justify-between gap-3",
                  ch.stripe
                )}
              >
                <div>
                  <span className="font-mono text-[10px] text-subtle block">{`${ch.num} // KANAL`}</span>
                  <p className="text-sm font-bold text-bone">{ch.name}</p>
                </div>
                <button
                  type="button"
                  disabled={testingChannel !== null}
                  onClick={() => handleTestChannel(ch.id as any)}
                  className={cn(
                    BTN_SECONDARY,
                    "px-4 py-2 text-xs font-mono uppercase tracking-[0.06em] inline-flex items-center justify-center gap-1.5 min-h-[44px]"
                  )}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Test senden</span>
                </button>
              </div>
            ))}
          </div>

          {testStatus && (
            <div className="p-3.5 bg-anvil border border-seam font-mono text-xs text-bone flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-seek shrink-0" />
              <span>{testStatus}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
