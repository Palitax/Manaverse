# Manaforge Design System (`DESIGN.md`) — Brand Identity v1.0

Verbindliche Design-Spezifikation für **Manaforge** (Community- & TCG-Marktplatz von Manacards) nach der 9-Säulen-Architektur und dem offiziellen **Manaforge Brand Kit v1.0** („From lava to crystal“).

---

## 1. Visual Theme & Atmosphere
- **Polarität:** Ruhiges, tiefes Violett-Schwarz (**Night** `#0F0E15` / `oklch(0.16 0.012 285)`) als solide Grundfläche — ohne Video-Hintergründe, Lava-Partikel, Glow oder dekorative Farbverläufe.
- **Proportion:** `66% Night · 18% Anvil · 10% Bone · 4% Ember · 2% Facets`.
- **Atmosphäre:** Präzise, sammlerorientierte Fachhändler-Ästhetik („Card first, facts second“). Die Karten-Scans bringen alle Farbe ins Bild; die Benutzeroberfläche bleibt ruhig, kantenscharf und faktisch.
- **Markenzeichen:** Der **Kristall** (vier Facetten für *Verkaufen*, *Kaufen*, *Tauschen*, *Gesucht*) mit der Wortmarke `MANA` (Regular) + `FORGE` (Extrabold) in Archivo Expanded.
- **Ausnahme Collector Slab:** Das physische **Collector-Slab-Gehäuse** ([collector-slab-card.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/cards/collector-slab-card.tsx)) bleibt als wiedererkennbares Sammler-Objekt erhalten und integriert innen die Typografie, Facetten-Farben und das Kristall-Siegel des Brand Kits.

---

## 2. Semantic Color Tokens
Definiert in [src/app/globals.css](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/app/globals.css) (`@theme` & `:root`) und typisiert in [src/lib/design-system.ts](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/lib/design-system.ts).

### Core Palette
| Token | Hex | OKLCH | Verwendung |
| :--- | :--- | :--- | :--- |
| `night` (`canvas`) | `#0F0E15` | `oklch(0.16 0.012 285)` | Primäre Grundfläche, Input-Basis auf Anvil |
| `anvil` (`surface-1`) | `#1C1A23` | `oklch(0.22 0.014 285)` | Flächen, Panels, Modals, Navigation |
| `anvil-hover` (`surface-2`) | `#24212D` | `oklch(0.25 0.015 285)` | Interaktive Hover-Flächen, aktive Neutral-Tabs |
| `seam` (`hairline`) | `#33303D` | `oklch(0.32 0.016 285)` | 1px Hairline-Rahmen & Trennlinien |
| `seam-strong` (`hairline-strong`) | `#4B4759` | `oklch(0.41 0.018 285)` | Hover-/Aktiv-Rahmen |
| `bone` (`ink`) | `#F4F1EA` | `oklch(0.96 0.008 85)` | Primärer Text, Überschriften, helle Akzentflächen |
| `muted` (`ink-muted`) | `#BDB8AE` | `oklch(0.76 0.012 85)` | Sekundärer Text, Beschreibungen |
| `subtle` (`ink-subtle`) | `#8D8880` | `oklch(0.62 0.010 85)` | Meta-Hinweise, Platzhalter (WCAG-sicher auf Night/Anvil) |
| `ember` | `#E9703E` | `oklch(0.70 0.17 42)` | **Ausschließlich für primäre Calls to Action** (Text: `night`) |
| `error` | `#E5534B` | `oklch(0.70 0.19 25)` | Fehlerzustände & destruktive Aktionen |

### 4 Pillar Facet Colors (Ausschließlich zur Bereichs-Kennzeichnung)
Alle vier Facetten teilen identische Helligkeit (`L=0.78`) und Chroma (`C=0.12`) im OKLCH-Raum:
- **`01 // VERKAUFEN` (`sell`):** `#E8B15C` (`oklch(0.78 0.12 80)`) · Discord `15249756`
- **`02 // KAUFEN` (`buy`):** `#5CC2E4` (`oklch(0.78 0.12 230)`) · Discord `6079204`
- **`03 // TAUSCHEN` (`trade`):** `#B6A2F2` (`oklch(0.78 0.12 300)`) · Discord `11969266`
- **`04 // GESUCHT` (`want` / `seek`):** `#74D39A` (`oklch(0.78 0.12 155)`) · Discord `7656346`

---

## 3. Typography Hierarchy
Geladen über `next/font/google`: **Archivo** (Variable Font mit `wdth` 62–125 und `wght` 100–900) und **JetBrains Mono** (`400 / 500 / 700`).
- **Display:** `Archivo`, `font-stretch: 125%`, `weight: 800`, `uppercase`, `clamp(36px, 5.6vw, 72px) / 0.95`
- **H1:** `Archivo`, `font-stretch: 125%`, `weight: 800`, `uppercase`, `clamp(28px, 3.8vw, 48px) / 1.0`
- **H2:** `Archivo`, `font-stretch: 125%`, `weight: 700`, `24px–28px / 1.1`
- **Body:** `Archivo`, `font-stretch: 100%`, `weight: 400 / 600`, `15px–18px / 1.55`
- **Data:** `JetBrains Mono`, `weight: 500`, `13px–14px / 1.4`, `tabular-nums` (Preise, ETV, Set-Nummern, Zustände, Zeitstempel, Zähler)
- **Label / Eyebrow:** `JetBrains Mono`, `weight: 500`, `11px–12px`, `tracking-[0.08em]`, `uppercase` (z. B. `02 // KAUFEN`)

---

## 4. Component Stylings & Primitives
- **Geometrie:** Strikte **0px-Ecken (`rounded-none`)**, `1px solid` Seam-Rahmen, **keine Schatten**, **kein Glow**.
- **Primär-CTA (`BTN_PRIMARY`):** `bg-ember text-night font-bold rounded-none` — genau eine primäre Aktion pro Sektion/Modal.
- **Sekundär-Button (`BTN_SECONDARY`):** `bg-transparent hover:bg-anvil border border-seam hover:border-seam-strong text-bone rounded-none`.
- **Pillar-Icons ([manaforge-brand.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/brand/manaforge-brand.tsx)):** 4 maßgeschneiderte 24px-SVG-Icons (`1.75px` Strichstärke, `square` Caps, `miter` Joins). In Bereichs-Labels sitzen sie in ihrer Facetten-Farbe, überall sonst in `bone` / `muted`.
- **Collector Slab ([collector-slab-card.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/cards/collector-slab-card.tsx)):** Geschütztes Acryl-Gehäuse mit aktualisiertem Kristall-Siegel ([slab-top-sigil.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/cards/slab-top-sigil.tsx)), `JetBrains Mono`-Datenwerten und Facetten-Farbcodierung.
- **Manaforge-Siegel & Sprach-Tags:** [verified-seal.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/ui/verified-seal.tsx) und [language-tag.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/ui/language-tag.tsx) (scharfe `0px`-Tags, `JetBrains Mono` ISO-Codes `DE`, `EN`, `JP`, `KR`, `CN`).
- **Overlays & Feedback:** `<Portal>` + `<Toaster />` in `Anvil` + `Seam` + `0px`-Kanten (keine `window.alert()`-Dialoge).

---

## 5. Layout & Whitespace
- **4px/8px-Basisraster** mit konsistenten Container-Breiten (`max-w-7xl` Marktplatz & Startseite, `max-w-6xl` Admin/Index, `max-w-5xl` Profil/Ankauf) und Rand-Padding (`px-4 sm:px-6 lg:px-8`).
- **Struktur durch Hairlines:** Sektionen und Grids trennen sich sauber über `1px` `border-seam`-Linien statt verschwommener Glas-Karten.
- **Grid-Kollaps:** `4-up` (`xl`) → `3-up` (`lg`) → `2-up` (`sm`) → `1-up` / Swipe-Deck (Mobile).

---

## 6. Elevation & Depth
- Tiefe entsteht ausschließlich durch die zweistufige Flächen-Hierarchie (`night` `#0F0E15` → `anvil` `#1C1A23`) und `1px` `seam`-Hairlines.
- Keine Schlagschatten (`shadow-none`), kein `backdrop-blur`-Nebel über der Grundfläche (nur sanft abgedunkelter Backdrop bei Modals).

---

## 7. Do's & Don'ts (Guardrails)
- **Kein `Sparkles`-Icon (`✨`)** und keine dekorativen UI-Emojis.
- **Kein Glow, keine Lava-Effekte, keine Regenbogen- oder Neon-Verläufe** auf Überschriften, Buttons oder Panels.
- **Ember (`#E9703E`) ausschließlich für CTAs** — niemals als dekorativer Hintergrund oder Bereichs-Tag.
- **Facetten-Farben ausschließlich für Sell/Buy/Trade/Seek** — niemals zweckentfremdet.
- **Tonalität (Brand Kit 10 — Voice):** Konsequent Deutsch mit informellem „du“, präzise Zahlen statt Adjektive („Auszahlung in 24 Stunden“ statt „blitzschnell“), ruhig und fair ohne Hype.

---

## 8. Responsive & Touch Targets
- Alle interaktiven Controls, Filter, Tabs, Modal-Close-Buttons und Navigationspunkte bieten mindestens **`44×44px`** Touch-Fläche.
- Modals docken auf Smartphones vollbreit am unteren Rand (`max-h-[92dvh]`, `rounded-none`, `border-t border-seam`) und zentrieren ab `sm`.
- Mobile Bottom Navigation fixiert am unteren Bildschirmrand mit `env(safe-area-inset-bottom)` und voller `1px border-t border-seam`-Trennung.

---

## 9. Token-First Iteration
Jede Komponente nutzt ausschließlich die Tokens aus [src/app/globals.css](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/app/globals.css), [src/lib/design-system.ts](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/lib/design-system.ts) und [src/components/brand/manaforge-brand.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/brand/manaforge-brand.tsx).
