# PV-Amortisationsrechner v2.0

Ein moderner, zweistufiger Rechner zur Berechnung der Amortisationszeit von Photovoltaik-Anlagen mit intelligenter Laststeuerung (Smart Home) und Finanzierungsoptionen.

## Features

### ✅ Implementiert (v1.0)

- **Zweistufiger Rechner**
  - **Simple Mode**: Schnelle Berechnung mit wenigen Eingaben (< 2 Minuten)
  - **Expert Mode**: Detaillierte Konfiguration mit allen Parametern

- **Kernfunktionalität**
  - Validierte Berechnungslogik für PV-Ertrag mit Degradation
  - Eigenverbrauchsquote mit intelligenter Berechnung
  - Speicher-Uplift-Berechnung
  - NPV (Kapitalwert) und IRR (Interner Zinsfuß) Berechnung
  - 25-Jahres-Cashflow-Projektion
  - Wechselrichtertausch-Berücksichtigung
  - Laufende Kosten (OPEX, Wartung, Versicherung)

- **Intelligente Defaults**
  - Automatische Dimensionierung (Speicher, Kosten)
  - Standortabhängige Korrekturfaktoren (Ausrichtung, Neigung, Verschattung)
  - Performance Ratio und Degradation

- **Visualisierung**
  - Break-Even-Chart (Recharts)
  - Haupt-KPIs (Amortisationszeit, NPV, IRR)
  - Sekundär-KPIs (Eigenverbrauch, Autarkie, CO₂-Einsparung)
  - Detaillierte Jahresübersicht

- **UI/UX**
  - Responsive Design (Desktop, Tablet, Mobile)
  - Tab-basierte Navigation
  - Accordion-Gruppen für Expert Mode
  - Info-Icons mit Hilfetexten
  - Moderne Tailwind CSS Styling

### 🔄 In Entwicklung

- [ ] Finanzierungsrechner (Annuität, Tilgungsplan)
- [ ] Smart-Home-Optimierung (Große Verbraucher)
- [ ] Szenario-Management (Speichern, Laden, Vergleichen)
- [ ] PLZ-API-Integration (Standortspezifischer Ertrag)
- [ ] Settings-Tab (Presets konfigurierbar)
- [ ] LocalStorage-Persistierung

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3
- **Charts**: Recharts 2
- **Icons**: Lucide React
- **Package Manager**: npm

## Projektstruktur

```
src/
├── components/
│   ├── ui/              # Basis-Komponenten (Button, Input, Card, etc.)
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   ├── Toggle.tsx
│   │   └── Accordion.tsx
│   ├── inputs/          # Spezial-Inputs
│   │   ├── InfoIcon.tsx
│   │   └── NumberInput.tsx
│   └── tabs/            # Tab-Container
│       ├── RechnerTab.tsx
│       └── rechner/
│           ├── SimpleMode.tsx
│           ├── ExpertMode.tsx
│           └── ResultsPanel.tsx
├── hooks/               # Custom React Hooks (TBD)
├── utils/
│   ├── constants.ts     # Presets, Faktoren, Defaults
│   ├── formulas.ts      # Berechnungslogik
│   └── validation.ts    # Input-Validierung
├── types/
│   └── index.ts         # TypeScript Interfaces
├── App.tsx
├── main.tsx
└── index.css
```

## Installation

```bash
# Dependencies installieren
npm install

# Development Server starten
npm run dev

# Production Build
npm run build

# Build Preview
npm run preview
```

## Verwendung

### Simple Mode

1. Optional: PLZ eingeben für standortspezifischen Ertrag
2. Anlagengröße wählen (Klein/Mittel/Groß)
3. Speicher Ja/Nein
4. Jahresverbrauch wählen (Niedrig/Mittel/Hoch)
5. Optional: Finanzierung aktivieren
6. **Berechnen** klicken

### Expert Mode

1. Toggle auf "Expert Mode" umschalten
2. Alle Parameter-Gruppen anpassen:
   - **Standort & Dach**: PLZ, Ausrichtung, Neigung, Verschattung
   - **PV-Generator**: Anzahl Module, Leistung/Modul
   - **Speicher**: Kapazität, Kosten
   - **Verbrauch & Profil**: Jahresverbrauch, Homeoffice, Großverbraucher
   - **Preise & Vergütung**: Strompreis, Eskalation, Einspeisevergütung
   - **Kosten**: CAPEX, OPEX, Wartung, Versicherung
3. **Berechnen** klicken

## Berechnungslogik

Die Berechnungen basieren auf der PRD v2.0 Spezifikation:

### Anlagenleistung
```
kWp = Anzahl_Module × Leistung_je_Modul_Wp / 1000
```

### Spezifischer Ertrag
```
Ertrag = Ertrag_base × Faktor_Ausrichtung × Faktor_Neigung × (1 − Verschattung)
```

### Eigenverbrauchsquote (EVQ)
```
EVQ = f(PV_kWh, Verbrauch, Profil, Speicher, Smart_Home)
```

Details siehe `src/utils/formulas.ts`

## Konfiguration

### Defaults anpassen

Alle Defaults und Presets können in `src/utils/constants.ts` angepasst werden:

- Simple Mode Presets (Anlagengröße, Verbrauch)
- Korrekturfaktoren (Ausrichtung, Neigung, Verschattung)
- Technische Defaults (Degradation, PR, Diskontsatz, etc.)
- Kosten-Defaults (CAPEX/kWp, Speicherkosten, etc.)

### Info-Texte

Info-Texte für Tooltips in `INFO_TEXTS` Objekt in `constants.ts`.

## Roadmap

### v1.1 (Next)
- [ ] Finanzierungsrechner implementieren
- [ ] Smart-Home-Module (Große Verbraucher)
- [ ] PLZ-API-Integration
- [ ] Szenario-Management (LocalStorage)

### v1.2
- [ ] Settings-Tab (Presets editierbar)
- [ ] Export-Funktion (PDF, CSV)
- [ ] Batteriespeicher-Detailsimulation

### v2.0
- [ ] Backend-Integration
- [ ] User-Accounts
- [ ] Dynamische Stromtarife
- [ ] Multi-Language Support

## Entwicklung

### Code-Stil

- **TypeScript**: Strict mode aktiviert
- **Komponenten**: Funktionale Komponenten mit Hooks
- **Naming**:
  - Komponenten: PascalCase
  - Functions/Variables: camelCase
  - Constants: UPPER_SNAKE_CASE
- **Imports**: Absolute Pfade für bessere Lesbarkeit

### Testing

```bash
# TypeScript Type-Checking
npm run build

# Linting (wenn konfiguriert)
npm run lint
```

## Lizenz

Dieses Projekt ist für interne Verwendung bestimmt.

## Kontakt

Bei Fragen oder Problemen bitte ein Issue erstellen.

---

**Version**: 2.0.0
**Status**: In Entwicklung
**Letztes Update**: Januar 2026
