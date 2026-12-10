"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { X, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  BTN_PRIMARY,
  BTN_CLOSE,
  MODAL_OVERLAY,
  MODAL_PANEL,
} from "@/lib/design-system";
import { Portal } from "@/components/ui/portal";
import {
  ForgeCta,
  DiscordIcon,
  GoogleIcon,
  AppleIcon,
} from "@/components/brand/manaforge-brand";

export function AuthModal() {
  const router = useRouter();
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    loginWithDiscord,
    loginWithGoogle,
    loginWithApple,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
  } = useStore();

  const [tab, setTab] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"discord" | "google" | "apple" | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (authModalMode) setTab(authModalMode);
    setErrorMsg(null);
    setSuccessMsg(null);
    setResetSent(false);
    setLoading(false);
    setOauthLoading(null);
  }, [authModalMode, authModalOpen]);

  useEffect(() => {
    const handlePageShow = () => {
      setLoading(false);
      setOauthLoading(null);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && authModalOpen) closeAuthModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleDiscordClick = async () => {
    setOauthLoading("discord");
    setErrorMsg(null);
    const result = await loginWithDiscord();
    if (result?.error) {
      setErrorMsg(result.error);
      setOauthLoading(null);
    }
  };

  const handleGoogleClick = async () => {
    setOauthLoading("google");
    setErrorMsg(null);
    const result = await loginWithGoogle();
    if (result?.error) {
      setErrorMsg(result.error);
      setOauthLoading(null);
    }
  };

  const handleAppleClick = async () => {
    setOauthLoading("apple");
    setErrorMsg(null);
    const result = await loginWithApple();
    if (result?.error) {
      setErrorMsg(result.error);
      setOauthLoading(null);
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
          setErrorMsg("Bitte gib deinen gewünschten Anzeigenamen ein.");
          setLoading(false);
          return;
        }
        if (password.length < 6) {
          setErrorMsg("Das Passwort muss mindestens 6 Zeichen lang sein.");
          setLoading(false);
          return;
        }
        if (!acceptedTerms) {
          setErrorMsg(
            "Bitte bestätige die Nutzungsbedingungen und den Datenschutz."
          );
          setLoading(false);
          return;
        }

        const res = await registerWithEmail(email, password, username);
        if (!res.success) {
          setErrorMsg(res.error || "Registrierung fehlgeschlagen.");
        } else if (res.requiresEmailConfirmation) {
          setTab("login");
          setSuccessMsg(
            "Bestätigungs-E-Mail gesendet. Bestätige den Link in deinem Postfach oder nutze oben die Discord-Anmeldung."
          );
        } else {
          closeAuthModal();
          router.push("/profile/setup");
        }
      } else {
        const res = await loginWithEmail(email, password);
        if (!res.success) {
          setErrorMsg(res.error || "Anmeldung fehlgeschlagen.");
        } else {
          setSuccessMsg("Erfolgreich angemeldet.");
          setTimeout(() => closeAuthModal(), 600);
        }
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Ein unerwarteter Fehler ist aufgetreten."
      );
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
      setSuccessMsg(
        "Link zum Zurücksetzen wurde an deine E-Mail-Adresse gesendet."
      );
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
          className={cn(
            MODAL_PANEL,
            "max-w-[460px] bg-night p-6 sm:p-8 panel-rise space-y-5"
          )}
        >
          <button
            type="button"
            onClick={closeAuthModal}
            className={cn(BTN_CLOSE, "absolute top-4 right-4 z-20")}
            aria-label="Dialog schließen"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Pill Tab Switcher */}
          <div className="pr-12">
            <div
              role="tablist"
              aria-label="Anmelden oder Registrieren"
              className="rounded-full bg-anvil border border-seam/70 p-1 grid grid-cols-2 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "login"}
                onClick={() => {
                  setTab("login");
                  setErrorMsg(null);
                  setLoading(false);
                  setOauthLoading(null);
                }}
                className={cn(
                  "min-h-[40px] rounded-full text-sm font-extrabold transition-colors cursor-pointer",
                  tab === "login"
                    ? "bg-bone text-night"
                    : "text-bone/80 hover:text-bone"
                )}
              >
                Anmelden
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "register"}
                onClick={() => {
                  setTab("register");
                  setErrorMsg(null);
                  setLoading(false);
                  setOauthLoading(null);
                }}
                className={cn(
                  "min-h-[40px] rounded-full text-sm font-extrabold transition-colors cursor-pointer",
                  tab === "register"
                    ? "bg-bone text-night"
                    : "text-bone/80 hover:text-bone"
                )}
              >
                Registrieren
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <h2 className="mf-h2 text-2xl sm:text-[28px] text-bone">
              {tab === "login" ? "Willkommen zurück" : "Konto erstellen"}
            </h2>
            <p className="text-sm text-bone/78 leading-relaxed">
              {tab === "login"
                ? "Melde dich an, um zu verkaufen, zu tauschen und Gesuche zu posten."
                : "Karten einstellen, 1:1 tauschen und direkt mit Discord synchronisieren."}
            </p>
          </div>

          {/* OAuth */}
          <div className="space-y-2.5">
            <ForgeCta
              compact
              showLogo={false}
              onClick={handleDiscordClick}
              disabled={loading || oauthLoading !== null}
              className="w-full"
            >
              <span className="inline-flex items-center gap-2">
                {oauthLoading === "discord" ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#9DA7FF]" />
                ) : (
                  <DiscordIcon className="w-4 h-4 text-[#9DA7FF]" />
                )}
                <span>
                  {tab === "register"
                    ? "Mit Discord registrieren"
                    : "Mit Discord anmelden"}
                </span>
              </span>
            </ForgeCta>

            <button
              type="button"
              onClick={handleAppleClick}
              disabled={loading || oauthLoading !== null}
              className="md:hidden w-full min-h-[46px] px-5 rounded-full bg-transparent hover:bg-anvil border border-seam-strong text-bone text-sm font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-45"
            >
              <AppleIcon className="w-5 h-5 text-bone" />
              <span>Mit Apple anmelden</span>
            </button>

            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={loading || oauthLoading !== null}
              className="w-full min-h-[46px] px-5 rounded-full bg-transparent hover:bg-anvil border border-seam-strong text-bone text-sm font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-45"
            >
              <GoogleIcon className="w-5 h-5" />
              <span>Mit Google anmelden</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-seam w-full" />
            <span className="bg-night px-3 text-xs text-subtle whitespace-nowrap">
              oder mit E-Mail
            </span>
            <div className="border-t border-seam w-full" />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-2xl bg-anvil border border-error/60 text-error text-xs flex items-start gap-2 toast-enter">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-2xl bg-anvil border border-trade/60 text-trade text-xs flex items-start gap-2 toast-enter">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === "register" && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-username"
                  className="block text-xs font-bold text-bone/90"
                >
                  Anzeigename
                </label>
                <input
                  id="auth-username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Mia_TCG"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.replace(/\s+/g, "_"))
                  }
                  className="w-full min-h-[44px] px-4 rounded-[14px] bg-anvil border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold text-bone/90"
              >
                E-Mail
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@beispiel.de"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-[14px] bg-anvil border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold text-bone/90"
              >
                Passwort
              </label>
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={
                  tab === "register" ? "new-password" : "current-password"
                }
                placeholder={
                  tab === "register" ? "Mindestens 6 Zeichen" : "Dein Passwort"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-[14px] bg-anvil border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
              />
              {tab === "login" && !resetSent && (
                <div className="flex justify-end pt-0.5">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-semibold text-bone/80 hover:text-bone underline underline-offset-4 cursor-pointer min-h-[32px]"
                  >
                    Passwort vergessen?
                  </button>
                </div>
              )}
            </div>

            {tab === "register" && (
              <label className="flex items-start gap-2.5 min-h-[44px] pt-1 text-xs text-muted leading-relaxed cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mf-checkbox mt-0.5"
                />
                <span>
                  Ich akzeptiere die{" "}
                  <strong className="text-bone font-semibold">
                    Nutzungsbedingungen
                  </strong>{" "}
                  und den{" "}
                  <strong className="text-bone font-semibold">
                    Datenschutz
                  </strong>
                  .
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className={cn(
                BTN_PRIMARY,
                "w-full min-h-[46px] text-sm font-extrabold inline-flex items-center justify-center gap-2 mt-1"
              )}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span>
                  {tab === "register" ? "Konto erstellen" : "Anmelden"}
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </Portal>
  );
}
