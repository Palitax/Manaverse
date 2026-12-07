"use client";

import React, { useState, useRef } from "react";
import { useStore } from "@/lib/store";
import { BulkCardItem, CardLanguage, CardCondition } from "@/types";
import { PokemonSearchInput } from "@/components/forms/pokemon-search-input";
import { compressCardImage } from "@/lib/supabase/storage";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_DANGER,
  INPUT_BASE,
  formatEuro,
} from "@/lib/design-system";
import { SellPillarIcon } from "@/components/brand/manaforge-brand";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import {
  Upload,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Layers,
  Plus,
  Camera,
} from "lucide-react";
import Link from "next/link";
import confetti from "canvas-confetti";

export default function BulkSellPage() {
  const { addBulkSubmission, currentUser, openAuthModal } = useStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [newImageUrl, setNewImageUrl] = useState("");
  const [cardsData, setCardsData] = useState<BulkCardItem[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [askingPrice, setAskingPrice] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState("");
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added: BulkCardItem[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      let imageSrc = "";
      try {
        const compressed = await compressCardImage(file);
        imageSrc = compressed.dataUrl;
      } catch {
        imageSrc = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve((ev.target?.result as string) || "");
          reader.onerror = () => resolve("");
          reader.readAsDataURL(file);
        });
      }
      if (imageSrc) {
        added.push({
          id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: "",
          language: "DE",
          condition: "NM",
          image: imageSrc,
        });
      }
    }

    if (added.length === 0) {
      toast.error("Keine gültigen Bilddateien gefunden", "Unterstützt werden PNG, JPG und WEBP.");
      return;
    }

    setCardsData((prev) => [...prev, ...added]);
    toast.success(`${added.length} ${added.length === 1 ? "Foto" : "Fotos"} hinzugefügt`);
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setCardsData((prev) => [
      ...prev,
      {
        id: `card-${Date.now()}`,
        name: "",
        language: "DE",
        condition: "NM",
        image: trimmed,
      },
    ]);
    setNewImageUrl("");
  };

  const handleRemoveCard = (index: number) => {
    setCardsData((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      if (next.length === 0) {
        setCurrentStepIndex(0);
        setIsFinished(false);
      } else if (currentStepIndex >= next.length) {
        setCurrentStepIndex(next.length - 1);
      }
      return next;
    });
  };

  const currentCard = cardsData[currentStepIndex];

  const updateCurrentCard = (data: Partial<BulkCardItem>) => {
    setCardsData((prev) =>
      prev.map((c, idx) => (idx === currentStepIndex ? { ...c, ...data } : c))
    );
  };

  const handleNextCard = () => {
    if (currentStepIndex < cardsData.length - 1) setCurrentStepIndex(currentStepIndex + 1);
    else setIsFinished(true);
  };

  const handlePrevCard = () => {
    if (currentStepIndex > 0) setCurrentStepIndex(currentStepIndex - 1);
  };

  const handleSubmitToManacards = async () => {
    if (!currentUser) {
      openAuthModal("register");
      return;
    }

    setIsSubmitting(true);
    try {
      await addBulkSubmission({
        cards: cardsData,
        askingPrice: askingPrice ? Number(askingPrice) : undefined,
        notes,
      });
      try {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.55 } });
      } catch {
        // optional
      }
      setSubmitted(true);
    } catch (err) {
      console.error("Bulk-Einreichung fehlgeschlagen:", err);
      toast.error("Einreichung fehlgeschlagen", "Bitte versuche es erneut.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          handleFilesSelected(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />

      {/* Header */}
      <header className="pb-6 mb-8 border-b border-seam flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <div>
            <Link
              href="/sell"
              className="font-mono text-xs uppercase tracking-[0.08em] text-muted hover:text-bone inline-flex items-center gap-1.5 min-h-[44px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Zurück zur Vitrine</span>
            </Link>
          </div>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-sell">
            <SellPillarIcon className="w-4 h-4 shrink-0" />
            <span>01 // VERKAUFEN · MANACARDS ANKAUF</span>
          </p>
          <h1 className="mf-h1 text-[clamp(28px,4vw,42px)] text-bone">Sammlung einreichen</h1>
          <p className="text-sm text-muted max-w-xl leading-relaxed">
            Reiche einzelne Holos, Graded Slabs oder ganze Binder gesammelt ein. Wir bewerten nach
            aktuellen Cardmarket-Werten und zahlen innerhalb von 24 Stunden per PayPal oder IBAN aus.
          </p>
        </div>

        <div className="p-4 bg-anvil border border-seam self-start md:self-auto">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-sell block">
            AUSZAHLUNG
          </span>
          <span className="font-mono text-sm font-medium text-bone">24 STD. · PAYPAL / IBAN</span>
        </div>
      </header>

      {submitted ? (
        <div className="relative text-center py-14 px-6 bg-anvil border border-seam space-y-5">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-sell" />
          <div className="w-14 h-14 bg-night border border-seek/50 text-seek flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="mf-h2 text-2xl sm:text-3xl text-bone">Sammlung übermittelt</h2>
          <p className="text-sm text-muted max-w-lg mx-auto leading-relaxed">
            Deine {cardsData.length} Karten sind im Manacards-Ankauf eingegangen. Wir prüfen alle
            Angaben und melden uns über{" "}
            <strong className="text-bone">
              @{currentUser?.discordUsername || currentUser?.username || "Trainer"}
            </strong>{" "}
            mit einem verbindlichen Angebot.
          </p>
          <div className="pt-3 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href="/sell"
              className={cn(
                BTN_PRIMARY,
                "px-5 py-3 text-xs uppercase tracking-[0.06em] min-h-[44px] inline-flex items-center justify-center"
              )}
            >
              Zurück zur Vitrine
            </Link>
            <Link
              href="/buy"
              className={cn(
                BTN_SECONDARY,
                "px-5 py-3 text-xs min-h-[44px] inline-flex items-center justify-center"
              )}
            >
              Marktplatz ansehen
            </Link>
          </div>
        </div>
      ) : cardsData.length === 0 ? (
        <div className="relative p-6 sm:p-10 bg-anvil border border-seam text-center space-y-5">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-sell" />
          <div className="w-12 h-12 bg-night text-bone border border-seam flex items-center justify-center mx-auto">
            <Camera className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <span className="mf-label text-sell block">SCHRITT 01 / 03</span>
            <h2 className="mf-h2 text-xl sm:text-2xl text-bone">Fotos deiner Karten auswählen</h2>
            <p className="text-xs sm:text-sm text-muted max-w-md mx-auto leading-relaxed">
              Wähle ein oder mehrere Fotos gleichzeitig aus — oder füge eine direkte Bild-URL hinzu.
            </p>
          </div>

          <div className="pt-1 flex justify-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                BTN_PRIMARY,
                "px-6 py-3.5 text-xs sm:text-sm uppercase tracking-[0.06em] min-h-[48px] inline-flex items-center gap-2"
              )}
            >
              <Upload className="w-4 h-4" />
              <span>Kartenfotos auswählen</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center max-w-md mx-auto py-2">
            <div className="border-t border-seam w-full" />
            <span className="bg-anvil px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-subtle absolute">
              oder per Bild-URL
            </span>
          </div>

          <div className="flex flex-col sm:flex-row max-w-md mx-auto gap-2">
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddImageUrl();
                }
              }}
              placeholder="Bild-URL der Karte (https://…)"
              className={cn(INPUT_BASE, "flex-1 px-4 py-2.5 text-xs min-h-[44px]")}
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs min-h-[44px]")}
            >
              Hinzufügen
            </button>
          </div>
        </div>
      ) : !isFinished ? (
        <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 bg-anvil p-6 sm:p-8 border border-seam">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-sell" />
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="mf-label text-muted flex items-center gap-1.5 tabular-nums">
                <Layers className="w-4 h-4 text-subtle" />
                <span>
                  KARTE {currentStepIndex + 1} / {cardsData.length}
                </span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(BTN_SECONDARY, "px-3 py-1.5 text-xs inline-flex items-center gap-1 min-h-[40px]")}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Foto</span>
                </button>
                <button
                  type="button"
                  aria-label="Diese Karte entfernen"
                  onClick={() => handleRemoveCard(currentStepIndex)}
                  className={cn(BTN_DANGER, "min-w-[40px] min-h-[40px] flex items-center justify-center")}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="aspect-[3/4] overflow-hidden bg-night border border-seam flex items-center justify-center p-3">
              <img
                src={currentCard.image}
                alt={currentCard.name || `Karte ${currentStepIndex + 1}`}
                className="w-full h-full object-contain"
              />
            </div>

            {cardsData.length > 1 && (
              <div className="flex flex-wrap justify-center gap-1.5">
                {cardsData.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Zu Karte ${idx + 1}`}
                    onClick={() => setCurrentStepIndex(idx)}
                    className={cn(
                      "h-2 transition-all cursor-pointer",
                      idx === currentStepIndex ? "w-7 bg-bone" : "w-2 bg-seam hover:bg-seam-strong"
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div>
                <span className="mf-label text-sell block">SCHRITT 02 / 03</span>
                <h3 className="mf-h2 text-xl text-bone mt-0.5">
                  Details für Karte #{currentStepIndex + 1}
                </h3>
              </div>

              <div>
                <label className="mf-label text-muted block mb-1.5">Kartenname *</label>
                <PokemonSearchInput
                  value={currentCard.name}
                  onChange={(val) => updateCurrentCard({ name: val })}
                  onSelectCard={(card) =>
                    updateCurrentCard({
                      name: card.set?.name ? `${card.name} (${card.set.name})` : card.name,
                      language: (card.language as CardLanguage) || currentCard.language,
                      image: currentCard.image || card.images?.large || card.images?.small || "",
                    })
                  }
                  placeholder="z. B. Glurak Base Set, Pikachu 070/XY-P …"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mf-label text-muted block mb-1.5">Sprache *</label>
                  <select
                    value={currentCard.language}
                    onChange={(e) => updateCurrentCard({ language: e.target.value as CardLanguage })}
                    className={cn(INPUT_BASE, "px-3 py-2.5 text-xs min-h-[44px] cursor-pointer")}
                  >
                    <option value="DE">Deutsch (DE)</option>
                    <option value="EN">Englisch (EN)</option>
                    <option value="JP">Japanisch (JP)</option>
                    <option value="CN">Chinesisch (CN)</option>
                    <option value="KR">Koreanisch (KR)</option>
                    <option value="OTHER">Sonstige</option>
                  </select>
                </div>

                <div>
                  <label className="mf-label text-muted block mb-1.5">Zustand *</label>
                  <select
                    value={currentCard.condition}
                    onChange={(e) => updateCurrentCard({ condition: e.target.value as CardCondition })}
                    className={cn(INPUT_BASE, "px-3 py-2.5 text-xs min-h-[44px] cursor-pointer")}
                  >
                    <option value="Graded">Graded</option>
                    <option value="NM">Near Mint (NM)</option>
                    <option value="EX">Excellent (EX)</option>
                    <option value="GD">Good (GD)</option>
                    <option value="LP">Light Played (LP)</option>
                    <option value="PL">Played (PL)</option>
                    <option value="PO">Poor (PO)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mf-label text-muted block mb-1.5">
                  Geschätzter Einzelwert (€, optional)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  value={currentCard.estimatedValue || ""}
                  onChange={(e) =>
                    updateCurrentCard({
                      estimatedValue: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder="150"
                  className={cn(INPUT_BASE, "px-3 py-2.5 text-xs font-mono min-h-[44px] tabular-nums")}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-5 border-t border-seam">
              <button
                type="button"
                onClick={handlePrevCard}
                disabled={currentStepIndex === 0}
                className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs flex items-center gap-1.5 min-h-[44px]")}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Vorherige</span>
              </button>

              <button
                type="button"
                onClick={handleNextCard}
                className={cn(
                  BTN_PRIMARY,
                  "px-6 py-2.5 text-xs uppercase tracking-[0.06em] flex items-center gap-1.5 min-h-[44px]"
                )}
              >
                {currentStepIndex < cardsData.length - 1 ? (
                  <>
                    <span>Nächste Karte</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>Übersicht prüfen</span>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative p-6 sm:p-8 bg-anvil border border-seam space-y-6">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-sell" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-seam">
            <div>
              <span className="mf-label text-sell block">SCHRITT 03 / 03</span>
              <h2 className="mf-h2 text-xl sm:text-2xl text-bone mt-0.5">
                Sammlung bereit ({cardsData.length} {cardsData.length === 1 ? "Karte" : "Karten"})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsFinished(false)}
              className="font-mono text-xs uppercase tracking-[0.06em] text-muted hover:text-bone underline underline-offset-4 self-start sm:self-auto min-h-[36px] cursor-pointer"
            >
              Karten bearbeiten
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-px bg-seam border border-seam">
            {cardsData.map((c, idx) => (
              <div key={c.id || idx} className="p-2.5 bg-night text-left">
                <div className="aspect-[3/4] overflow-hidden bg-anvil border border-seam mb-2">
                  <img src={c.image} alt={c.name || "Karte"} className="w-full h-full object-contain" />
                </div>
                <p className="text-xs font-bold text-bone truncate">{c.name || "Ohne Name"}</p>
                <p className="font-mono text-[10px] text-subtle">
                  {c.condition} · {c.language}
                </p>
                {c.estimatedValue && (
                  <p className="font-mono text-[11px] font-medium text-sell mt-0.5 tabular-nums">
                    {formatEuro(c.estimatedValue)}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="mf-label text-muted block mb-1.5">
                Gesamtwunschsumme (€, optional)
              </label>
              <input
                type="number"
                inputMode="decimal"
                value={askingPrice || ""}
                onChange={(e) => setAskingPrice(e.target.value ? Number(e.target.value) : undefined)}
                placeholder="z. B. 1400 (oder leer für unser Angebot)"
                className={cn(INPUT_BASE, "px-4 py-3 text-sm font-mono tabular-nums min-h-[46px]")}
              />
            </div>

            <div>
              <label className="mf-label text-muted block mb-1.5">
                Hinweise an Manacards (optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="z. B. Alle Karten im Binder, schneller Verkauf gewünscht …"
                className={cn(INPUT_BASE, "px-4 py-3 text-sm min-h-[46px]")}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-seam text-center space-y-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitToManacards}
              className={cn(
                BTN_PRIMARY,
                "w-full py-3.5 px-6 text-sm uppercase tracking-[0.06em] min-h-[52px] inline-flex items-center justify-center gap-2"
              )}
            >
              <span>{isSubmitting ? "Wird übermittelt …" : "Sammlung an Manacards einreichen"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="font-mono text-[11px] text-subtle">
              Vertrauliche Übermittlung an das Manacards-Ankaufteam · Auszahlung in 24 Std.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
