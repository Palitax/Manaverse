"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Database,
  ArrowLeftRight,
  Tag,
  Globe,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { TCG_SETS, TCG_CARDS } from "@/lib/tcg-index-data";
import { CardLanguage, PokemonApiCard } from "@/types";
import { cn } from "@/lib/utils";
import { BTN_PRIMARY, BTN_SECONDARY, INPUT_BASE } from "@/lib/design-system";
import { FlagSwatch, LanguageTag, getLanguageCode } from "@/components/ui/language-tag";

const LANGUAGE_TABS: { id: CardLanguage | "ALL"; label: string }[] = [
  { id: "ALL", label: "Alle" },
  { id: "DE", label: "Deutsch" },
  { id: "EN", label: "Englisch" },
  { id: "JP", label: "Japanisch" },
  { id: "KR", label: "Koreanisch" },
  { id: "CN", label: "Chinesisch" },
];

const PAGE_SIZE = 24;

function localTcgToApiCard(c: (typeof TCG_CARDS)[number]): PokemonApiCard {
  return {
    id: c.id,
    name: c.name,
    nameOriginal: c.nameOriginal,
    nameEn: c.nameEn,
    nameDe: c.nameDe,
    language: c.language,
    number: c.number,
    rarity: c.rarity,
    set: { id: c.setCode, name: c.setName },
    images: { small: c.imageUrl, large: c.imageUrl },
  };
}

export default function TcgIndexPage() {
  const [selectedLanguage, setSelectedLanguage] = useState<CardLanguage | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSetCode, setSelectedSetCode] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<"cards" | "sets">("cards");
  const [toggledCardIds, setToggledCardIds] = useState<Record<string, boolean>>({});

  const [cards, setCards] = useState<PokemonApiCard[]>(() =>
    TCG_CARDS.slice(0, PAGE_SIZE).map(localTcgToApiCard)
  );
  const [totalCards, setTotalCards] = useState<number>(29265);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [offset, setOffset] = useState<number>(0);

  const toggleCardTitle = (cardId: string) => {
    setToggledCardIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }));
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      setOffset(0);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("query", searchQuery.trim());
        if (selectedLanguage !== "ALL") {
          params.set("language", selectedLanguage);
          params.set("strict", "1");
        }
        if (selectedSetCode !== "ALL") params.set("set", selectedSetCode);
        params.set("limit", String(PAGE_SIZE));
        params.set("offset", "0");

        const res = await fetch(`/api/pokemon?${params.toString()}`, { signal: controller.signal });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.cards)) {
            setCards(data.cards);
            setTotalCards(Number(data?.total ?? data.cards.length));
          }
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") console.warn("TCG-Index Abfragefehler:", err);
      } finally {
        setIsLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, selectedLanguage, selectedSetCode]);

  const handleLoadMore = async () => {
    if (isLoadingMore || cards.length >= totalCards) return;
    const nextOffset = offset + PAGE_SIZE;
    setIsLoadingMore(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("query", searchQuery.trim());
      if (selectedLanguage !== "ALL") {
        params.set("language", selectedLanguage);
        params.set("strict", "1");
      }
      if (selectedSetCode !== "ALL") params.set("set", selectedSetCode);
      params.set("limit", String(PAGE_SIZE));
      params.set("offset", String(nextOffset));

      const res = await fetch(`/api/pokemon?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.cards) && data.cards.length > 0) {
          setCards((prev) => [...prev, ...data.cards]);
          setOffset(nextOffset);
        }
      }
    } catch (err) {
      console.warn("Fehler beim Nachladen weiterer Karten:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const filteredSets = useMemo(() => {
    return TCG_SETS.filter((s) => {
      const matchLang = selectedLanguage === "ALL" || s.language === selectedLanguage;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.nameOriginal && s.nameOriginal.toLowerCase().includes(q)) ||
        s.code.toLowerCase().includes(q) ||
        s.aliases.some((a) => a.toLowerCase().includes(q));
      return matchLang && matchQuery;
    });
  }, [selectedLanguage, searchQuery]);

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <header className="pb-6 mb-6 border-b border-seam flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="mf-label text-muted inline-flex items-center gap-2">
            <Database className="w-3.5 h-3.5" />
            <span>DATENBANK // 1996–2026</span>
          </span>
          <h1 className="mf-h1 text-[clamp(28px,4vw,44px)] text-bone">TCG-Kartenindex</h1>
          <p className="text-sm text-muted leading-relaxed">
            Geprüfte Kartennamen, sämtliche japanische Erweiterungen und Promo-Serien (XY-P, SM-P,
            S-P, SV-P, Old Back) sowie internationale Set-Verknüpfungen.
          </p>
        </div>

        <div className="border border-seam bg-anvil px-4 py-3 self-start md:self-auto">
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-subtle block">
            TREFFER IM INDEX
          </span>
          <span className="font-mono text-xl font-medium text-bone tabular-nums">
            {totalCards.toLocaleString("de-DE")}
          </span>
        </div>
      </header>

      {/* Controls */}
      <div className="space-y-3 mb-8">
        {/* Language Hairline Bar */}
        <div className="inline-flex flex-wrap border border-seam bg-anvil divide-x divide-seam">
          {LANGUAGE_TABS.map((tab) => {
            const isSelected = selectedLanguage === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSelectedLanguage(tab.id);
                  setSelectedSetCode("ALL");
                }}
                className={cn(
                  "relative px-3.5 py-2.5 text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer min-h-[44px]",
                  isSelected ? "bg-night text-bone" : "text-muted hover:text-bone hover:bg-anvil-hover"
                )}
              >
                <FlagSwatch lang={tab.id} />
                <span>{tab.label}</span>
                {isSelected && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />
                )}
              </button>
            );
          })}
        </div>

        {/* Search, Set Select & View Switcher */}
        <div className="p-3 bg-anvil border border-seam flex flex-col lg:flex-row gap-2.5 items-stretch lg:items-center justify-between">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Suche nach Pokémon, Nummer oder Set (z. B. Pikachu 070/XY-P, Glurak 201, リザードン) …"
              className={cn(INPUT_BASE, "pl-11 pr-24 py-2.5 text-sm min-h-[46px]")}
            />
            {isLoading ? (
              <Loader2 className="w-4 h-4 text-muted animate-spin absolute left-4 top-1/2 -translate-y-1/2" />
            ) : (
              <Search className="w-4 h-4 text-subtle absolute left-4 top-1/2 -translate-y-1/2" />
            )}
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] uppercase text-muted hover:text-bone px-2.5 py-1.5 bg-anvil border border-seam cursor-pointer min-h-[32px]"
              >
                Leeren
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <select
              aria-label="Set filtern"
              value={selectedSetCode}
              onChange={(e) => setSelectedSetCode(e.target.value)}
              className={cn(INPUT_BASE, "px-3 py-2.5 text-xs font-semibold cursor-pointer min-h-[46px] flex-1 sm:max-w-[250px]")}
            >
              <option value="ALL">Alle Editionen / Sets</option>
              {TCG_SETS.filter((s) => selectedLanguage === "ALL" || s.language === selectedLanguage).map((s) => (
                <option key={s.id} value={s.code}>
                  {s.code} — {s.name} ({s.language})
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 border border-seam divide-x divide-seam bg-night">
              <button
                type="button"
                onClick={() => setActiveTab("cards")}
                className={cn(
                  "relative px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors cursor-pointer min-h-[46px] whitespace-nowrap",
                  activeTab === "cards" ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
                )}
              >
                Karten ({totalCards.toLocaleString("de-DE")})
                {activeTab === "cards" && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("sets")}
                className={cn(
                  "relative px-3.5 py-2.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors cursor-pointer min-h-[46px] whitespace-nowrap",
                  activeTab === "sets" ? "bg-anvil-hover text-bone font-bold" : "text-muted hover:text-bone"
                )}
              >
                Sets ({filteredSets.length})
                {activeTab === "sets" && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-bone" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW 1: CARDS */}
      {activeTab === "cards" && (
        <div className="space-y-8">
          {cards.length === 0 && !isLoading ? (
            <div className="p-10 text-center bg-anvil border border-seam space-y-4">
              <p className="mf-h2 text-xl text-bone">Keine passenden Karten gefunden</p>
              <p className="text-xs text-muted max-w-md mx-auto">
                Überprüfe Sprache oder Set-Kürzel. Japanische Promos (XY-P, SM-P, SV2a) sind unter
                „Japanisch“ und „Alle“ verfügbar.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLanguage("ALL");
                  setSearchQuery("");
                  setSelectedSetCode("ALL");
                }}
                className={cn(BTN_PRIMARY, "px-5 py-2.5 text-xs uppercase tracking-[0.06em] min-h-[44px]")}
              >
                Filter zurücksetzen
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-px bg-seam border border-seam">
                {cards.map((card, idx) => {
                  const cardKey = card.id || `card-${idx}`;
                  const isToggled = toggledCardIds[cardKey] || false;
                  const lang = card.language || "DE";
                  const primaryLabel = lang === "DE" ? card.nameDe || card.name : card.nameEn || card.name;
                  const originalLabel = card.nameOriginal || card.name;
                  const displayTitle = isToggled ? originalLabel : primaryLabel;
                  const imageSrc = card.images?.large || card.images?.small || "/manaforge-card-back.png";
                  const setCode = card.set?.id || "TCG";
                  const setName = card.set?.name || setCode;

                  return (
                    <div
                      key={cardKey}
                      className="bg-night hover:bg-anvil/60 p-4 transition-colors flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2 py-1 bg-anvil border border-seam font-mono text-[10px] text-muted truncate max-w-[68%] inline-flex items-center gap-1.5">
                          <FlagSwatch lang={lang} />
                          <span className="truncate">
                            {getLanguageCode(lang)} · {setCode}
                          </span>
                        </span>
                        {card.number && (
                          <span className="font-mono text-[10px] text-subtle truncate">#{card.number}</span>
                        )}
                      </div>

                      <div className="relative aspect-[2.5/3.5] overflow-hidden bg-anvil border border-seam flex items-center justify-center p-2 mb-3">
                        <img
                          src={imageSrc}
                          alt={displayTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                          loading="lazy"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/manaforge-card-back.png";
                          }}
                        />
                      </div>

                      <div className="space-y-1.5 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleCardTitle(cardKey)}
                          className="text-left w-full cursor-pointer min-h-[44px]"
                        >
                          <h3 className="font-bold text-sm text-bone line-clamp-1">{displayTitle}</h3>
                          <span className="font-mono text-[10px] text-subtle flex items-center gap-1 truncate mt-0.5">
                            <ArrowLeftRight className="w-3 h-3 shrink-0" />
                            <span>
                              {isToggled
                                ? lang === "DE"
                                  ? `DE: ${primaryLabel}`
                                  : `EN: ${primaryLabel}`
                                : `ORIG: ${originalLabel}`}
                            </span>
                          </span>
                        </button>

                        <p className="text-[11px] text-muted truncate" title={setName}>
                          {setName}
                        </p>

                        {card.rarity && (
                          <span className="inline-block font-mono text-[10px] text-subtle bg-anvil border border-seam px-2 py-0.5 truncate max-w-full">
                            {card.rarity}
                          </span>
                        )}
                      </div>

                      <div className="pt-3 mt-3 border-t border-seam">
                        <Link
                          href={`/sell?name=${encodeURIComponent(primaryLabel)}&set=${encodeURIComponent(
                            setCode
                          )}&number=${encodeURIComponent(card.number || "")}&lang=${encodeURIComponent(
                            lang
                          )}&photo=${encodeURIComponent(imageSrc)}`}
                          className={cn(
                            BTN_SECONDARY,
                            "w-full py-2.5 px-3 text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                          )}
                        >
                          <Tag className="w-3.5 h-3.5" />
                          <span>Karte anbieten</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {cards.length < totalCards && (
                <div className="flex flex-col items-center justify-center gap-2.5 pt-2">
                  <p className="font-mono text-xs text-subtle tabular-nums">
                    {cards.length.toLocaleString("de-DE")} VON {totalCards.toLocaleString("de-DE")} KARTEN
                  </p>
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className={cn(
                      BTN_SECONDARY,
                      "px-6 py-3 text-xs font-mono uppercase tracking-[0.08em] flex items-center gap-2 min-h-[46px]"
                    )}
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Lade weitere Karten …</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>Weitere 24 Karten laden</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* VIEW 2: SET MATRIX */}
      {activeTab === "sets" && (
        <div className="space-y-6">
          <div className="p-5 bg-anvil border border-seam space-y-1.5">
            <h2 className="mf-h2 text-lg text-bone flex items-center gap-2">
              <Globe className="w-4 h-4 text-buy shrink-0" />
              <span>Internationale Set-Matrix</span>
            </h2>
            <p className="text-xs text-muted leading-relaxed">
              Entsprechungen zwischen westlichen (DE / EN) und asiatischen (JP / KR / CN) Editionen
              sowie allen japanischen Promo-Blöcken.
            </p>
          </div>

          {/* Mobile Card List */}
          <div className="grid grid-cols-1 gap-px bg-seam border border-seam md:hidden">
            {filteredSets.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedLanguage(s.language);
                  setSelectedSetCode(s.code);
                  setActiveTab("cards");
                }}
                className="text-left p-4 bg-night hover:bg-anvil space-y-2.5 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-1 bg-anvil border border-seam font-mono font-bold text-xs text-bone">
                    {s.code}
                  </span>
                  <LanguageTag lang={s.language} showLabel variant="plain" />
                </div>
                <div>
                  <p className="text-sm font-bold text-bone">{s.name}</p>
                  {s.nameOriginal && (
                    <p className="text-xs font-mono text-subtle mt-0.5">{s.nameOriginal}</p>
                  )}
                </div>
                {s.equivalentName && (
                  <div className="font-mono text-[11px] text-buy flex items-center gap-1.5 bg-anvil border border-buy/35 px-2.5 py-1.5">
                    <ArrowLeftRight className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {s.equivalentName} ({s.equivalentCode})
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between font-mono text-[11px] text-subtle pt-1 border-t border-seam">
                  <span>{s.series}</span>
                  <span>
                    {s.releaseYear} · {s.totalCards} KARTEN
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto border border-seam bg-night">
            <table className="w-full text-left text-xs">
              <thead className="bg-anvil border-b border-seam text-muted font-mono uppercase tracking-[0.08em] text-[10px]">
                <tr>
                  <th scope="col" className="py-3.5 px-4">Sprache</th>
                  <th scope="col" className="py-3.5 px-4">Kürzel</th>
                  <th scope="col" className="py-3.5 px-4">Offizieller Name</th>
                  <th scope="col" className="py-3.5 px-4">Original</th>
                  <th scope="col" className="py-3.5 px-4">Äquivalent</th>
                  <th scope="col" className="py-3.5 px-4">Jahr / Karten</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-seam text-muted">
                {filteredSets.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => {
                      setSelectedLanguage(s.language);
                      setSelectedSetCode(s.code);
                      setActiveTab("cards");
                    }}
                    className="hover:bg-anvil transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 whitespace-nowrap text-bone">
                      <LanguageTag lang={s.language} showLabel variant="plain" />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono font-bold text-bone">
                      {s.code}
                    </td>
                    <td className="py-3 px-4 font-semibold text-bone">{s.name}</td>
                    <td className="py-3 px-4 font-mono text-subtle">{s.nameOriginal || "—"}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-buy">
                      {s.equivalentName ? `${s.equivalentName} (${s.equivalentCode})` : "—"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-subtle">
                      {s.releaseYear} · {s.totalCards}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
