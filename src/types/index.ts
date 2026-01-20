// ===== ENUMS & CONSTANTS =====

export type CalculationMode = 'simple' | 'expert';

export type SimpleSizeOption = 'klein' | 'mittel' | 'gross';
export type SimpleConsumptionOption = 'niedrig' | 'mittel' | 'hoch';

export type Orientation = 'S' | 'SO' | 'SW' | 'O' | 'W' | 'NO' | 'NW' | 'N';
export type TiltOption = '0-10' | '10-30' | '30-45' | '>45';
export type ShadingLevel = 'keine' | 'leicht' | 'mittel' | 'stark';
export type HomeOfficeLevel = 'haeufig' | 'teils' | 'selten';

export type ApplianceType =
  | 'trockner'
  | 'waschmaschine'
  | 'spuelmaschine'
  | 'e-auto'
  | 'e-auto-teil'
  | 'waermepumpe'
  | 'pool'
  | 'sauna';

export type OptimizationLevel = 'nie' | 'manchmal' | 'immer';

// ===== INPUT TYPES =====

export interface SimpleInputs {
  plz: string;
  anlagengroesse: SimpleSizeOption;
  speicher: boolean;
  jahresverbrauch: SimpleConsumptionOption;
  finanzierung: boolean;
}

export interface LocationInputs {
  plz: string;
  ausrichtung: Orientation;
  neigung: number; // degrees
  verschattung: ShadingLevel;
}

export interface PVGeneratorInputs {
  anzahlModule: number;
  leistungProModul: number; // Wp
  dachflaeche?: number; // m² (alternative input)
}

export interface StorageInputs {
  vorhanden: boolean;
  kapazitaet: number; // kWh
  kosten: number; // €
}

export interface ConsumptionInputs {
  jahresverbrauch: number; // kWh
  homeoffice: HomeOfficeLevel;
  grossverbraucher: GrossVerbraucher[];
}

export interface PriceInputs {
  strompreis: number; // €/kWh
  strompreisEskalation: number; // % per year
  einspeiseverguetung: number; // €/kWh
}

export interface CostInputs {
  capex: number; // €
  opex: number; // € or % of CAPEX
  wartung: number; // €/year
  versicherung: number; // €/year
}

export interface FinancingInputs {
  aktiv: boolean;
  eigenkapital: number; // €
  kreditbetrag: number; // € (computed)
  zinssatz: number; // % p.a.
  laufzeit: number; // years
}

export interface ExpertInputs {
  location: LocationInputs;
  generator: PVGeneratorInputs;
  storage: StorageInputs;
  consumption: ConsumptionInputs;
  prices: PriceInputs;
  costs: CostInputs;
  financing: FinancingInputs;
}

// ===== SMART HOME TYPES =====

export interface GrossVerbraucher {
  id: string;
  typ: ApplianceType;
  kwhProNutzung: number;
  nutzungenProWoche: number;
  optimierung: OptimizationLevel;
}

// ===== CALCULATION RESULT TYPES =====

export interface YearlyData {
  jahr: number;
  pvKwh: number;
  eigenverbrauchKwh: number;
  einspeisungKwh: number;
  ersparnis: number; // €
  einnahmen: number; // €
  kosten: number; // € (OPEX + Wartung + Versicherung)
  cashflow: number; // €
  kumuliertCashflow: number; // €
  restschuld?: number; // € (if financing)
}

export interface CalculationResults {
  // Main KPIs
  amortisationszeit: number; // years
  npv: number; // €
  irr: number; // %

  // Secondary KPIs
  eigenverbrauchsquote: number; // %
  autarkiegrad: number; // %
  durchschnittErsparnis: number; // €/year
  gesamtertrag: number; // kWh over N years
  co2Einsparung: number; // tons

  // Yearly breakdown
  jahresuebersicht: YearlyData[];

  // System info
  kWp: number;
  spezifischerErtrag: number; // kWh/kWp
}

// ===== FINANCING CALCULATION TYPES =====

export interface TilgungsZeile {
  jahr: number;
  restschuldBeginn: number; // €
  zins: number; // €
  tilgung: number; // €
  annuitaet: number; // €
  restschuldEnde: number; // €
}

export interface FinancingResults {
  annuitaet: number; // €/year
  annuitaetMonatlich: number; // €/month
  gesamtzinsen: number; // €
  effektivzins: number; // %
  tilgungsplan: TilgungsZeile[];
}

// ===== SCENARIO TYPES =====

export interface Scenario {
  id: string;
  name: string;
  timestamp: number;
  mode: CalculationMode;
  inputs: SimpleInputs | ExpertInputs;
  results: CalculationResults;
  financing?: FinancingResults;
}

// ===== SETTINGS TYPES =====

export interface SimpleModePresets {
  anlagengroesse: Record<SimpleSizeOption, { anzahlModule: number; wpProModul: number }>;
  speicher: {
    ja: { kapazitaetKwh: string; kosten: string }; // 'auto'
    nein: { kapazitaetKwh: number; kosten: number };
  };
  jahresverbrauch: Record<SimpleConsumptionOption, number>;
}

export interface KorrekturfaktorenSettings {
  ausrichtung: Record<Orientation, number>;
  neigung: Record<TiltOption, number>;
  verschattung: Record<ShadingLevel, number>;
}

export interface TechnischeDefaults {
  degradationProJahr: number; // %
  performanceRatio: number; // %
  speicherRoundtripEffizienz: number; // %
  diskontsatz: number; // % for NPV
  betrachtungszeitraum: number; // years
  wrTauschJahr: number;
  wrKostenProKWp: number; // €
}

export interface AppSettings {
  simpleModePresets: SimpleModePresets;
  korrekturfaktoren: KorrekturfaktorenSettings;
  technischeDefaults: TechnischeDefaults;
}

// ===== API TYPES =====

export interface PLZLookupResult {
  plz: string;
  spezifischerErtrag: number; // kWh/kWp
  source: 'api' | 'fallback';
}

// ===== UI STATE TYPES =====

export type TabType = 'rechner' | 'finanzierung' | 'szenarien' | 'settings';

export interface AppState {
  activeTab: TabType;
  calculationMode: CalculationMode;
  simpleInputs: SimpleInputs;
  expertInputs: ExpertInputs;
  currentResults: CalculationResults | null;
  currentFinancing: FinancingResults | null;
  scenarios: Scenario[];
  settings: AppSettings;
}
