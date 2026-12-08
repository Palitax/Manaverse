"use client";

import React, { useSyncExternalStore } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastItem {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
}

let items: ToastItem[] = [];
let counter = 0;
const listeners = new Set<() => void>();
const EMPTY: ToastItem[] = [];

function emit() {
  listeners.forEach((l) => l());
}

function dismiss(id: number) {
  items = items.filter((t) => t.id !== id);
  emit();
}

function push(variant: ToastVariant, title: string, description?: string) {
  const id = ++counter;
  items = [...items.slice(-2), { id, title, description, variant }];
  emit();
  setTimeout(() => dismiss(id), variant === "error" ? 6000 : 4200);
  return id;
}

export const toast = {
  success: (title: string, description?: string) => push("success", title, description),
  error: (title: string, description?: string) => push("error", title, description),
  info: (title: string, description?: string) => push("info", title, description),
  dismiss,
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const VARIANT_STYLES: Record<ToastVariant, { icon: typeof Info; iconClass: string; bar: string }> = {
  success: { icon: CheckCircle2, iconClass: "text-trade", bar: "bg-trade" },
  error: { icon: AlertCircle, iconClass: "text-error", bar: "bg-error" },
  info: { icon: Info, iconClass: "text-gold", bar: "bg-gold" },
};

export function Toaster() {
  const list = useSyncExternalStore(subscribe, () => items, () => EMPTY);

  return (
    <div
      aria-live="polite"
      className="fixed z-[120] inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+72px)] md:inset-x-auto md:right-6 md:bottom-6 flex flex-col items-stretch md:items-end gap-2 pointer-events-none"
    >
      {list.map((t) => {
        const style = VARIANT_STYLES[t.variant];
        const Icon = style.icon;
        return (
          <div
            key={t.id}
            role="status"
            className="toast-enter pointer-events-auto relative overflow-hidden w-full md:w-[360px] rounded-2xl bg-anvil border border-seam-strong pl-4 pr-2 py-3 flex items-start gap-3 shadow-lg"
          >
            <span aria-hidden="true" className={cn("absolute left-0 top-0 bottom-0 w-[3px]", style.bar)} />
            <Icon className={cn("w-4 h-4 mt-0.5 shrink-0", style.iconClass)} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold text-bone leading-snug">{t.title}</p>
              {t.description && (
                <p className="text-xs text-muted leading-relaxed mt-0.5">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label="Hinweis schließen"
              className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center text-subtle hover:text-bone hover:bg-night transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
