"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import {
  ForgeCta,
  GoldCheckBadge,
  GlutkranzMuehle,
  DiscordIcon,
  GoogleIcon,
  AppleIcon,
} from "@/components/brand/manaforge-brand";
import { BTN_PRIMARY } from "@/lib/design-system";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const AUTH_FEATURES = [
  { title: "Verkaufen", desc: "Inserate und Vitrine verwalten" },
  { title: "Kaufen", desc: "Ohne Käufergebühren" },
  { title: "Tauschen", desc: "Mit der ETV-Waage" },
  { title: "Gesucht", desc: "Live in #gesucht posten" },
];

export default function AuthPage() {
  const router = useRouter();
  const {
    currentUser,
    loginWithDiscord,
    loginWithGoogle,
    loginWithApple,
    loginWithEmail,
    registerWithEmail,
    resetPassword,
  } = useStore();

  const [tab, setTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<
    "discord" | "google" | "apple" | null
  >(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (currentUser) {
      router.replace("/profile");
    }
  }, [currentUser, router]);

  // Verhindert hängende Ladezustände bei Browser-Zurück (bfcache) nach OAuth-Weiterleitung
  useEffect(() => {
    const handlePageShow = () => {
      setLoading(false);
      setOauthLoading(null);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const switchTab = (nextTab: "login" | "register") => {
    setTab(nextTab);
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(false);
    setOauthLoading(null);
  };

  const handleDiscord = async () => {
    setOauthLoading("discord");
    setErrorMsg(null);
    const res = await loginWithDiscord();
    if (res?.error) {
      setErrorMsg(res.error);
      setOauthLoading(null);
    }
  };

  const handleGoogle = async () => {
    setOauthLoading("google");
    setErrorMsg(null);
    const res = await loginWithGoogle();
    if (res?.error) {
      setErrorMsg(res.error);
      setOauthLoading(null);
    }
  };

  const handleApple = async () => {
    setOauthLoading("apple");
    setErrorMsg(null);
    const res = await loginWithApple();
    if (res?.error) {
      setErrorMsg(res.error);
      setOauthLoading(null);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorMsg("Bitte gib zuerst deine E-Mail-Adresse ein.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await resetPassword(email);
      if (!res.success) {
        setErrorMsg(res.error || "Link konnte nicht gesendet werden.");
      } else {
        setResetSent(true);
        setSuccessMsg(
          "Link zum Zurücksetzen wurde an deine E-Mail-Adresse gesendet."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (tab === "register") {
      if (!username.trim()) {
        setErrorMsg("Bitte gib deinen gewünschten Benutzernamen ein.");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Das Passwort muss mindestens 6 Zeichen lang sein.");
        return;
      }
      if (!acceptedTerms) {
        setErrorMsg(
          "Bitte bestätige die Nutzungsbedingungen und den Datenschutz."
        );
        return;
      }
    }

    setLoading(true);
    try {
      if (tab === "register") {
        const res = await registerWithEmail(email, password, username);
        if (!res.success) {
          setErrorMsg(res.error || "Registrierung fehlgeschlagen.");
        } else if (res.requiresEmailConfirmation) {
          setTab("login");
          setSuccessMsg(
            "Bestätigungs-E-Mail gesendet. Bestätige den Link in deinem Postfach oder nutze direkt Discord."
          );
        } else {
          router.push("/profile/setup");
        }
      } else {
        const res = await loginWithEmail(email, password);
        if (!res.success) {
          setErrorMsg(res.error || "Anmeldung fehlgeschlagen.");
        } else {
          router.push("/profile");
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

  const isBusy = loading || oauthLoading !== null;

  return (
    <div className="w-full min-h-[calc(100dvh-5rem)] bg-[#16171B] [--mf-forge-btn-bg:#16171B] flex items-center justify-center px-[clamp(1rem,4vw,4rem)] py-[clamp(1.25rem,3.5vh,3.25rem)] overflow-x-clip">
      <section
        aria-labelledby="auth-heading"
        className="w-full max-w-[1520px] mx-auto"
      >
        {/* Vollflächig responsives 2-Spalten-Stage-Layout auf dunklem Anthrazitgrau */}
        <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1.18fr)_minmax(380px,0.82fr)] gap-[clamp(1.75rem,4vw,4.5rem)] items-center">
          {/* Bühne links (Desktop) / oben (Mobil & Tablet): Riesiger drehender Glutkranz im Vordergrund */}
          <div className="w-full flex flex-col items-center justify-center gap-[clamp(1.25rem,2.5vh,2.25rem)]">
            <div className="relative w-[clamp(200px,54vw,320px)] sm:w-[clamp(260px,42vw,380px)] lg:w-[min(clamp(380px,43vw,680px),64dvh)] aspect-square flex items-center justify-center select-none">
              <GlutkranzMuehle variant="auth" />
            </div>

            {/* 4-Facetten-Vorteile auf Desktop unterhalb des großen Logos */}
            <div className="hidden lg:block w-full max-w-[min(560px,92%)] rounded-[28px] bg-[#1F2127] border border-[#2F323B] p-5 xl:p-6">
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {AUTH_FEATURES.map((feat) => (
                  <div key={feat.title} className="flex items-start gap-2.5">
                    <GoldCheckBadge size={17} className="mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-extrabold text-bone leading-snug">
                        {feat.title}
                      </p>
                      <p className="text-xs text-muted leading-snug mt-0.5">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Rechte Spalte (Desktop) / Mitte (Mobil): Responsiv skalierendes Anmelde- & Registrierungs-Panel */}
          <div className="w-full flex flex-col items-center lg:items-end gap-5">
            <div className="w-full max-w-[clamp(340px,94vw,520px)] lg:max-w-[clamp(420px,35vw,540px)] rounded-[clamp(24px,2.4vw,34px)] bg-[#1F2127] border border-[#2F323B] p-[clamp(1.25rem,2.5vw,2.5rem)] shadow-[0_24px_60px_rgba(0,0,0,0.48)] space-y-[clamp(1rem,1.8vh,1.4rem)]">
              {/* Pill-Segment Umschalter */}
              <div
                role="tablist"
                aria-label="Anmelden oder Registrieren"
                className="rounded-full bg-[#16171B] border border-[#2F323B] p-1 grid grid-cols-2 gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "login"}
                  onClick={() => switchTab("login")}
                  className={cn(
                    "min-h-[44px] rounded-full text-sm font-extrabold transition-colors cursor-pointer",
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
                  onClick={() => switchTab("register")}
                  className={cn(
                    "min-h-[44px] rounded-full text-sm font-extrabold transition-colors cursor-pointer",
                    tab === "register"
                      ? "bg-bone text-night"
                      : "text-bone/80 hover:text-bone"
                  )}
                >
                  Registrieren
                </button>
              </div>

              {/* Überschrift */}
              <div className="space-y-1.5">
                <h1
                  id="auth-heading"
                  className="mf-h1 text-[clamp(1.65rem,2.3vw,2.2rem)] text-bone leading-tight"
                >
                  {tab === "login" ? "Willkommen zurück" : "Konto erstellen"}
                </h1>
                <p className="text-[clamp(0.84rem,1vw,0.94rem)] text-muted leading-relaxed">
                  {tab === "login"
                    ? "Melde dich an, um zu verkaufen, zu tauschen und Gesuche zu posten."
                    : "Erstelle dein Konto und richte anschließend dein Sammler-Profil ein."}
                </p>
              </div>

              {/* OAuth-Anbieter (Apple nur mobil!) */}
              <div className="space-y-2.5">
                <ForgeCta
                  compact
                  onClick={handleDiscord}
                  disabled={isBusy}
                  showLogo={false}
                  className="w-full min-h-[52px] text-[15px] sm:text-base"
                >
                  <span className="inline-flex items-center gap-2">
                    {oauthLoading === "discord" ? (
                      <Loader2 className="w-5 h-5 animate-spin text-[#9DA7FF]" />
                    ) : (
                      <DiscordIcon className="w-5 h-5 text-[#9DA7FF]" />
                    )}
                    <span>
                      {tab === "login"
                        ? "Mit Discord anmelden"
                        : "Mit Discord registrieren"}
                    </span>
                  </span>
                </ForgeCta>

                {/* Apple-Button ausschließlich auf Mobilgeräten */}
                <button
                  type="button"
                  onClick={handleApple}
                  disabled={isBusy}
                  className="md:hidden w-full min-h-[48px] px-5 rounded-full bg-[#16171B]/80 hover:bg-[#272A32] border border-[#3B3F4A] text-bone text-sm font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-45"
                >
                  {oauthLoading === "apple" ? (
                    <Loader2 className="w-5 h-5 animate-spin text-bone" />
                  ) : (
                    <AppleIcon className="w-5 h-5 text-bone" />
                  )}
                  <span>Mit Apple anmelden</span>
                </button>

                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={isBusy}
                  className="w-full min-h-[48px] px-5 rounded-full bg-[#16171B]/80 hover:bg-[#272A32] border border-[#3B3F4A] text-bone text-sm font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-45"
                >
                  {oauthLoading === "google" ? (
                    <Loader2 className="w-5 h-5 animate-spin text-bone" />
                  ) : (
                    <GoogleIcon className="w-5 h-5" />
                  )}
                  <span>Mit Google anmelden</span>
                </button>
              </div>

              {/* Trenner */}
              <div className="relative flex items-center justify-center py-0.5">
                <div className="border-t border-[#2F323B] w-full" />
                <span className="bg-[#1F2127] px-3 text-xs text-subtle whitespace-nowrap">
                  oder mit E-Mail
                </span>
                <div className="border-t border-[#2F323B] w-full" />
              </div>

              <div aria-live="polite" className="space-y-2 empty:hidden">
                {errorMsg && (
                  <div className="p-3.5 rounded-2xl bg-[#16171B] border border-error/60 text-error text-xs flex items-start gap-2 toast-enter">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="p-3.5 rounded-2xl bg-[#16171B] border border-trade/60 text-trade text-xs flex items-start gap-2 toast-enter">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}
              </div>

              {/* E-Mail Formular */}
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {tab === "register" && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="page-auth-username"
                      className="block text-xs font-bold text-bone/90"
                    >
                      Benutzername
                    </label>
                    <input
                      id="page-auth-username"
                      name="username"
                      type="text"
                      required
                      autoComplete="username"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      enterKeyHint="next"
                      value={username}
                      onChange={(e) =>
                        setUsername(e.target.value.replace(/\s+/g, "_"))
                      }
                      placeholder="Mia_TCG"
                      className="w-full min-h-[48px] px-4 rounded-[16px] bg-[#16171B] border border-[#2F323B] focus:border-bone text-base sm:text-sm text-bone placeholder:text-subtle outline-none transition-colors"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label
                    htmlFor="page-auth-email"
                    className="block text-xs font-bold text-bone/90"
                  >
                    E-Mail
                  </label>
                  <input
                    id="page-auth-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@beispiel.de"
                    className="w-full min-h-[48px] px-4 rounded-[16px] bg-[#16171B] border border-[#2F323B] focus:border-bone text-base sm:text-sm text-bone placeholder:text-subtle outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="page-auth-password"
                    className="block text-xs font-bold text-bone/90"
                  >
                    Passwort
                  </label>
                  <input
                    id="page-auth-password"
                    name="password"
                    type="password"
                    required
                    minLength={tab === "register" ? 6 : undefined}
                    autoComplete={
                      tab === "register" ? "new-password" : "current-password"
                    }
                    enterKeyHint="done"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      tab === "register"
                        ? "Mindestens 6 Zeichen"
                        : "Dein Passwort"
                    }
                    className="w-full min-h-[48px] px-4 rounded-[16px] bg-[#16171B] border border-[#2F323B] focus:border-bone text-base sm:text-sm text-bone placeholder:text-subtle outline-none transition-colors"
                  />
                  {tab === "login" && !resetSent && (
                    <div className="flex justify-end pt-0.5">
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={loading}
                        className="text-xs font-semibold text-bone/80 hover:text-bone underline underline-offset-4 cursor-pointer min-h-[36px]"
                      >
                        Passwort vergessen?
                      </button>
                    </div>
                  )}
                </div>

                {/* Nutzungsbedingungen & Datenschutz Checkbox im Registrieren-Tab */}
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
                      und habe die{" "}
                      <strong className="text-bone font-semibold">
                        Datenschutzhinweise
                      </strong>{" "}
                      gelesen.
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={cn(
                    BTN_PRIMARY,
                    "w-full min-h-[50px] text-[15px] font-extrabold inline-flex items-center justify-center gap-2 mt-1"
                  )}
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {tab === "login" ? "Wird angemeldet …" : "Wird erstellt …"}
                      </span>
                    </>
                  ) : (
                    <span>
                      {tab === "login" ? "Anmelden" : "Konto erstellen"}
                    </span>
                  )}
                </button>
              </form>
            </div>

            {/* 4-Facetten-Vorteile auf Mobil & Tablet kompakt unterhalb des Formulars */}
            <div className="lg:hidden w-full max-w-[clamp(340px,94vw,520px)] rounded-[24px] bg-[#1F2127] border border-[#2F323B] p-4 sm:p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {AUTH_FEATURES.map((feat) => (
                  <div key={feat.title} className="flex items-start gap-2.5">
                    <GoldCheckBadge size={16} className="mt-0.5" />
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-extrabold text-bone leading-snug">
                        {feat.title}
                      </p>
                      <p className="text-xs text-muted leading-snug mt-0.5">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
