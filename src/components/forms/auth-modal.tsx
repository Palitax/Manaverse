"use client";

import React, { useState, useEffect } from "react";
import { useStore } from "@/lib/store";
import {
  X,
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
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
import { CrystalMark, DiscordIcon } from "@/components/brand/manaforge-brand";

export function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    loginWithDiscord,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
  } = useStore();

  const [tab, setTab] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (authModalMode) setTab(authModalMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setResetSent(false);
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && authModalOpen) closeAuthModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleDiscordClick = async () => {
    setLoading(true);
    setErrorMsg(null);
    const result = await loginWithDiscord();
    if (result?.error) {
      setErrorMsg(result.error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (tab === "register") {
        if (!username.trim()) {
          setErrorMsg("Bitte gib deinen gewünschten Trainer-Namen ein.");
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setErrorMsg("Das Passwort muss mindestens 6 Zeichen lang sein.");
          setLoading(false);
          return;
        }

        const res = await registerWithEmail(email, password, username);
        if (!res.success) {
          setErrorMsg(res.error || "Registrierung fehlgeschlagen.");
        } else if (res.requiresEmailConfirmation) {
          setTab("login");
          setSuccessMsg(
            "Bestätigungs-E-Mail gesendet. Klicke auf den Link in deinem Postfach und melde dich danach hier an — oder nutze oben die sofortige Discord-Anmeldung."
          );
        } else {
          setSuccessMsg("Konto erstellt. Du bist jetzt angemeldet.");
          setTimeout(() => closeAuthModal(), 1000);
        }
      } else {
        const res = await loginWithEmail(email, password);
        if (!res.success) {
          setErrorMsg(res.error || "Anmeldung fehlgeschlagen.");
        } else {
          setSuccessMsg("Erfolgreich angemeldet.");
          setTimeout(() => closeAuthModal(), 900);
        }
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Ein unerwarteter Fehler ist aufgetreten.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorMsg("Bitte gib zuerst deine E-Mail-Adresse ein.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const res = await resetPassword(email);
    setLoading(false);
    if (!res.success) {
      setErrorMsg(res.error || "Reset-Link konnte nicht gesendet werden.");
    } else {
      setResetSent(true);
      setSuccessMsg("Link zum Zurücksetzen wurde an deine E-Mail-Adresse gesendet.");
    }
  };

  return (
    <Portal>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tab === "register" ? "Konto erstellen" : "Anmelden"}
        onClick={closeAuthModal}
        className={cn(MODAL_OVERLAY, "z-[9999] overlay-fade")}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(MODAL_PANEL, "max-w-md p-6 sm:p-7 panel-rise")}
        >
          <button
            type="button"
            onClick={closeAuthModal}
            className={cn(BTN_CLOSE, "absolute top-4 right-4 z-20")}
            aria-label="Dialog schließen"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Header */}
          <div className="space-y-2 mb-6 pr-12">
            <div className="flex items-center gap-2.5">
              <CrystalMark size={32} variant="facets" />
              <span className="mf-label text-muted">MANAFORGE // KONTO</span>
            </div>
            <h2 className="mf-h2 text-2xl text-bone">
              {tab === "register" ? "Konto erstellen" : "Willkommen zurück"}
            </h2>
            <p className="text-xs text-muted">
              {tab === "register"
                ? "Karten einstellen, 1:1 tauschen und direkt mit Discord synchronisieren."
                : "Melde dich an, um deine Vitrine, Deals und Angebote zu verwalten."}
            </p>
          </div>

          {/* Sharp Segmented Tab Switcher */}
          <div className="grid grid-cols-2 border border-seam divide-x divide-seam bg-night mb-5">
            <button
              type="button"
              onClick={() => {
                setTab("register");
                setErrorMsg(null);
              }}
              className={cn(
                "relative py-2.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors min-h-[44px] cursor-pointer",
                tab === "register" ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
              )}
            >
              Registrieren
              {tab === "register" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setErrorMsg(null);
              }}
              className={cn(
                "relative py-2.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors min-h-[44px] cursor-pointer",
                tab === "login" ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
              )}
            >
              Anmelden
              {tab === "login" && (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />
              )}
            </button>
          </div>

          {/* 1-Click Discord OAuth */}
          <div className="space-y-2 mb-5">
            <button
              type="button"
              onClick={handleDiscordClick}
              disabled={loading}
              className={cn(
                BTN_SECONDARY,
                "w-full bg-night flex items-center justify-center gap-2.5 py-3 px-4 text-xs sm:text-sm min-h-[46px]"
              )}
            >
              <DiscordIcon className="w-5 h-5 text-bone shrink-0" />
              <span>{tab === "register" ? "Mit Discord registrieren" : "Mit Discord anmelden"}</span>
            </button>
            <p className="font-mono text-[10px] text-center text-subtle uppercase tracking-[0.06em]">
              Übernimmt Avatar und Discord-Tag direkt
            </p>
          </div>

          {/* Hairline Divider */}
          <div className="relative flex items-center justify-center my-5">
            <div className="border-t border-seam w-full" />
            <span className="bg-anvil px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-subtle absolute">
              oder per E-Mail
            </span>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-night border border-error/60 text-error text-xs flex items-start gap-2 toast-enter">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 bg-night border border-seek/60 text-seek text-xs flex items-start gap-2 toast-enter">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === "register" && (
              <div>
                <label htmlFor="auth-username" className="mf-label text-muted block mb-1.5">
                  Trainer-Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-username"
                    type="text"
                    required
                    autoComplete="username"
                    placeholder="Ash_Ketchum"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.replace(/\s+/g, "_"))}
                    className={cn(INPUT_BASE, "pl-9 pr-3 py-2.5 text-xs min-h-[44px]")}
                  />
                </div>
                <p className="text-[11px] text-subtle mt-1">
                  Keine Leerzeichen — längere Namen mit Unterstrich trennen.
                </p>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="mf-label text-muted block mb-1.5">
                E-Mail-Adresse
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="trainer@beispiel.de"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={cn(INPUT_BASE, "pl-9 pr-3 py-2.5 text-xs min-h-[44px]")}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="auth-password" className="mf-label text-muted">
                  Passwort
                </label>
                {tab === "login" && !resetSent && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted hover:text-bone underline underline-offset-4 cursor-pointer"
                  >
                    Passwort vergessen?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  autoComplete={tab === "register" ? "new-password" : "current-password"}
                  placeholder={tab === "register" ? "Mindestens 6 Zeichen" : "••••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(INPUT_BASE, "pl-9 pr-3 py-2.5 text-xs min-h-[44px]")}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn(
                BTN_PRIMARY,
                "w-full py-3 px-4 text-xs sm:text-sm uppercase tracking-[0.06em] min-h-[46px] flex items-center justify-center gap-2 mt-2"
              )}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span>{tab === "register" ? "Konto erstellen" : "Anmelden"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-seam text-center text-xs text-muted">
            {tab === "register" ? (
              <p>
                Bereits registriert?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setTab("login");
                    setErrorMsg(null);
                  }}
                  className="text-bone hover:underline font-bold cursor-pointer"
                >
                  Hier anmelden
                </button>
              </p>
            ) : (
              <p>
                Noch kein Konto?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setTab("register");
                    setErrorMsg(null);
                  }}
                  className="text-bone hover:underline font-bold cursor-pointer"
                >
                  Jetzt registrieren
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </Portal>
  );
}
