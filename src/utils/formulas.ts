/**
 * Core calculation formulas for PV amortization
 * Based on PRD Section 8: Calculation Logic
 */

import type {
  ExpertInputs,
  CalculationResults,
  YearlyData,
  GrossVerbraucher,
  HomeOfficeLevel,
  FinancingInputs,
  FinancingResults,
  TilgungsZeile,
} from '../types';
import {
  KORREKTURFAKTOREN,
  TECHNISCHE_DEFAULTS,
  HOMEOFFICE_FAKTOREN,
  OPTIMIERUNGS_FAKTOR,
  EIGENVERBRAUCH_BASELINE,
  EIGENVERBRAUCH_MAX,
  FALLBACK_SPEZIFISCHER_ERTRAG,
  CAPEX_PRO_KWP_OHNE_SPEICHER,
  CAPEX_PRO_KWP_MIT_SPEICHER,
  SPEICHER_KOSTEN_PRO_KWH,
  OPEX_PROZENT_VON_CAPEX,
} from './constants';
import { clamp } from './validation';

// ===== 8.A.1 ANLAGENLEISTUNG =====

export function berechneKWp(anzahlModule: number, wpProModul: number, dachflaeche?: number): number {
  if (dachflaeche && dachflaeche > 0) {
    // Fallback: Use roof area (200 Wp/m²)
    return (dachflaeche * 200) / 1000;
  }
  return (anzahlModule * wpProModul) / 1000;
}

// ===== 8.A.2 SPEZIFISCHER ERTRAG =====

function getTiltFactor(neigung: number): number {
  if (neigung >= 0 && neigung <= 10) return KORREKTURFAKTOREN.neigung['0-10'];
  if (neigung > 10 && neigung <= 30) return KORREKTURFAKTOREN.neigung['10-30'];
  if (neigung > 30 && neigung <= 45) return KORREKTURFAKTOREN.neigung['30-45'];
  return KORREKTURFAKTOREN.neigung['>45'];
}

export function berechneSpezifischenErtrag(
  baseErtrag: number,
  ausrichtung: string,
  neigung: number,
  verschattung: string
): number {
  const ausrichtungsFaktor = KORREKTURFAKTOREN.ausrichtung[ausrichtung as keyof typeof KORREKTURFAKTOREN.ausrichtung] || 1.0;
  const neigungsFaktor = getTiltFactor(neigung);
  const verschattungsAbschlag = KORREKTURFAKTOREN.verschattung[verschattung as keyof typeof KORREKTURFAKTOREN.verschattung] || 0;

  return baseErtrag * ausrichtungsFaktor * neigungsFaktor * (1 - verschattungsAbschlag);
}

// ===== 8.A.3 JAHRESERTRAG MIT DEGRADATION =====

export function berechnePVErtragJahr(
  kWp: number,
  spezifischerErtrag: number,
  jahr: number,
  performanceRatio: number = TECHNISCHE_DEFAULTS.performanceRatio,
  degradation: number = TECHNISCHE_DEFAULTS.degradationProJahr
): number {
  return kWp * spezifischerErtrag * performanceRatio * Math.pow(1 - degradation, jahr - 1);
}

// ===== 8.B SMART HOME / GROSSE VERBRAUCHER =====

export function berechneSmartHomeBonus(
  verbraucher: GrossVerbraucher[]
): number {
  let bonusKwh = 0;

  for (const v of verbraucher) {
    const verbrauchJahr = v.kwhProNutzung * v.nutzungenProWoche * 52;
    const optFaktor = OPTIMIERUNGS_FAKTOR[v.optimierung];

    const evOptimiert = Math.min(
      EIGENVERBRAUCH_BASELINE + optFaktor * (EIGENVERBRAUCH_MAX - EIGENVERBRAUCH_BASELINE),
      EIGENVERBRAUCH_MAX
    );

    const delta = verbrauchJahr * (evOptimiert - EIGENVERBRAUCH_BASELINE);
    bonusKwh += delta;
  }

  return bonusKwh;
}

// ===== 8.A.4 EIGENVERBRAUCHSQUOTE =====

export function berechneEVQ(
  pvKwhJahr: number,
  jahresverbrauch: number,
  homeoffice: HomeOfficeLevel,
  grossverbraucher: GrossVerbraucher[],
  speicherKapazitaet: number,
  kWp: number
): number {
  // Base EVQ calculation
  const R = pvKwhJahr / jahresverbrauch;
  const evqBasis = clamp(0.2 + 0.25 * (1 / Math.sqrt(Math.max(R, 0.3))), 0.15, 0.6);

  // Add profile factors
  let evqOhneSpeicher = evqBasis;
  evqOhneSpeicher += HOMEOFFICE_FAKTOREN[homeoffice] || 0;

  // Add small bonus for appliances (simplified)
  evqOhneSpeicher += grossverbraucher.length * 0.01;

  evqOhneSpeicher = clamp(evqOhneSpeicher, 0.1, 0.75);

  // Storage uplift (8.A.5)
  let evqMitSpeicher = evqOhneSpeicher;
  if (speicherKapazitaet > 0) {
    const speicherRelativ = speicherKapazitaet / kWp;
    const upliftBrutto = clamp(
      0.08 + 0.18 * Math.tanh(speicherRelativ - 0.5),
      0.0,
      0.3
    );
    const upliftNetto = upliftBrutto * TECHNISCHE_DEFAULTS.speicherRoundtripEffizienz;
    evqMitSpeicher = clamp(evqOhneSpeicher + upliftNetto, 0.1, 0.85);
  }

  // Smart home bonus
  const smartHomeBonus = berechneSmartHomeBonus(grossverbraucher);
  const evqSmartHome = Math.min(evqMitSpeicher + smartHomeBonus / pvKwhJahr, 0.85);

  return evqSmartHome;
}

// ===== 8.A.6 KWH-AUFTEILUNG =====

export function berechneKwhAufteilung(pvKwh: number, evq: number, verbrauch: number) {
  const eigenverbrauch = Math.min(pvKwh * evq, verbrauch);
  const einspeisung = Math.max(pvKwh - eigenverbrauch, 0);
  return { eigenverbrauch, einspeisung };
}

// ===== AUTARKIEGRAD =====

export function berechneAutarkie(eigenverbrauch: number, jahresverbrauch: number): number {
  return Math.min((eigenverbrauch / jahresverbrauch) * 100, 100);
}

// ===== AUTO-CALCULATION OF COSTS =====

export function berechneAutoCapex(kWp: number, speicherKapazitaet: number): number {
  if (speicherKapazitaet > 0) {
    const systemKosten = kWp * CAPEX_PRO_KWP_MIT_SPEICHER;
    const speicherKosten = speicherKapazitaet * SPEICHER_KOSTEN_PRO_KWH;
    return systemKosten + speicherKosten;
  }
  return kWp * CAPEX_PRO_KWP_OHNE_SPEICHER;
}

export function berechneAutoOpex(capex: number): number {
  return capex * OPEX_PROZENT_VON_CAPEX;
}

// ===== 8.C FINANZIERUNG / ANNUITÄT =====

export function berechneAnnuitaet(
  kreditbetrag: number,
  zinssatz: number,
  laufzeit: number
): number {
  if (zinssatz === 0) return kreditbetrag / laufzeit;

  const i = zinssatz;
  const n = laufzeit;

  return (kreditbetrag * (i * Math.pow(1 + i, n))) / (Math.pow(1 + i, n) - 1);
}

export function erstelleTilgungsplan(
  kreditbetrag: number,
  zinssatz: number,
  laufzeit: number
): TilgungsZeile[] {
  const annuitaet = berechneAnnuitaet(kreditbetrag, zinssatz, laufzeit);
  const plan: TilgungsZeile[] = [];
  let restschuld = kreditbetrag;

  for (let jahr = 1; jahr <= laufzeit; jahr++) {
    const zins = restschuld * zinssatz;
    const tilgung = annuitaet - zins;
    const neuRestschuld = Math.max(restschuld - tilgung, 0);

    plan.push({
      jahr,
      restschuldBeginn: restschuld,
      zins,
      tilgung,
      annuitaet,
      restschuldEnde: neuRestschuld,
    });

    restschuld = neuRestschuld;
  }

  return plan;
}

export function berechneFinanzierung(
  gesamtkosten: number,
  financing: FinancingInputs
): FinancingResults {
  const kreditbetrag = gesamtkosten - financing.eigenkapital;
  const annuitaet = berechneAnnuitaet(kreditbetrag, financing.zinssatz, financing.laufzeit);
  const tilgungsplan = erstelleTilgungsplan(kreditbetrag, financing.zinssatz, financing.laufzeit);
  const gesamtzinsen = annuitaet * financing.laufzeit - kreditbetrag;

  return {
    annuitaet,
    annuitaetMonatlich: annuitaet / 12,
    gesamtzinsen,
    effektivzins: financing.zinssatz, // Simplified (no fees)
    tilgungsplan,
  };
}

// ===== 8.A.7 CASHFLOW & YEARLY DATA =====

export function berechneJahresuebersicht(
  inputs: ExpertInputs,
  kWp: number,
  spezifischerErtrag: number,
  evq: number,
  financingResults: FinancingResults | null
): YearlyData[] {
  const jahre: YearlyData[] = [];
  const zeitraum = TECHNISCHE_DEFAULTS.betrachtungszeitraum;
  let kumuliert = 0;

  // Year 0 (initial investment)
  const capex = inputs.costs.capex > 0 ? inputs.costs.capex : berechneAutoCapex(kWp, inputs.storage.kapazitaet);
  const initialCashflow = financingResults
    ? -capex + (capex - inputs.financing.eigenkapital) // Get loan
    : -capex; // Full payment

  kumuliert = initialCashflow;

  jahre.push({
    jahr: 0,
    pvKwh: 0,
    eigenverbrauchKwh: 0,
    einspeisungKwh: 0,
    ersparnis: 0,
    einnahmen: 0,
    kosten: 0,
    cashflow: initialCashflow,
    kumuliertCashflow: kumuliert,
    restschuld: financingResults ? capex - inputs.financing.eigenkapital : 0,
  });

  // Years 1 to N
  for (let jahr = 1; jahr <= zeitraum; jahr++) {
    // PV generation with degradation
    const pvKwh = berechnePVErtragJahr(kWp, spezifischerErtrag, jahr);

    // Consumption split
    const verbrauch = inputs.consumption.jahresverbrauch;
    const { eigenverbrauch, einspeisung } = berechneKwhAufteilung(pvKwh, evq, verbrauch);

    // Prices (with escalation)
    const strompreis = inputs.prices.strompreis * Math.pow(1 + inputs.prices.strompreisEskalation, jahr - 1);
    const verguetung = inputs.prices.einspeiseverguetung;

    // Revenues
    const ersparnis = eigenverbrauch * strompreis;
    const einnahmen = einspeisung * verguetung;

    // Costs
    const opex = inputs.costs.opex > 0 ? inputs.costs.opex : berechneAutoOpex(capex);
    const wartung = inputs.costs.wartung;
    const versicherung = inputs.costs.versicherung;
    const eskalation = inputs.prices.strompreisEskalation; // Same escalation

    const laufendeKosten = (opex + wartung + versicherung) * Math.pow(1 + eskalation, jahr - 1);

    // Inverter replacement
    const wrTausch = jahr === TECHNISCHE_DEFAULTS.wrTauschJahr ? kWp * TECHNISCHE_DEFAULTS.wrKostenProKWp : 0;

    // Financing annuity
    const annuitaet =
      financingResults && jahr <= inputs.financing.laufzeit ? financingResults.annuitaet : 0;

    // Cashflow
    const cashflow = ersparnis + einnahmen - laufendeKosten - wrTausch - annuitaet;
    kumuliert += cashflow;

    // Remaining debt
    const restschuld = financingResults && jahr <= inputs.financing.laufzeit
      ? financingResults.tilgungsplan[jahr - 1].restschuldEnde
      : 0;

    jahre.push({
      jahr,
      pvKwh,
      eigenverbrauchKwh: eigenverbrauch,
      einspeisungKwh: einspeisung,
      ersparnis,
      einnahmen,
      kosten: laufendeKosten + wrTausch,
      cashflow,
      kumuliertCashflow: kumuliert,
      restschuld,
    });
  }

  return jahre;
}

// ===== 8.A.8 KENNZAHLEN =====

export function berechneAmortisation(jahresuebersicht: YearlyData[]): number {
  for (let i = 1; i < jahresuebersicht.length; i++) {
    const prev = jahresuebersicht[i - 1];
    const curr = jahresuebersicht[i];

    if (prev.kumuliertCashflow < 0 && curr.kumuliertCashflow >= 0) {
      // Linear interpolation
      const delta = curr.kumuliertCashflow - prev.kumuliertCashflow;
      const fraction = Math.abs(prev.kumuliertCashflow) / delta;
      return prev.jahr + fraction;
    }
  }

  // Not amortized within timeframe
  return jahresuebersicht[jahresuebersicht.length - 1].jahr;
}

export function berechneNPV(
  jahresuebersicht: YearlyData[],
  diskontsatz: number = TECHNISCHE_DEFAULTS.diskontsatz
): number {
  let npv = 0;
  for (const jahr of jahresuebersicht) {
    npv += jahr.cashflow / Math.pow(1 + diskontsatz, jahr.jahr);
  }
  return npv;
}

export function berechneIRR(jahresuebersicht: YearlyData[]): number {
  // Bisection method for IRR calculation
  let low = -0.99;
  let high = 1.0;
  const tolerance = 0.0001;
  const maxIterations = 100;

  function calculateNPV(rate: number): number {
    let sum = 0;
    for (const jahr of jahresuebersicht) {
      sum += jahr.cashflow / Math.pow(1 + rate, jahr.jahr);
    }
    return sum;
  }

  for (let i = 0; i < maxIterations; i++) {
    const mid = (low + high) / 2;
    const npv = calculateNPV(mid);

    if (Math.abs(npv) < tolerance) {
      return mid * 100; // Return as percentage
    }

    if (npv > 0) {
      low = mid;
    } else {
      high = mid;
    }
  }

  return ((low + high) / 2) * 100;
}

// ===== MAIN CALCULATION FUNCTION =====

export function berechneAmortisationsrechner(
  inputs: ExpertInputs,
  spezifischerErtragBase: number = FALLBACK_SPEZIFISCHER_ERTRAG
): CalculationResults {
  // Calculate kWp
  const kWp = berechneKWp(
    inputs.generator.anzahlModule,
    inputs.generator.leistungProModul,
    inputs.generator.dachflaeche
  );

  // Calculate specific yield
  const spezifischerErtrag = berechneSpezifischenErtrag(
    spezifischerErtragBase,
    inputs.location.ausrichtung,
    inputs.location.neigung,
    inputs.location.verschattung
  );

  // First year PV generation
  const pvKwh1 = berechnePVErtragJahr(kWp, spezifischerErtrag, 1);

  // Calculate EVQ
  const evq = berechneEVQ(
    pvKwh1,
    inputs.consumption.jahresverbrauch,
    inputs.consumption.homeoffice,
    inputs.consumption.grossverbraucher,
    inputs.storage.kapazitaet,
    kWp
  );

  // Financing
  const capex = inputs.costs.capex > 0 ? inputs.costs.capex : berechneAutoCapex(kWp, inputs.storage.kapazitaet);
  const financingResults = inputs.financing.aktiv
    ? berechneFinanzierung(capex, inputs.financing)
    : null;

  // Yearly data
  const jahresuebersicht = berechneJahresuebersicht(inputs, kWp, spezifischerErtrag, evq, financingResults);

  // KPIs
  const amortisationszeit = berechneAmortisation(jahresuebersicht);
  const npv = berechneNPV(jahresuebersicht);
  const irr = berechneIRR(jahresuebersicht);

  // Secondary KPIs
  const eigenverbrauchsquote = evq * 100;
  const autarkiegrad = berechneAutarkie(
    jahresuebersicht[1].eigenverbrauchKwh,
    inputs.consumption.jahresverbrauch
  );

  const durchschnittErsparnis =
    jahresuebersicht.slice(1).reduce((sum, j) => sum + j.ersparnis + j.einnahmen, 0) /
    (jahresuebersicht.length - 1);

  const gesamtertrag = jahresuebersicht.slice(1).reduce((sum, j) => sum + j.pvKwh, 0);

  // CO2 savings (0.485 kg CO2 per kWh in Germany)
  const co2Einsparung = (gesamtertrag * 0.485) / 1000; // tons

  return {
    amortisationszeit,
    npv,
    irr,
    eigenverbrauchsquote,
    autarkiegrad,
    durchschnittErsparnis,
    gesamtertrag,
    co2Einsparung,
    jahresuebersicht,
    kWp,
    spezifischerErtrag,
  };
}
