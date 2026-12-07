"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ListingType,
  CardLanguage,
  CardCondition,
  PokemonApiCard,
} from "@/types";
import { useStore } from "@/lib/store";
import { compressCardImage, uploadCardPhoto } from "@/lib/supabase/storage";
import {
  MODE_THEME,
  studioTheme,
  listingTheme,
  BTN_PRIMARY,
  BTN_SECONDARY,
  BTN_DANGER,
  INPUT_BASE,
  formatEuro,
  formatBudget,
} from "@/lib/design-system";
import { FlagSwatch, getLanguageCode } from "@/components/ui/language-tag";
import { toast } from "@/components/ui/toast";
import { PokemonSearchInput } from "./pokemon-search-input";
import { formatSlabTitle } from "@/lib/pokemon-names";
import { DiscordIcon } from "@/components/brand/manaforge-brand";
import {
  Tag,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  X,
  Plus,
  Trash2,
  MessageSquare,
  Upload,
  AlertTriangle,
  Zap,
  RefreshCw,
  Search,
  Scale,
  Key,
  Camera,
  Coins,
  Send,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SlabTopSigil } from "../cards/slab-top-sigil";
import {
  validateSetWithLanguage,
  detectSetLanguage,
  findSetByCode,
} from "@/lib/tcg-index-data";

const CONDITIONS: {
  value: CardCondition;
  label: string;
  gradeLabel: string;
  stars: string;
}[] = [
  { value: "Graded", label: "Graded", gradeLabel: "SLAB GRADED", stars: "★★★★★" },
  { value: "NM", label: "Near Mint", gradeLabel: "GEM-MT 10", stars: "★★★★★" },
  { value: "EX", label: "Excellent", gradeLabel: "MINT 9", stars: "★★★★☆" },
  { value: "GD", label: "Good", gradeLabel: "NEAR-MT 7", stars: "★★★☆☆" },
  { value: "LP", label: "Light Played", gradeLabel: "EX-MT 5", stars: "★★☆☆☆" },
  { value: "PL", label: "Played", gradeLabel: "VG 3", stars: "★☆☆☆☆" },
  { value: "PO", label: "Poor", gradeLabel: "POOR 1", stars: "☆☆☆☆☆" },
  { value: "Egal", label: "Beliebig", gradeLabel: "AUTHENTIC", stars: "—" },
];

const LANGUAGES: { value: CardLanguage; label: string }[] = [
  { value: "DE", label: "Deutsch" },
  { value: "EN", label: "Englisch" },
  { value: "JP", label: "Japanisch" },
  { value: "KR", label: "Koreanisch" },
  { value: "CN", label: "Chinesisch" },
  { value: "Egal", label: "Beliebig" },
  { value: "OTHER", label: "Sonstige" },
];

const QUICK_PRICES = ["15", "35", "65", "120", "250"];

interface CardForgeStudioProps {
  initialType?: ListingType;
  initialName?: string;
  initialSet?: string;
  initialNumber?: string;
  initialLanguage?: CardLanguage;
  initialPhoto?: string;
  mode?: "page" | "inline";
  allowTypeSwitch?: boolean;
  onSuccess?: (createdId?: string) => void;
  onCancel?: () => void;
  className?: string;
}

export function CardForgeStudio({
  initialType = "sell",
  initialName = "",
  initialSet = "",
  initialNumber = "",
  initialLanguage,
  initialPhoto,
  mode = "page",
  allowTypeSwitch = false,
  onSuccess,
  onCancel,
  className,
}: CardForgeStudioProps) {
  const { addListing, currentUser, openAuthModal } = useStore();

  const [step, setStep] = useState<number>(initialName || initialPhoto ? 2 : 1);
  const [type, setType] = useState<ListingType>(initialType);
  const [name, setName] = useState(initialName);
  const [setNameText, setSetNameText] = useState(initialSet);
  const [cardNumber, setCardNumber] = useState(initialNumber);
  const [language, setLanguage] = useState<CardLanguage>(initialLanguage || "DE");
  const [condition, setCondition] = useState<CardCondition>("NM");
  const [photos, setPhotos] = useState<string[]>(initialPhoto ? [initialPhoto] : [""]);
  const [videoUrl, setVideoUrl] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | string>("");
  const [priceRange, setPriceRange] = useState("");
  const [estimatedTradeValue, setEstimatedTradeValue] = useState<number | string>("");
  const [lookingForWants, setLookingForWants] = useState("");
  const [allowOffers, setAllowOffers] = useState(true);
  const [postToDiscord, setPostToDiscord] = useState(true);
  const [showDiscordName, setShowDiscordName] = useState(true);

  const [isScanning, setIsScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [detectedSummary, setDetectedSummary] = useState<string | null>(null);
  const [showApiKeySetting, setShowApiKeySetting] = useState(false);
  const [userApiKey, setUserApiKey] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("manaverse_gemini_api_key");
      if (stored) setUserApiKey(stored);
    }
  }, []);

  const saveApiKey = (val: string) => {
    setUserApiKey(val);
    if (typeof window !== "undefined") {
      localStorage.setItem("manaverse_gemini_api_key", val.trim());
    }
  };

  useEffect(() => {
    if (initialType) setType(initialType);
  }, [initialType]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onCancel) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const handlePhotoUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Bitte lade eine Bilddatei hoch", "Unterstützt werden PNG, JPG und WEBP.");
      return;
    }

    let previewDataUrl = "";
    let uploadBlob: Blob | File = file;

    try {
      const compressed = await compressCardImage(file);
      previewDataUrl = compressed.dataUrl;
      uploadBlob = compressed.blob;
    } catch {
      previewDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve((ev.target?.result as string) || "");
        reader.onerror = () => resolve("");
        reader.readAsDataURL(file);
      });
    }

    if (!previewDataUrl) return;

    setPhotos([previewDataUrl]);
    setSubmitError(null);
    setIsScanning(true);
    setScanMessage("KI-Kartenanalyse läuft — lese Pokémon, Set-Kürzel und Nummer …");
    setDetectedSummary(null);

    if (currentUser?.id) {
      uploadCardPhoto(uploadBlob, currentUser.id)
        .then((publicUrl) => {
          if (publicUrl) {
            setPhotos((prev) =>
              prev[0] === previewDataUrl ? [publicUrl, ...prev.slice(1)] : prev
            );
          }
        })
        .catch(() => {});
    }

    try {
      const storedKey =
        typeof window !== "undefined" ? localStorage.getItem("manaverse_gemini_api_key") || "" : "";
      const res = await fetch("/api/ai/scan-card", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: previewDataUrl,
          apiKey: storedKey,
          filename: file.name,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          const d = json.data;
          if (d.name) setName(d.name);
          if (d.setCode) setSetNameText(d.setCode);
          if (d.cardNumber) setCardNumber(d.cardNumber);
          if (d.language) setLanguage(d.language);
          if (d.condition) setCondition(d.condition);

          if (json.isAiDetected) {
            setDetectedSummary(
              `${d.name} (${d.setCode || "Set"} · #${d.cardNumber || "—"} · ${d.language || "DE"})`
            );
            setScanMessage("Karte per KI erkannt.");
          } else {
            setScanMessage("Foto geladen — prüfe die Details in Schritt 2.");
          }
        }
      } else {
        setScanMessage("Foto geladen — passe den Kartennamen in Schritt 2 an.");
      }
    } catch (err) {
      console.warn("AI card scan error:", err);
      setScanMessage("Foto geladen — wähle den Kartennamen im TCG-Index.");
    } finally {
      setIsScanning(false);
    }
  };

  const activeCondition = CONDITIONS.find((c) => c.value === condition) || CONDITIONS[0];

  const handleSetChange = (val: string) => {
    setSetNameText(val);
    if (!val.trim()) return;
    const matched = findSetByCode(val);
    if (matched) {
      setLanguage(matched.language);
    } else {
      const detected = detectSetLanguage(val);
      if (detected) setLanguage(detected);
    }
  };

  const handleCardNumberChange = (val: string) => {
    setCardNumber(val);
    if (val.includes("/")) {
      const suffix = val.split("/")[1]?.trim() || "";
      if (/[A-Za-z]/.test(suffix)) {
        const promoSet = findSetByCode(suffix);
        if (promoSet) {
          if (!setNameText.trim()) setSetNameText(promoSet.code);
          setLanguage(promoSet.language);
        }
      }
    }
  };

  const setValidation = React.useMemo(() => {
    if (!setNameText.trim()) return { isValid: true, detectedLang: null };
    return validateSetWithLanguage(setNameText, language);
  }, [setNameText, language]);

  const handleSelectApiCard = (card: PokemonApiCard) => {
    const chosenName = card.language === "DE" && card.nameDe ? card.nameDe : card.name;
    setName(chosenName);
    if (card.set?.id) setSetNameText(card.set.id);
    else if (card.set?.name) setSetNameText(card.set.name);
    if (card.number !== undefined) setCardNumber(card.number);
    if (card.language) {
      setLanguage(card.language);
    } else {
      const detected = detectSetLanguage(card.set?.id || card.set?.name || "");
      if (detected) setLanguage(detected);
    }
    if (!photos[0] || photos[0].startsWith("http") || photos[0].startsWith("/")) {
      if (card.images?.large) setPhotos([card.images.large]);
      else if (card.images?.small) setPhotos([card.images.small]);
    }
  };

  const handleAddPhotoSlot = () => {
    if (photos.length < 5) setPhotos([...photos, ""]);
  };

  const handleUpdatePhoto = (index: number, val: string) => {
    const updated = [...photos];
    updated[index] = val;
    setPhotos(updated);
  };

  const handleRemovePhoto = (index: number) => {
    if (photos.length === 1) setPhotos([""]);
    else setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e?: React.FormEvent, isDraft: boolean = false) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      setStep(2);
      return;
    }
    if (!currentUser) {
      openAuthModal("register");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    const validPhotos = photos.filter((p) => p.trim() !== "");

    try {
      await addListing({
        type,
        name: name.trim(),
        set: setNameText.trim() || undefined,
        cardNumber: cardNumber.trim() || undefined,
        language,
        condition,
        photos: validPhotos,
        videoUrl: videoUrl.trim() || undefined,
        description: description.trim(),
        price: type === "sell" && price !== "" ? Number(price) : undefined,
        priceRange: type === "looking_for" ? priceRange.trim() || "VB" : undefined,
        estimatedTradeValue:
          type === "trade" && estimatedTradeValue !== "" ? Number(estimatedTradeValue) : undefined,
        lookingForWants: type === "trade" ? lookingForWants.trim() : undefined,
        allowOffers,
        postToDiscord: isDraft ? false : postToDiscord,
        showDiscordName,
        status: isDraft ? "draft" : "active",
      });

      setIsDraftSaved(isDraft);
      setIsSuccess(true);
      if (onSuccess) setTimeout(() => onSuccess(), 1400);
    } catch (err) {
      console.error("Fehler beim Erstellen der Karte:", err);
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Das Inserat konnte nicht veröffentlicht werden. Bitte versuche es erneut."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSell = type === "sell";
  const isTrade = type === "trade";
  const isLookingFor = type === "looking_for";

  const theme = studioTheme(type);
  const previewTheme = listingTheme(type);
  const ThemeIcon = theme.icon;
  const facetKey: "buy" | "trade" | "seek" = isTrade ? "trade" : isLookingFor ? "seek" : "buy";

  if (isSuccess) {
    return (
      <div className="w-full p-8 sm:p-12 bg-anvil border border-seam text-center space-y-5 relative panel-rise">
        <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[2px]", theme.fill)} />
        <div className="w-14 h-14 bg-night border border-seek/50 text-seek flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <h3 className="mf-h2 text-2xl sm:text-3xl text-bone">
          {isDraftSaved ? "Als Entwurf gespeichert" : "Inserat veröffentlicht"}
        </h3>
        <p className="text-sm text-muted max-w-md mx-auto">
          {isDraftSaved ? (
            <>
              Dein Entwurf für <strong className="text-bone">{name}</strong> liegt in deinem Profil
              und ist noch nicht öffentlich sichtbar.
            </>
          ) : (
            <>
              <strong className="text-bone">{name}</strong> ist jetzt live im Marktplatz
              {postToDiscord && " und wurde in Discord gepostet"}.
            </>
          )}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setIsSuccess(false);
              setIsDraftSaved(false);
              setName("");
              setPhotos([""]);
              setPrice("");
              setEstimatedTradeValue("");
              setPriceRange("");
              setStep(1);
            }}
            className={cn(
              BTN_PRIMARY,
              "px-6 py-3 text-xs uppercase tracking-[0.06em] min-h-[44px] inline-flex items-center gap-1.5"
            )}
          >
            <Plus className="w-4 h-4" />
            <span>Weiteres Inserat erstellen</span>
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className={cn(BTN_SECONDARY, "px-5 py-3 text-xs min-h-[44px]")}
            >
              Schließen
            </button>
          )}
        </div>
      </div>
    );
  }

  const renderSlab = (interactiveUpload = false) => (
    <div className="acrylic-slab-container w-full max-w-[330px] mx-auto">
      <div className="acrylic-display-slab select-none relative">
        <div className="slab-edge-bevel" />
        <div className="slab-glare-effect" />

        {/* Rectangular 0px Grader Label Plate with 3px Top Facet Band */}
        <div className="slab-header-plate overflow-hidden">
          <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[3px]", previewTheme.fill)} />
          <div className="plate-top-row pt-0.5">
            <span className="collection-tag">
              {`${previewTheme.num} // ${previewTheme.badge.toUpperCase()}`}
            </span>
            <span className="foil-badge shrink-0">
              {activeCondition.label.toUpperCase()} · {getLanguageCode(language)}
            </span>
          </div>
          <div className="plate-main-row">
            <h4 className="card-name truncate">
              {formatSlabTitle(name || "DEINE POKÉMON KARTE", language, cardNumber).fullLabel}
            </h4>
            <p className="set-info truncate">
              {setNameText || "Edition / Set"} · {activeCondition.gradeLabel}
            </p>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handlePhotoUpload(f);
          }}
          className="hidden"
        />

        <div
          onClick={() => {
            if (interactiveUpload) fileInputRef.current?.click();
          }}
          onDragOver={(e) => {
            if (interactiveUpload) {
              e.preventDefault();
              setIsDragging(true);
            }
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            if (interactiveUpload) {
              e.preventDefault();
              setIsDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handlePhotoUpload(f);
            }
          }}
          className={cn(
            "slab-card-window relative overflow-hidden transition-colors",
            interactiveUpload && "cursor-pointer",
            isDragging && "border-bone"
          )}
        >
          {isScanning && (
            <>
              <div className="ai-scan-laser-beam" />
              <div className="ai-scan-grid-overlay" />
              <div className="absolute inset-0 bg-night/75 z-20 flex flex-col items-center justify-center p-4 text-center space-y-2">
                <Zap className="w-5 h-5 text-bone animate-pulse" />
                <p className="font-mono text-xs uppercase tracking-[0.08em] text-bone">KI-Scan läuft …</p>
                <p className="text-[11px] text-muted leading-tight">
                  Pokémon, Set-Kürzel &amp; Nummer werden ausgelesen
                </p>
              </div>
            </>
          )}

          {photos[0] ? (
            <img
              src={photos[0]}
              alt={name || "Kartenvorschau"}
              className="card-img aspect-[2.5/3.5] object-contain"
            />
          ) : (
            <div className="aspect-[2.5/3.5] flex flex-col items-center justify-center text-muted gap-3 bg-night p-4 text-center border border-dashed border-seam-strong">
              <div className="w-11 h-11 bg-anvil border border-seam flex items-center justify-center text-bone">
                <Camera className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-bone block">Foto hier ablegen</span>
                <span className="font-mono text-[10px] text-subtle block mt-0.5 uppercase">
                  oder klicken zum Wählen
                </span>
              </div>
            </div>
          )}
          <div className="holo-foil-layer pointer-events-none" />
        </div>

        {/* Sharp 0px Value Strip */}
        <div className="mt-3 space-y-2 relative z-10">
          <div className="p-2.5 bg-night border border-seam flex items-center justify-between text-xs">
            <div className="min-w-0">
              <span className="font-mono text-[10px] text-subtle uppercase block leading-none truncate">
                {isSell ? "Kaufpreis" : isTrade ? "Tauschwert (ETV)" : "Max. Budget"}
              </span>
              <span className={cn("font-mono text-base font-medium truncate block tabular-nums mt-0.5", previewTheme.text)}>
                {isSell
                  ? price
                    ? formatEuro(Number(price))
                    : "Preis offen"
                  : isTrade
                  ? estimatedTradeValue
                    ? formatEuro(Number(estimatedTradeValue))
                    : "ETV offen"
                  : formatBudget(priceRange, undefined)}
              </span>
            </div>
            <span className="px-3 py-2 bg-ember text-night font-bold text-[11px] uppercase tracking-[0.06em]">
              {isSell ? "Kaufen" : isTrade ? "Tauschen" : "Habe ich"}
            </span>
          </div>

          {isSell && (
            <div className={cn("grid gap-1.5", allowOffers ? "grid-cols-2" : "grid-cols-1")}>
              {allowOffers && (
                <div className="py-2 px-2 border border-seam bg-night text-muted text-[10px] font-semibold text-center flex items-center justify-center gap-1">
                  <Tag className="w-3 h-3" />
                  <span>Preisvorschlag</span>
                </div>
              )}
              <div className="py-2 px-2 border border-seam bg-night text-muted text-[10px] font-semibold text-center flex items-center justify-center gap-1">
                <MessageSquare className="w-3 h-3" />
                <span>Kontakt</span>
              </div>
            </div>
          )}

          <div className="pt-0.5">
            <SlabTopSigil facet={facetKey} isExpanded={false} />
          </div>
        </div>

        <div className="slab-bottom-rim">
          <div className="rim-reflection" />
        </div>
      </div>
    </div>
  );

  const typeOptions: Array<{ id: ListingType; theme: typeof MODE_THEME.sell; title: string }> = [
    { id: "sell", theme: MODE_THEME.sell, title: "Verkaufen" },
    { id: "trade", theme: MODE_THEME.trade, title: "Tauschen" },
    { id: "looking_for", theme: MODE_THEME.want, title: "Gesucht" },
  ];

  return (
    <div
      className={cn(
        "relative w-full border border-seam bg-anvil",
        mode === "inline" ? "p-5 sm:p-7 my-4" : "p-5 sm:p-8 lg:p-10",
        className
      )}
    >
      <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-[2px]", theme.fill)} />

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-seam mb-6">
        <div className="flex items-center gap-3.5">
          <div className={cn("w-11 h-11 bg-night border flex items-center justify-center shrink-0", theme.border, theme.text)}>
            <ThemeIcon className="w-5 h-5" />
          </div>
          <div>
            <span className={cn("mf-label block", theme.text)}>
              {`${theme.num} // ${theme.label}`}
            </span>
            {mode === "page" ? (
              <h1 className="mf-h1 text-xl sm:text-2xl text-bone">
                {isSell
                  ? "Karte zum Verkauf einstellen"
                  : isTrade
                  ? "Karte zum Tausch anbieten"
                  : "Gesuch aufgeben"}
              </h1>
            ) : (
              <h2 className="mf-h2 text-xl sm:text-2xl text-bone">
                {isSell
                  ? "Karte zum Verkauf einstellen"
                  : isTrade
                  ? "Karte zum Tausch anbieten"
                  : "Gesuch aufgeben"}
              </h2>
            )}
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className={cn(BTN_SECONDARY, "px-4 py-2.5 text-xs flex items-center gap-1.5 min-h-[44px] self-start sm:self-auto")}
          >
            <X className="w-4 h-4" />
            <span>Schließen</span>
          </button>
        )}
      </div>

      {/* Optional Listing Type Switcher (used on /create) */}
      {allowTypeSwitch && (
        <div className="grid grid-cols-3 border border-seam divide-x divide-seam bg-night mb-6">
          {typeOptions.map((opt) => {
            const active = type === opt.id;
            const OptIcon = opt.theme.icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setType(opt.id)}
                className={cn(
                  "relative py-2.5 sm:py-3 px-1.5 sm:px-3 font-mono text-[11px] sm:text-xs uppercase tracking-[0.04em] sm:tracking-[0.06em] flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 min-h-[48px] transition-colors cursor-pointer",
                  active ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
                )}
              >
                <OptIcon className={cn("w-4 h-4 shrink-0", active ? opt.theme.text : "text-subtle")} />
                <span>{opt.title}</span>
                {active && (
                  <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-[2px]", opt.theme.fill)} />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* 4-Step Progress Bar */}
      <div className="mb-6 p-4 bg-night border border-seam space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-mono text-xs font-bold text-bone uppercase tracking-[0.06em]">
              SCHRITT 0{step} / 04
            </span>
            <span className="font-mono text-[11px] sm:text-xs text-subtle truncate">
              {step === 1 && "// FOTO & KI-SCAN"}
              {step === 2 && "// KARTENDETAILS"}
              {step === 3 && (isSell ? "// VERKAUFSPREIS" : isTrade ? "// TAUSCHWERT" : "// BUDGET")}
              {step === 4 && "// VORSCHAU"}
            </span>
          </div>
          <span className="font-mono text-xs text-muted tabular-nums">
            {Math.round((step / 4) * 100)} %
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={4}
          aria-label="Fortschritt der Inserat-Erstellung"
          className="w-full h-1 bg-seam overflow-hidden"
        >
          <div
            className={cn("h-full transition-all duration-300", theme.fill)}
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-4 gap-px bg-seam border border-seam text-[10px] sm:text-[11px]">
          {[
            { num: 1, label: "Foto" },
            { num: 2, label: "Details" },
            { num: 3, label: isSell ? "Preis" : isTrade ? "Tausch" : "Budget" },
            { num: 4, label: "Fertig" },
          ].map((s) => (
            <button
              key={s.num}
              type="button"
              aria-current={step === s.num ? "step" : undefined}
              disabled={s.num > step && !name.trim() && !photos[0]}
              onClick={() => setStep(s.num)}
              className={cn(
                "py-2 px-1 sm:px-2 font-mono uppercase tracking-[0.04em] sm:tracking-[0.06em] text-center transition-colors min-h-[44px] flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 cursor-pointer disabled:cursor-not-allowed",
                step === s.num
                  ? "bg-anvil-hover text-bone font-bold"
                  : step > s.num
                  ? "bg-night text-muted hover:text-bone"
                  : "bg-night text-subtle"
              )}
            >
              {step > s.num ? (
                <CheckCircle2 className={cn("w-3.5 h-3.5 shrink-0", theme.text)} />
              ) : (
                <span className="tabular-nums opacity-60">0{s.num}</span>
              )}
              <span className="truncate">{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* STEP 1: PHOTO & AI SCAN */}
      {step === 1 && (
        <div className="max-w-xl mx-auto space-y-6 py-2 text-center">
          <div className="space-y-1.5">
            <h3 className="mf-h2 text-xl sm:text-2xl text-bone">
              {isSell
                ? "Foto deiner Karte hochladen"
                : isTrade
                ? "Foto deiner Tauschkarte hochladen"
                : "Referenzfoto der gesuchten Karte"}
            </h3>
            <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
              Die KI erkennt Name, Set-Kürzel, Sprache und Kartennummer automatisch — auch auf
              Japanisch und Chinesisch.
            </p>
          </div>

          <div className="pt-1">{renderSlab(true)}</div>

          {scanMessage && (
            <div
              className={cn(
                "p-3 text-xs max-w-md mx-auto border flex items-center justify-center gap-2 bg-night",
                detectedSummary ? "border-seek/50 text-seek font-semibold" : "border-seam text-muted"
              )}
            >
              {isScanning ? (
                <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
              ) : detectedSummary ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Camera className="w-4 h-4 shrink-0" />
              )}
              <span>{scanMessage}</span>
            </div>
          )}

          <div className="space-y-3 pt-1 max-w-md mx-auto">
            {photos[0] ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                className={cn(
                  BTN_PRIMARY,
                  "w-full min-h-[48px] text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2"
                )}
              >
                <span>Weiter zu Schritt 2: Details prüfen</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  BTN_PRIMARY,
                  "w-full min-h-[48px] text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2"
                )}
              >
                <Upload className="w-4 h-4" />
                <span>Foto auswählen</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setStep(2)}
              className="font-mono text-xs uppercase tracking-[0.06em] text-muted hover:text-bone underline underline-offset-4 cursor-pointer min-h-[44px]"
            >
              Ohne Foto fortfahren →
            </button>

            <div className="pt-2 border-t border-seam">
              <button
                type="button"
                onClick={() => setShowApiKeySetting(!showApiKeySetting)}
                className="font-mono text-[11px] text-subtle hover:text-bone flex items-center justify-center gap-1.5 mx-auto min-h-[44px] px-2 cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Eigener Gemini API-Key (optional)</span>
              </button>

              {showApiKeySetting && (
                <div className="mt-2 p-3.5 bg-night border border-seam text-left space-y-2">
                  <label className="mf-label text-muted block">Google AI Studio Key</label>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      value={userApiKey}
                      onChange={(e) => saveApiKey(e.target.value)}
                      placeholder="AIzaSy…"
                      className={cn(INPUT_BASE, "flex-1 px-3 py-2 text-xs font-mono min-h-[40px]")}
                    />
                    <button
                      type="button"
                      onClick={() => toast.success("API-Key lokal gespeichert")}
                      className={cn(BTN_SECONDARY, "px-3 py-2 text-xs min-h-[40px]")}
                    >
                      Speichern
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: DETAILS */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col items-center">
            {renderSlab(true)}
            <p className="font-mono text-[11px] text-subtle mt-3 text-center">
              Klicke auf das Kartenbild, um ein Foto zu wählen.
            </p>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 sm:p-5 bg-night border border-seam space-y-2">
              <label className="mf-label text-bone block">Pokémon-Kartenname *</label>
              <PokemonSearchInput
                value={name}
                onChange={setName}
                onSelectCard={handleSelectApiCard}
                language={language}
                setHint={setNameText}
                keepCleanNameOnSelect
                placeholder="z. B. Pikachu 070/XY-P, Glurak ex, リザードン, Moonbreon …"
              />
              <p className="text-[11px] text-subtle">
                Durchsucht über 29.000 japanische und internationale Karten nach Name, Nummer oder Set.
              </p>
            </div>

            <div className="p-4 sm:p-5 bg-night border border-seam space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="mf-label text-muted block mb-1.5">Set-Kürzel / Edition</label>
                  <input
                    type="text"
                    value={setNameText}
                    onChange={(e) => handleSetChange(e.target.value)}
                    placeholder="XY-P, SV2a, S6a, MEW"
                    className={cn(INPUT_BASE, "px-3.5 py-2.5 text-xs font-mono min-h-[44px]")}
                  />
                </div>
                <div>
                  <label className="mf-label text-muted block mb-1.5">Kartennummer</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => handleCardNumberChange(e.target.value)}
                    placeholder="070/XY-P oder 201/165"
                    className={cn(INPUT_BASE, "px-3.5 py-2.5 text-xs font-mono min-h-[44px]")}
                  />
                </div>
              </div>

              {setValidation.warningMessage && (
                <div className="p-3.5 bg-anvil border border-sell/50 text-sell text-xs space-y-2">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Set- &amp; Sprachprüfung</span>
                  </div>
                  <p className="text-[11px] text-muted">{setValidation.warningMessage}</p>
                  {setValidation.detectedLang && (
                    <button
                      type="button"
                      onClick={() => setLanguage(setValidation.detectedLang!)}
                      className={cn(BTN_SECONDARY, "px-3 min-h-[38px] text-[11px] font-mono uppercase")}
                    >
                      Auf {setValidation.detectedLang} setzen
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5 bg-night border border-seam space-y-2.5">
              <label className="mf-label text-bone block">Kartensprache</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.value}
                    type="button"
                    onClick={() => setLanguage(l.value)}
                    className={cn(
                      "py-2 px-3 text-xs font-semibold flex items-center justify-between border transition-colors cursor-pointer min-h-[44px]",
                      language === l.value
                        ? "bg-anvil-hover border-bone text-bone"
                        : "bg-anvil border-seam text-muted hover:text-bone hover:border-seam-strong"
                    )}
                  >
                    <span>{l.label}</span>
                    <FlagSwatch lang={l.value} />
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-night border border-seam space-y-2.5">
              <label className="mf-label text-bone block">Zustand</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CONDITIONS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCondition(c.value)}
                    className={cn(
                      "p-2.5 border text-left transition-colors cursor-pointer min-h-[52px] flex flex-col justify-center",
                      condition === c.value
                        ? "bg-anvil-hover border-bone text-bone"
                        : "bg-anvil border-seam text-muted hover:text-bone hover:border-seam-strong"
                    )}
                  >
                    <span className="text-xs font-bold block truncate">{c.label}</span>
                    <span className="font-mono text-[10px] text-subtle tracking-[0.06em] block">
                      {c.stars}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 -mx-5 px-5 py-3 bg-anvil border-t border-seam md:static md:mx-0 md:px-0 md:py-0 md:pt-2 md:bg-transparent md:border-t-0 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={cn(BTN_SECONDARY, "min-h-[48px] px-5 text-xs flex items-center gap-1.5")}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Zurück</span>
              </button>

              <button
                type="button"
                disabled={!name.trim()}
                onClick={() => setStep(3)}
                className={cn(
                  BTN_PRIMARY,
                  "flex-1 min-h-[48px] text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2"
                )}
              >
                <span>
                  Weiter zu Schritt 3: {isSell ? "Preis" : isTrade ? "Tauschwert" : "Budget"}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: PRICE / ETV / BUDGET */}
      {step === 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col items-center">{renderSlab(false)}</div>

          <div className="lg:col-span-7 space-y-4">
            {isSell && (
              <div className="p-4 sm:p-5 bg-night border border-seam space-y-4">
                <h4 className="mf-label text-sell flex items-center gap-2">
                  <Coins className="w-4 h-4" />
                  <span>Kaufpreis festlegen</span>
                </h4>

                <div>
                  <label className="mf-label text-muted block mb-1.5">Verkaufspreis (€) *</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="0,00"
                      className={cn(INPUT_BASE, "pl-4 pr-10 py-3 text-lg font-mono font-medium tabular-nums min-h-[48px]")}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-subtle font-mono font-bold">
                      €
                    </span>
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[10px] uppercase text-subtle block mb-2">
                    SCHNELLWAHL
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_PRICES.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setPrice(q)}
                        className={cn(BTN_SECONDARY, "px-3.5 py-2 font-mono text-xs min-h-[44px]")}
                      >
                        {q} €
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-seam flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-bone">Preisvorschläge zulassen</p>
                    <p className="text-[11px] text-subtle">
                      Käufer können dir Gegenangebote direkt über das Inserat senden.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowOffers}
                    onChange={(e) => setAllowOffers(e.target.checked)}
                    className="w-5 h-5 accent-bone cursor-pointer"
                  />
                </div>
              </div>
            )}

            {isTrade && (
              <div className="p-4 sm:p-5 bg-night border border-seam space-y-4">
                <h4 className="mf-label text-trade flex items-center gap-2">
                  <Scale className="w-4 h-4" />
                  <span>Tauschwert &amp; Suchwünsche</span>
                </h4>

                <div>
                  <label className="mf-label text-muted block mb-1.5">Geschätzter ETV (€)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={estimatedTradeValue}
                      onChange={(e) => setEstimatedTradeValue(e.target.value)}
                      placeholder="120"
                      className={cn(INPUT_BASE, "pl-4 pr-10 py-3 text-lg font-mono font-medium tabular-nums min-h-[48px]")}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-subtle font-mono font-bold">
                      €
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mf-label text-muted block mb-1.5">
                    Was suchst du im Tausch?
                  </label>
                  <textarea
                    rows={3}
                    value={lookingForWants}
                    onChange={(e) => setLookingForWants(e.target.value)}
                    placeholder="z. B. Glurak VMAX, Vintage Holos, Evoli-Entwicklungen …"
                    className={cn(INPUT_BASE, "p-3 text-xs")}
                  />
                </div>
              </div>
            )}

            {isLookingFor && (
              <div className="p-4 sm:p-5 bg-night border border-seam space-y-4">
                <h4 className="mf-label text-seek flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  <span>Dein Budget</span>
                </h4>

                <div>
                  <label className="mf-label text-muted block mb-1.5">
                    Maximales Budget oder Preisvorstellung
                  </label>
                  <input
                    type="text"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    placeholder="z. B. bis 90 €, VB"
                    className={cn(INPUT_BASE, "px-4 py-3 text-sm font-mono min-h-[46px]")}
                  />
                </div>
              </div>
            )}

            <div className="p-4 sm:p-5 bg-night border border-seam space-y-2">
              <label className="mf-label text-bone block">Beschreibung (optional)</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="z. B. First Edition, im Sleeve & Toploader gelagert …"
                className={cn(INPUT_BASE, "p-3 text-xs")}
              />
            </div>

            <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 -mx-5 px-5 py-3 bg-anvil border-t border-seam md:static md:mx-0 md:px-0 md:py-0 md:pt-2 md:bg-transparent md:border-t-0 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className={cn(BTN_SECONDARY, "min-h-[48px] px-5 text-xs flex items-center gap-1.5")}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Zurück</span>
              </button>

              <button
                type="button"
                onClick={() => setStep(4)}
                className={cn(
                  BTN_PRIMARY,
                  "flex-1 min-h-[48px] text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2"
                )}
              >
                <span>Weiter zu Schritt 4: Vorschau</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: PREVIEW & PUBLISH */}
      {step === 4 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col items-center">{renderSlab(false)}</div>

          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 sm:p-5 bg-night border border-seam space-y-3">
              <label className="mf-label text-bone block">Weitere Detail-Fotos (optional)</label>
              {photos.map((p, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="url"
                    value={p}
                    onChange={(e) => handleUpdatePhoto(idx, e.target.value)}
                    placeholder={`Bild-URL ${idx + 1}`}
                    className={cn(INPUT_BASE, "flex-1 px-3 py-2 text-xs truncate min-h-[44px]")}
                  />
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      aria-label="Bild entfernen"
                      className={cn(BTN_DANGER, "min-w-[44px] min-h-[44px] flex items-center justify-center")}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {photos.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddPhotoSlot}
                  className={cn("font-mono text-xs uppercase tracking-[0.06em] flex items-center gap-1.5 cursor-pointer min-h-[44px]", theme.text)}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Weiteres Bild hinzufügen</span>
                </button>
              )}

              <div className="pt-2 border-t border-seam">
                <label className="mf-label text-muted block mb-1.5">Video-Proof (optional)</label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="TikTok, Instagram Reels oder YouTube Shorts URL"
                  className={cn(INPUT_BASE, "px-3 py-2 text-xs min-h-[44px]")}
                />
              </div>
            </div>

            <div className="bg-night border border-seam divide-y divide-seam">
              <SettingToggle
                title="In Discord posten"
                description="Sendet dein Inserat automatisch mit Facetten-Farbe in den passenden Discord-Kanal."
                checked={postToDiscord}
                onChange={setPostToDiscord}
              />
              <SettingToggle
                title="Discord-Namen anzeigen"
                description="Zeigt deinen Discord-Tag auf der Karte, damit Sammler dich direkt erreichen."
                checked={showDiscordName}
                onChange={setShowDiscordName}
              />
            </div>

            <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 -mx-5 px-5 py-3 bg-anvil border-t border-seam md:static md:mx-0 md:px-0 md:py-0 md:pt-2 md:bg-transparent md:border-t-0 space-y-3">
              {submitError && (
                <div className="p-3.5 bg-night border border-error/60 text-error text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  disabled={isSubmitting || !name.trim()}
                  onClick={() => handleSubmit(undefined, true)}
                  className={cn(BTN_SECONDARY, "sm:w-1/3 min-h-[48px] text-xs flex items-center justify-center gap-1.5")}
                >
                  <FileText className="w-4 h-4" />
                  <span>Als Entwurf</span>
                </button>

                <button
                  type="button"
                  disabled={isSubmitting || !name.trim()}
                  onClick={() => handleSubmit(undefined, false)}
                  className={cn(
                    BTN_PRIMARY,
                    "flex-1 min-h-[48px] text-xs sm:text-sm uppercase tracking-[0.06em] flex items-center justify-center gap-2"
                  )}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Wird veröffentlicht …</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Jetzt veröffentlichen</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep(3)}
                className="font-mono text-xs uppercase tracking-[0.06em] text-muted hover:text-bone flex items-center gap-1 cursor-pointer min-h-[44px]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Zurück zu Schritt 3</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingToggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 p-4 cursor-pointer min-h-[64px]">
      <span className="min-w-0">
        <span className="text-xs font-bold text-bone flex items-center gap-2">
          <DiscordIcon className="w-3.5 h-3.5 text-bone shrink-0" />
          <span>{title}</span>
        </span>
        <span className="text-[11px] text-subtle leading-relaxed block mt-0.5">{description}</span>
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="w-11 h-6 bg-anvil border border-seam-strong peer-checked:bg-bone peer-checked:border-bone transition-colors"
        />
        <span
          aria-hidden="true"
          className="absolute top-1 left-1 w-4 h-4 bg-muted peer-checked:bg-night transition-transform peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}
