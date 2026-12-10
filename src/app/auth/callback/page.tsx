"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase/client";
import { BTN_PRIMARY } from "@/lib/design-system";
import { cn } from "@/lib/utils";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      router.replace("/");
      return;
    }

    const finalizeRedirect = (session: any) => {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const nextParam = params.get("next");
        const safeNext =
          nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
            ? nextParam
            : null;

        if (session?.user?.app_metadata?.provider === "discord") {
          sessionStorage.setItem("manaforge_discord_welcome", "true");
          router.replace(safeNext || "/?discord_welcome=1");
          return;
        }

        if (safeNext) {
          router.replace(safeNext);
          return;
        }
      }
      router.replace("/");
    };

    const handleCallback = async () => {
      try {
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          const code = params.get("code");
          const tokenHash = params.get("token_hash");
          const otpType = params.get("type") as EmailOtpType | null;

          if (code) {
            const { data: exchanged, error: exchangeErr } =
              await client.auth.exchangeCodeForSession(code);
            if (!exchangeErr && exchanged?.session) {
              finalizeRedirect(exchanged.session);
              return;
            }
          } else if (tokenHash && otpType) {
            const { data: verified, error: verifyErr } = await client.auth.verifyOtp({
              token_hash: tokenHash,
              type: otpType,
            });
            if (!verifyErr && verified?.session) {
              finalizeRedirect(verified.session);
              return;
            }
          }
        }

        const { data, error } = await client.auth.getSession();
        if (error) {
          console.error("Auth callback getSession error:", error);
          setErrorMsg(error.message);
          return;
        }

        if (data?.session) {
          finalizeRedirect(data.session);
        } else {
          const { data: authListener } = client.auth.onAuthStateChange((_event, session) => {
            if (session) {
              authListener.subscription.unsubscribe();
              finalizeRedirect(session);
            }
          });
          setTimeout(() => router.replace("/"), 2500);
        }
      } catch (e) {
        console.error("Auth callback exception:", e);
        router.replace("/");
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="min-h-[70dvh] flex items-center justify-center p-4">
      <div className="p-8 border border-seam bg-anvil text-center space-y-4 max-w-sm w-full">
        {errorMsg ? (
          <>
            <div className="w-12 h-12 bg-night text-error border border-error/50 flex items-center justify-center mx-auto font-mono text-lg font-bold">
              !
            </div>
            <h2 className="mf-h2 text-lg text-bone">Anmeldefehler</h2>
            <p className="text-xs text-muted leading-relaxed">{errorMsg}</p>
            <button
              type="button"
              onClick={() => router.replace("/")}
              className={cn(BTN_PRIMARY, "px-5 py-2.5 text-xs uppercase tracking-[0.06em] min-h-[44px]")}
            >
              Zurück zur Startseite
            </button>
          </>
        ) : (
          <>
            <div className="w-10 h-10 border-2 border-seam border-t-bone animate-spin mx-auto" />
            <h2 className="mf-h2 text-lg text-bone">Anmeldung läuft …</h2>
            <p className="text-xs text-muted leading-relaxed">
              Dein Profil wird mit Manacards+ synchronisiert. Du wirst gleich weitergeleitet.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
