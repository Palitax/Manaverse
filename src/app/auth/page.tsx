"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import {
  ForgeCta,
  GoldCheckBadge,
  GlutkranzMuehle,
  SectionBackdrop,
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    if (currentUser) {
      router.replace("/profile");
    }
  }, [currentUser, router]);

  const handleDiscord = async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await loginWithDiscord();
    if (res?.error) {
      setErrorMsg(res.error);
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await loginWithGoogle();
    if (res?.error) {
      setErrorMsg(res.error);
      setLoading(false);
    }
  };

  const handleApple = async () => {
    setLoading(true);
    setErrorMsg(null);
    const res = await loginWithApple();
    if (res?.error) {
      setErrorMsg(res.error);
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
      setErrorMsg(res.error || "Link konnte nicht gesendet werden.");
    } else {
      setResetSent(true);
      setSuccessMsg(
        "Link zum Zurücksetzen wurde an deine E-Mail-Adresse gesendet."
      );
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

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-10">
      <section
        aria-labelledby="auth-heading"
        className="mf-card-hero mf-grain mf-section-radius p-4 sm:p-8 lg:p-12"
      >
        <SectionBackdrop variant="hero" priority />

        {/* Mobil: Anmeldefeld oben, Vorteile unten (flex-col-reverse / wrap-reverse). Desktop: 2 Spalten. */}
        <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Linke Spalte (Desktop) / Unten (Mobil): 6-Ebenen Mühlrad + Pikachu ex + 4 Vorteile */}
          <div className="w-full lg:col-span-6 flex flex-col items-center space-y-6">
            <div
              aria-hidden="true"
              className="hidden lg:flex relative w-full max-w-[380px] aspect-square items-center justify-center select-none"
            >
              <GlutkranzMuehle variant="auth" />
              <img
                src="/redesign/card-pikachu-ex.png"
                alt=""
                width={420}
                height={588}
                className="relative z-10 w-[44%] -rotate-[5deg] rounded-xl drop-shadow-[0_26px_42px_rgba(14,8,24,0.68)]"
              />
            </div>

            {/* 4-Facetten-Vorteile */}
            <div className="w-full max-w-[460px] rounded-[28px] bg-night/65 backdrop-blur-xs border border-white/10 p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {AUTH_FEATURES.map((feat) => (
                  <div key={feat.title} className="flex items-start gap-2.5">
                    <GoldCheckBadge size={17} className="mt-0.5" />
                    <div>
                      <p className="text-[14px] font-extrabold text-bone leading-snug">
                        {feat.title}
                      </p>
                      <p className="text-xs text-bone/78 leading-snug mt-0.5">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Rechte Spalte (Desktop) / Oben (Mobil): Dunkles Anmeldefeld */}
          <div className="w-full lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[468px] rounded-[32px] bg-night/95 border border-seam/70 p-6 sm:p-8 shadow-[0_24px_48px_rgba(10,5,20,0.48)] space-y-5">
              {/* Pill-Segment Umschalter */}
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
                  }}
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
                  onClick={() => {
                    setTab("register");
                    setErrorMsg(null);
                  }}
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
                  className="mf-h1 text-[30px] sm:text-[34px] text-bone leading-tight"
                >
                  {tab === "login" ? "Willkommen zurück" : "Konto erstellen"}
                </h1>
                <p className="text-sm text-bone/78 leading-relaxed">
                  {tab === "login"
                    ? "Melde dich an, um zu verkaufen, zu tauschen und Gesuche zu posten."
                    : "Erstelle dein Konto und richte anschließend dein Sammler-Profil ein."}
                </p>
              </div>

              {/* OAuth-Anbieter mit offiziellen Logos (Apple nur mobil!) */}
              <div className="space-y-2.5">
                <ForgeCta
                  onClick={handleDiscord}
                  disabled={loading}
                  className="w-full"
                >
                  <span className="inline-flex items-center gap-2">
                    <DiscordIcon className="w-5 h-5 text-[#9DA7FF]" />
                    <span>
                      {tab === "login"
                        ? "Mit Discord anmelden"
                        : "Mit Discord registrieren"}
                    </span>
                  </span>
                </ForgeCta>

                {/* Apple-Button ausschließlich auf Mobilgeräten (laut Übergabe) */}
                <button
                  type="button"
                  onClick={handleApple}
                  disabled={loading}
                  className="md:hidden w-full min-h-[48px] px-5 rounded-full bg-transparent hover:bg-anvil border border-seam-strong text-bone text-sm font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-45"
                >
                  <AppleIcon className="w-5 h-5 text-bone" />
                  <span>Mit Apple anmelden</span>
                </button>

                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={loading}
                  className="w-full min-h-[48px] px-5 rounded-full bg-transparent hover:bg-anvil border border-seam-strong text-bone text-sm font-bold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-45"
                >
                  <GoogleIcon className="w-5 h-5" />
                  <span>Mit Google anmelden</span>
                </button>
              </div>

              {/* Trenner */}
              <div className="relative flex items-center justify-center py-0.5">
                <div className="border-t border-seam w-full" />
                <span className="bg-night px-3 text-xs text-subtle whitespace-nowrap">
                  oder mit E-Mail
                </span>
                <div className="border-t border-seam w-full" />
              </div>

              {errorMsg && (
                <div className="p-3.5 rounded-2xl bg-anvil border border-error/60 text-error text-xs flex items-start gap-2 toast-enter">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3.5 rounded-2xl bg-anvil border border-trade/60 text-trade text-xs flex items-start gap-2 toast-enter">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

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
                      type="text"
                      required
                      autoComplete="username"
                      value={username}
                      onChange={(e) =>
                        setUsername(e.target.value.replace(/\s+/g, "_"))
                      }
                      placeholder="Mia_TCG"
                      className="w-full min-h-[46px] px-4 rounded-[16px] bg-anvil border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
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
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@beispiel.de"
                    className="w-full min-h-[46px] px-4 rounded-[16px] bg-anvil border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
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
                    type="password"
                    required
                    autoComplete={
                      tab === "register" ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      tab === "register"
                        ? "Mindestens 6 Zeichen"
                        : "Dein Passwort"
                    }
                    className="w-full min-h-[46px] px-4 rounded-[16px] bg-anvil border border-seam focus:border-bone text-sm text-bone placeholder:text-subtle outline-none transition-colors"
                  />
                  {tab === "login" && !resetSent && (
                    <div className="flex justify-end pt-0.5">
                      <button
                        type="button"
                        onClick={handleForgotPassword}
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
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>
                      {tab === "login" ? "Anmelden" : "Konto erstellen"}
                    </span>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
