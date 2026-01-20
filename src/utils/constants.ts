import type {
  AppSettings,
  SimpleModePresets,
  KorrekturfaktorenSettings,
  TechnischeDefaults,
  ApplianceType,
  OptimizationLevel,
} from '../types';

// ===== SIMPLE MODE PRESETS =====

export const SIMPLE_MODE_PRESETS: SimpleModePresets = {
  anlagengroesse: {
    klein: { anzahlModule: 12, wpProModul: 420 }, // ~5 kWp
    mittel: { anzahlModule: 24, wpProModul: 420 }, // ~10 kWp
    gross: { anzahlModule: 36, wpProModul: 420 }, // ~15 kWp
  },
  speicher: {
    ja: { kapazitaetKwh: 'auto', kosten: 'auto' }, // Auto = 0.5 × kWp
    nein: { kapazitaetKwh: 0, kosten: 0 },
  },
  jahresverbrauch: {
    niedrig: 2500,
    mittel: 3500,
    hoch: 5000,
  },
};

// ===== KORREKTURFAKTOREN =====

export const KORREKTURFAKTOREN: KorrekturfaktorenSettings = {
  ausrichtung: {
    S: 1.0,
    SO: 0.95,
    SW: 0.95,
    O: 0.85,
    W: 0.85,
    NO: 0.7,
    NW: 0.7,
    N: 0.55,
  },
  neigung: {
    '0-10': 0.93,
    '10-30': 1.0,
    '30-45': 0.97,
    '>45': 0.9,
  },
  verschattung: {
    keine: 0.0,
    leicht: 0.05,
    mittel: 0.15,
    stark: 0.3,
  },
};

// ===== TECHNISCHE DEFAULTS =====

export const TECHNISCHE_DEFAULTS: TechnischeDefaults = {
  degradationProJahr: 0.006, // 0.6%
  performanceRatio: 0.8, // 80%
  speicherRoundtripEffizienz: 0.9, // 90%
  diskontsatz: 0.04, // 4%
  betrachtungszeitraum: 25, // years
  wrTauschJahr: 12,
  wrKostenProKWp: 100, // €
};

// ===== DEFAULT APP SETTINGS =====

export const DEFAULT_SETTINGS: AppSettings = {
  simpleModePresets: SIMPLE_MODE_PRESETS,
  korrekturfaktoren: KORREKTURFAKTOREN,
  technischeDefaults: TECHNISCHE_DEFAULTS,
};

// ===== APPLIANCE PRESETS =====

export const VERBRAUCHER_PRESETS: Record<
  ApplianceType,
  { kwh: number; label: string; typicalWeekly: number }
> = {
  trockner: { kwh: 3.0, label: 'Wäschetrockner', typicalWeekly: 4 },
  waschmaschine: { kwh: 1.5, label: 'Waschmaschine', typicalWeekly: 5 },
  spuelmaschine: { kwh: 1.2, label: 'Geschirrspüler', typicalWeekly: 6 },
  'e-auto': { kwh: 40.0, label: 'E-Auto (Vollladung)', typicalWeekly: 2 },
  'e-auto-teil': { kwh: 15.0, label: 'E-Auto (Teilladung)', typicalWeekly: 4 },
  waermepumpe: { kwh: 8.0, label: 'Wärmepumpe (Tagbetrieb)', typicalWeekly: 7 },
  pool: { kwh: 5.0, label: 'Pool-Pumpe', typicalWeekly: 7 },
  sauna: { kwh: 6.0, label: 'Sauna', typicalWeekly: 2 },
};

// ===== SMART HOME OPTIMIZATION FACTORS =====

export const OPTIMIERUNGS_FAKTOR: Record<OptimizationLevel, number> = {
  nie: 0.0,
  manchmal: 0.5,
  immer: 0.9,
};

export const EIGENVERBRAUCH_BASELINE = 0.3; // 30% baseline
export const EIGENVERBRAUCH_MAX = 0.8; // 80% max with full optimization

// ===== DEFAULT VALUES FOR INPUTS =====

export const DEFAULT_SIMPLE_INPUTS = {
  plz: '',
  anlagengroesse: 'mittel' as const,
  speicher: false,
  jahresverbrauch: 'mittel' as const,
  finanzierung: false,
};

export const DEFAULT_EXPERT_INPUTS = {
  location: {
    plz: '',
    ausrichtung: 'S' as const,
    neigung: 30,
    verschattung: 'leicht' as const,
  },
  generator: {
    anzahlModule: 24,
    leistungProModul: 420,
    dachflaeche: undefined,
  },
  storage: {
    vorhanden: false,
    kapazitaet: 5,
    kosten: 4000,
  },
  consumption: {
    jahresverbrauch: 3500,
    homeoffice: 'teils' as const,
    grossverbraucher: [],
  },
  prices: {
    strompreis: 0.35,
    strompreisEskalation: 0.02,
    einspeiseverguetung: 0.08,
  },
  costs: {
    capex: 0, // auto-calculated
    opex: 0, // auto-calculated
    wartung: 150,
    versicherung: 80,
  },
  financing: {
    aktiv: false,
    eigenkapital: 3000,
    kreditbetrag: 0, // computed
    zinssatz: 0.035,
    laufzeit: 10,
  },
};

// ===== PLZ/LOCATION DEFAULTS =====

export const FALLBACK_SPEZIFISCHER_ERTRAG = 1000; // kWh/kWp for Germany average

// ===== PROFILE FACTORS (for EVQ calculation) =====

export const HOMEOFFICE_FAKTOREN = {
  haeufig: 0.05,
  teils: 0.0,
  selten: -0.03,
};

// ===== COST DEFAULTS =====

export const CAPEX_PRO_KWP_OHNE_SPEICHER = 1400; // €/kWp
export const CAPEX_PRO_KWP_MIT_SPEICHER = 1200; // €/kWp (system cheaper, but storage adds cost)
export const SPEICHER_KOSTEN_PRO_KWH = 800; // €/kWh
export const OPEX_PROZENT_VON_CAPEX = 0.015; // 1.5%

// ===== INFO TEXTS FOR UI =====

export const INFO_TEXTS = {
  plz: 'Aus der PLZ wird der standorttypische Solarertrag (kWh/kWp) abgeleitet. Ohne Eingabe: Deutschland-Mittelwert (1.000 kWh/kWp).',
  ausrichtung:
    'Südausrichtung (S) liefert den höchsten Ertrag. Ost/West-Dächer können dennoch wirtschaftlich sein, besonders bei hohem Eigenverbrauch.',
  neigung:
    'Optimale Neigung in Deutschland: 30-35°. Flachdächer (0-10°) haben ~7% weniger Ertrag.',
  verschattung:
    'Selbst leichte Verschattung (z.B. durch Bäume am Morgen) reduziert den Ertrag um ~5%. Bei starker Verschattung bis zu 30%.',
  anzahlModule: 'Typische Hausanlage: 10-30 Module. Mehr Module = mehr Leistung, aber auch höhere Investition.',
  leistungProModul: 'Moderne Module haben 400-450 Wp. Ältere Modelle oder Budget-Module: 350-400 Wp.',
  speicherKapazitaet:
    'Faustformel: 1 kWh Speicher pro kWp Anlagenleistung. Bei hohem Abendverbrauch etwas mehr.',
  strompreisEskalation:
    'Historisch stieg der Strompreis um 2-4% pro Jahr. Konservative Annahme: 2%.',
  opex: 'Laufende Betriebskosten: Zählergebühr, kleinere Reparaturen. Faustformel: 1-2% der Investition pro Jahr.',
  wartung:
    'Jährliche Wartung durch Fachbetrieb: Sichtprüfung, Reinigung, Anlagencheck. Optional, aber empfohlen.',
  versicherung:
    'PV-Versicherung deckt Schäden durch Sturm, Hagel, Diebstahl. Typisch: 50-150 €/Jahr je nach Anlagengröße.',
};
