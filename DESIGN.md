# Manacards+ Design System (`DESIGN.md`) — Übergabe-Standard

Verbindliche Design-Spezifikation für **Manacards+** (Community- & TCG-Marktplatz von Manacards) nach der offiziellen Redesign-Übergabe und dem Original-Grafikpaket (`public/redesign/grafiken/`).

---

## 1. Visual Theme & Atmosphere
- **Polarität:** Weicher, dunkler Look auf warmem Violett-Schwarz (**Hintergrund** `#1D1426`) und **Kartenfläche** `#2B1F38`, kombiniert mit den fünf körnigen Original-Verlaufsbildern (`licht-hero`, `licht-verkaufen`, `licht-kaufen`, `licht-tauschen`, `licht-gesucht`) mit `object-fit: cover`.
- **Markenzeichen:** Der **Glutkranz** (`glutkranz-klein-hell.svg`, optisch passend zum Schriftzug in 22/27 px im Header und 20/22 px im Footer sowie im Glut-Button; `glutkranz-hell.svg` für Großdarstellungen) kombiniert mit dem offiziellen **Manacards+ Wortmarken-Logo** (`manacards-plus-logo.webp`), das Open-Graph-Vorschaubild (`/og-image.jpg`, `1200×630` JPEG mit glühendem Holzrad) sowie das **animierte 6-Ebenen-Mühlrad** (`GlutkranzMuehle`: `rauch-1/2`, 80 s drehendes `rad-holz` + atmendes `rad-glut`, aufsteigende `funken-1/2`) hinter dem Kartenfächer im Hero und auf `/auth`.

---

## 2. Semantic Color Tokens
Definiert in [src/app/globals.css](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/app/globals.css) und [src/lib/design-system.ts](file:///Users/levinrohde/Desktop/_projects/Manaverse/src/lib/design-system.ts).

| Token | Hex | Verwendung |
| :--- | :--- | :--- |
| `night` (`canvas`) | `#1D1426` | Seitenhintergrund, Text auf hellen Flächen |
| `anvil` (`surface-1`) | `#2B1F38` | Inseratkarten, Filterleiste, Formulare, Vitrine |
| `anvil-hover` (`surface-2`) | `#372847` | Hover-Flächen, aktive Navigations-Pills |
| `seam` (`hairline`) | `#413252` | Subtile 1px Rahmen & Trennlinien |
| `bone` / `cream` (`ink`) | `#F7EBDD` | Text auf dunkel, helle Creme-Buttons |
| `muted` (`ink-muted`) | `#CDBECB` | Metadaten auf `#2B1F38` |
| `gold` | `#F4C667` | Akzent, Chips (`Neu`, `Slab`, `ETV`), Markierungen, Auswahlrahmen |
| `error` | `#E85D66` | Fehlerzustände & destruktive Aktionen |

---

## 3. Typography Hierarchy
Überall eine einheitliche Schriftfamilie über `next/font/google`: **Gabarito** (`400–800`, Ersatz `system-ui`).
- **Display (`.mf-display`):** `weight: 800`, `line-height: 0.98–1.02`, `tracking: -0.035em`
- **H1 (`.mf-h1`):** `weight: 800`, `line-height: 1.04–1.06`, `tracking: -0.03em`
- **H2 (`.mf-h2`):** `weight: 800`, `line-height: 1.12`, `tracking: -0.025em`
- **Daten & Preise:** `tabular-nums` für Preise, ETV-Werte und Aufrufzahlen.

---

## 4. Component Stylings & Animations
- **Radien:** Große Abschnitte `clamp(32px, 4vw, 56px)`, Karten `32px` (Bildbühne 4:5 `24px`), Buttons & Chips `999px` (keine harten Ecken).
- **Glut-Button (`.mf-btn-forge` / `<ForgeCta>`):** Exakt nach `beispiele.html` — `min-height: 60px` (compact `48px`), umlaufender `@property --a` `conic-gradient`-Rand (`3s linear`), `atem`-Pulsieren (`2.8s`), 34 px Glutkranz dreht beim Hover um `216°`. Nur für die Hauptaktion eines Bereichs; Nebenbuttons bleiben schlicht creme (`BTN_PRIMARY`) oder umrandet (`BTN_SECONDARY`).
- **Marktplatz-Kacheln (`.mk`):** Desktop (`>= 900px`) wächst die Hover-Kachel (`flex-grow: 1.8`), Nachbarn werden entsättigt, die Karte hebt sich (`-14px`, `scale(1.07)`), der Pfeil-Button bekommt Gold-Ring & orangen Schein; Mobile (`<= 640px`) 2 × 2 ohne Kurztext.
- **6 Animierte 3-Ebenen-Profilrahmen (`.profil`):** Drei transparente PNG-Ebenen (`rg-<name>1–3.png`) über dem runden 68 %-Profilbild (`left: 16%; top: 16%`) mit den Bewegungsklassen `fa`, `fb`, `fs`, `fp`, `fk`, `fk2` — Größen `44 px` (Verkäuferzeile), `56 px` (Vitrine), `120 px` (Auswahlkarte), `240 px` (Großvorschau).
- **8 Offizielle Profilbilder:** `av-glutkopf`, `av-prisma`, `av-nachtkatze`, `av-neonkatze`, `av-kapuze`, `av-kristallkopf`, `av-schaedel`, `av-funkengeist` (`.webp`, 400 × 400 px).
- **Einklappbarer Kopfbereich (`CollapsibleHeroBanner`):** Dauerhaft in `localStorage` gespeichert; eingeklappt bleiben H1 klein, Zahl-Chip, Glut-Button und „Ausklappen ⌄“ sichtbar.

---

## 5. Accessibility & Guardrails
- Alle Klickflächen mindestens `44 px` hoch; alle Animationen werden bei `prefers-reduced-motion: reduce` abgeschaltet.
- Strikter Verzicht auf `Sparkles`-Icons (`✨`).
- Konsequent Deutsch (informelles „du“), ab `390 px` Breite voll responsiv.
