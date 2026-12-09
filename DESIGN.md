# Manaforge Design System (`DESIGN.md`) — Redesign v2.0

Verbindliche Design-Spezifikation für **Manaforge** (Community- & TCG-Marktplatz von Manacards) nach der 9-Säulen-Architektur und der offiziellen Redesign-Vorlage.

---

## 1. Visual Theme & Atmosphere
- **Polarität:** Tiefes, warmes Violett-Schwarz (**Night** `#1D1425`) als ruhige Grundfläche, kombiniert mit großzügig abgerundeten, fein gekörnten Verlaufskarten (`28px–34px` Radius) für die vier Plattform-Facetten.
- **Atmosphäre:** Warm, taktil, sammlerorientiert und modern — echte Pokémon-Karten, Graded Slabs und physische Tauschmomente stehen im Mittelpunkt; eine statische 128px Film-Grain-Kachel (`.mf-grain`) verleiht den Farbflächen organische Tiefe.
- **Markenzeichen:** Das **5-armige Swirl-Symbol** (`SwirlMark` als flaches Vektor-SVG in Creme/Dunkel und als 3D-Obsidian-Lava-Emblem im Hero) kombiniert mit der Wortmarke **Manaforge** in Plus Jakarta Sans ExtraBold.
- **Collector Slab:** Das physische **Collector-Slab-Gehäuse** ([collector-slab-card.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/cards/collector-slab-card.tsx)) bleibt als wiedererkennbares Sammler-Objekt erhalten und harmonisiert mit `#1D1425` & `#F7EBDD`.

---

## 2. Semantic Color Tokens
Definiert in [src/app/globals.css](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/app/globals.css) (`@theme` & `:root`) und typisiert in [src/lib/design-system.ts](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/lib/design-system.ts).

### Core Palette
| Token | Hex | Verwendung |
| :--- | :--- | :--- |
| `night` (`canvas`) | `#1D1425` | Primäre Grundfläche, Text auf hellen Verläufen & Creme-Pills |
| `anvil` (`surface-1`) | `#261B31` | Sekundäre Flächen, Panels, Modals, Mobile Bottom Bar |
| `anvil-hover` (`surface-2`) | `#312340` | Hover-Flächen, aktive Neutral-Zustände |
| `seam` (`hairline`) | `#3C2E4C` | Subtile 1px Rahmen & Trennlinien |
| `seam-strong` (`hairline-strong`) | `#56426B` | Hover-/Aktiv-Rahmen |
| `bone` / `cream` (`ink`) | `#F7EBDD` | Primärer Text, helle Pill-CTAs (`BTN_PRIMARY`), Wanted-Karten |
| `muted` (`ink-muted`) | `#CFC1CC` | Sekundärer Text, Beschreibungen |
| `subtle` (`ink-subtle`) | `#9B8CA3` | Meta-Hinweise, Platzhalter |
| `gold` | `#F1C367` | Highlight-Akzent (Abschluss-CTA, Near-Mint-Badge, ETV-Münze, Checkmark) |
| `error` | `#E85D66` | Fehlerzustände & destruktive Aktionen |

### 4 Pillar Gradient Worlds & Facet Colors
- **Hero (`.mf-card-hero`):** Tiefes Indigo `#423282` → Pflaume `#632848` → warmes Forge-Orange `#D37F3E` (Creme-Text)
- **Verkaufen (`sell` / `.mf-card-sell`):** `#F1C367` · Buttercreme `#F8E5B5` → Honiggold `#F3C468` → Orange `#F28C40` (Dunkler Text `#1D1425`)
- **Kaufen (`buy` / `.mf-card-buy`):** `#8EA0FF` · Königsindigo `#332673` → Lavendel-Highlight `#A99DBF` → Kobalt `#4463BD` (Creme-Text `#F7EBDD`)
- **Tauschen (`trade` / `.mf-card-trade`):** `#7AD3B8` · Mint `#78C6B1` → Pastell-Salbei `#E7EBCA` → Türkis `#4CB1B2` (Dunkler Text `#1D1425`)
- **Gesucht (`want` / `.mf-card-seek`):** `#E5806E` · Pflaume `#2D1937` → Indigo `#372867` → Koralle `#C56351` (Creme-Text `#F7EBDD`)

---

## 3. Typography Hierarchy
Geladen über `next/font/google`: **Plus Jakarta Sans** (`400–800`) und **JetBrains Mono** (`400 / 500 / 700`).
- **Display (`.mf-display`):** `Plus Jakarta Sans`, `weight: 800`, `clamp(44px, 6.4vw, 78px)`, `line-height: 0.98`, `tracking: -0.035em`
- **H1 (`.mf-h1`):** `Plus Jakarta Sans`, `weight: 800`, `clamp(30px, 4.2vw, 52px)`, `line-height: 1.04`, `tracking: -0.03em`
- **H2 (`.mf-h2`):** `Plus Jakarta Sans`, `weight: 800`, `22px–28px`, `line-height: 1.12`, `tracking: -0.025em`
- **Body:** `Plus Jakarta Sans`, `weight: 400 / 500 / 600`, `15px–18px`, `line-height: 1.5`
- **Data (`.mf-data`):** `JetBrains Mono`, `weight: 500`, `tabular-nums` für Preise, ETV-Werte, Set-Nummern & Zähler

---

## 4. Component Stylings & Primitives
- **Radien:** Große Sektionskarten `28px–34px`, Panels & Inputs `20px–24px`, Buttons & Badges `9999px` (Full Pills).
- **CTAs:**
  - `BTN_FORGE` / `<ForgeCta>`: Dunkle Obsidian-Pill (`#1D1425`) mit 1.5px Verlauf-Rahmen (`#8E2F4E` → `#E8692F` → `#F1C367`), weichem Ember-Halo (`::after`, nur `opacity`-Transition) und 5-armigem Creme-Swirl.
  - `BTN_PRIMARY`: Creme-Pill (`bg-bone text-night rounded-full`) auf dunklen Flächen & Karten-Aktionen (`Kaufen`, `Tausch vorschlagen`, `Ich hab sie`, `Anmelden`).
  - `BTN_DARK`: Dunkle Pill (`bg-night text-bone rounded-full`) auf hellen Gold-/Mint-Verläufen.
  - `BTN_GOLD`: Gold-Pill (`bg-gold text-night rounded-full`) für Status-Highlights (`Neu`, `Slab`, `ETV`, `Glutring`).
  - `BTN_SECONDARY`: Transluzente Anvil-Pill (`bg-anvil/60 border border-seam text-bone rounded-full`).
- **6 Sammelbare Profilrahmen (`.mf-ring`):** `Frostfunken`, `Smaragdnebel`, `Sturmring`, `Sonnenring`, `Strudel`, `Glutring` — GPU-schonende `conic-gradient`-Ringe mit `transform`-Rotation (statisch bei `sm`/`md`) und 8 illustrierten Profilbildern unter `/redesign/avatars/`.
- **Einklappbare Subpage-Heroes (`CollapsibleHeroBanner`):** Persistenter `Einklappen ^` / `Ausklappen v` Zustand per `sessionStorage` mit CSS-`grid-rows`-Animation und `inert`.
- **Zustands-Hotspots & ETV-Waage:** Interaktive, barrierefreie Komponenten (echte `<button>`-Hotspots mit `aria-pressed`, nativer `<input type="range">` Slider mit `aria-valuetext` und `aria-live="polite"`).

---

## 5. Layout & Whitespace
- Einheitliche Container-Breite `max-w-[1220px]` auf der Startseite und `max-w-7xl` auf den Marktplatz-Unterseiten mit `px-4 sm:px-6 lg:px-8`.
- Vertikaler Karten-Rhythmus `space-y-6 sm:space-y-8` über der ruhigen `#1D1425` Grundfläche.

---

## 6. Elevation & Depth
- Tiefe entsteht durch mehrschichtige Mesh-Verläufe + statische Film-Grain-Textur (`.mf-grain`), sanfte Schatten auf schwebenden Sammelkarten und klare Surface-Abstufungen (`night` → `anvil` → `anvil-hover`).

---

## 7. Do's & Don'ts (Guardrails)
- **Kein `Sparkles`-Icon (`✨`)** und keine dekorativen UI-Emojis.
- **Keine Live-SVG-`feTurbulence`-Filter** auf großen Flächen (Performance auf iOS Safari) — immer die statische PNG-Kachel `/redesign/grain-tile.png` nutzen.
- **Kontrast-Regel:** Auf Gold (`.mf-card-sell`) und Mint (`.mf-card-trade`) immer dunkle Schrift (`#1D1425`); auf Hero, Kobalt und Pflaume immer Creme (`#F7EBDD`).
- **Tonalität:** Konsequent Deutsch, informelles „du“, klare Fakten ohne Hype.

---

## 8. Responsive & Touch Targets
- Alle interaktiven Buttons, Hotspots, Slider und Links bieten mindestens **`44×44px`** Touch-Fläche.
- Mobile Sticky Bottom Navigation (`< md`) mit den 4 Facetten + zentriertem `+ Neu`-Button (`env(safe-area-inset-bottom)`).

---

## 9. Token-First Iteration
Alle Komponenten beziehen Farben, Radien, Verläufe und Typografie über [src/app/globals.css](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/app/globals.css), [src/lib/design-system.ts](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/lib/design-system.ts) und [src/components/brand/manaforge-brand.tsx](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/components/brand/manaforge-brand.tsx).
