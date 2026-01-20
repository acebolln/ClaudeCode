import React from 'react';
import type { ExpertInputs } from '../../../types';
import { Accordion } from '../../ui/Accordion';
import { NumberInput } from '../../inputs/NumberInput';
import { Select } from '../../ui/Select';
import { Toggle } from '../../ui/Toggle';
import { INFO_TEXTS } from '../../../utils/constants';

interface ExpertModeProps {
  inputs: ExpertInputs;
  onChange: (inputs: ExpertInputs) => void;
}

export const ExpertMode: React.FC<ExpertModeProps> = ({ inputs, onChange }) => {
  const updateLocation = <K extends keyof typeof inputs.location>(
    key: K,
    value: typeof inputs.location[K]
  ) => {
    onChange({ ...inputs, location: { ...inputs.location, [key]: value } });
  };

  const updateGenerator = <K extends keyof typeof inputs.generator>(
    key: K,
    value: typeof inputs.generator[K]
  ) => {
    onChange({ ...inputs, generator: { ...inputs.generator, [key]: value } });
  };

  const updateStorage = <K extends keyof typeof inputs.storage>(
    key: K,
    value: typeof inputs.storage[K]
  ) => {
    onChange({ ...inputs, storage: { ...inputs.storage, [key]: value } });
  };

  const updateConsumption = <K extends keyof typeof inputs.consumption>(
    key: K,
    value: typeof inputs.consumption[K]
  ) => {
    onChange({ ...inputs, consumption: { ...inputs.consumption, [key]: value } });
  };

  const updatePrices = <K extends keyof typeof inputs.prices>(
    key: K,
    value: typeof inputs.prices[K]
  ) => {
    onChange({ ...inputs, prices: { ...inputs.prices, [key]: value } });
  };

  const updateCosts = <K extends keyof typeof inputs.costs>(
    key: K,
    value: typeof inputs.costs[K]
  ) => {
    onChange({ ...inputs, costs: { ...inputs.costs, [key]: value } });
  };

  const updateFinancing = <K extends keyof typeof inputs.financing>(
    key: K,
    value: typeof inputs.financing[K]
  ) => {
    onChange({ ...inputs, financing: { ...inputs.financing, [key]: value } });
  };

  return (
    <div className="space-y-4">
      {/* Standort & Dach */}
      <Accordion title="Standort & Dach" defaultOpen>
        <div className="space-y-4">
          <NumberInput
            label="PLZ"
            value={inputs.location.plz ? parseInt(inputs.location.plz) : 0}
            onChange={(value) => updateLocation('plz', value.toString())}
            info={INFO_TEXTS.plz}
          />

          <Select
            label="Ausrichtung"
            value={inputs.location.ausrichtung}
            onChange={(value) => updateLocation('ausrichtung', value as any)}
            options={[
              { value: 'S', label: 'Süd (S)' },
              { value: 'SO', label: 'Südost (SO)' },
              { value: 'SW', label: 'Südwest (SW)' },
              { value: 'O', label: 'Ost (O)' },
              { value: 'W', label: 'West (W)' },
              { value: 'NO', label: 'Nordost (NO)' },
              { value: 'NW', label: 'Nordwest (NW)' },
              { value: 'N', label: 'Nord (N)' },
            ]}
          />

          <NumberInput
            label="Neigung"
            value={inputs.location.neigung}
            onChange={(value) => updateLocation('neigung', value)}
            min={0}
            max={90}
            suffix="°"
            info={INFO_TEXTS.neigung}
          />

          <Select
            label="Verschattung"
            value={inputs.location.verschattung}
            onChange={(value) => updateLocation('verschattung', value as any)}
            options={[
              { value: 'keine', label: 'Keine' },
              { value: 'leicht', label: 'Leicht (~5%)' },
              { value: 'mittel', label: 'Mittel (~15%)' },
              { value: 'stark', label: 'Stark (~30%)' },
            ]}
          />
        </div>
      </Accordion>

      {/* PV-Generator */}
      <Accordion title="PV-Generator" defaultOpen>
        <div className="space-y-4">
          <NumberInput
            label="Anzahl Module"
            value={inputs.generator.anzahlModule}
            onChange={(value) => updateGenerator('anzahlModule', value)}
            min={1}
            info={INFO_TEXTS.anzahlModule}
          />

          <NumberInput
            label="Leistung pro Modul"
            value={inputs.generator.leistungProModul}
            onChange={(value) => updateGenerator('leistungProModul', value)}
            min={100}
            max={600}
            suffix="Wp"
            info={INFO_TEXTS.leistungProModul}
          />

          <div className="text-sm text-gray-600 p-3 bg-gray-50 rounded">
            Gesamt: {((inputs.generator.anzahlModule * inputs.generator.leistungProModul) / 1000).toFixed(2)} kWp
          </div>
        </div>
      </Accordion>

      {/* Speicher */}
      <Accordion title="Speicher">
        <div className="space-y-4">
          <Toggle
            label="Batteriespeicher vorhanden"
            checked={inputs.storage.vorhanden}
            onChange={(checked) => updateStorage('vorhanden', checked)}
          />

          {inputs.storage.vorhanden && (
            <>
              <NumberInput
                label="Nutzbare Kapazität"
                value={inputs.storage.kapazitaet}
                onChange={(value) => updateStorage('kapazitaet', value)}
                min={1}
                max={50}
                suffix="kWh"
                info={INFO_TEXTS.speicherKapazitaet}
              />

              <NumberInput
                label="Speicherkosten"
                value={inputs.storage.kosten}
                onChange={(value) => updateStorage('kosten', value)}
                min={0}
                suffix="€"
              />
            </>
          )}
        </div>
      </Accordion>

      {/* Verbrauch & Profil */}
      <Accordion title="Verbrauch & Profil">
        <div className="space-y-4">
          <NumberInput
            label="Jahresverbrauch"
            value={inputs.consumption.jahresverbrauch}
            onChange={(value) => updateConsumption('jahresverbrauch', value)}
            min={500}
            max={20000}
            suffix="kWh"
          />

          <Select
            label="Homeoffice"
            value={inputs.consumption.homeoffice}
            onChange={(value) => updateConsumption('homeoffice', value as any)}
            options={[
              { value: 'haeufig', label: 'Häufig (meist zu Hause)' },
              { value: 'teils', label: 'Teilweise' },
              { value: 'selten', label: 'Selten (meist außer Haus)' },
            ]}
          />
        </div>
      </Accordion>

      {/* Preise & Vergütung */}
      <Accordion title="Preise & Vergütung">
        <div className="space-y-4">
          <NumberInput
            label="Strompreis"
            value={inputs.prices.strompreis}
            onChange={(value) => updatePrices('strompreis', value)}
            min={0}
            max={1}
            step={0.01}
            suffix="€/kWh"
          />

          <NumberInput
            label="Strompreis-Eskalation"
            value={inputs.prices.strompreisEskalation * 100}
            onChange={(value) => updatePrices('strompreisEskalation', value / 100)}
            min={0}
            max={10}
            step={0.1}
            suffix="%/Jahr"
            info={INFO_TEXTS.strompreisEskalation}
          />

          <NumberInput
            label="Einspeisevergütung"
            value={inputs.prices.einspeiseverguetung}
            onChange={(value) => updatePrices('einspeiseverguetung', value)}
            min={0}
            max={0.5}
            step={0.01}
            suffix="€/kWh"
          />
        </div>
      </Accordion>

      {/* Kosten */}
      <Accordion title="Kosten">
        <div className="space-y-4">
          <div>
            <NumberInput
              label="CAPEX (Investitionskosten)"
              value={inputs.costs.capex}
              onChange={(value) => updateCosts('capex', value)}
              min={0}
              suffix="€"
            />
            <p className="text-xs text-gray-500 mt-1">0 = Automatische Berechnung</p>
          </div>

          <div>
            <NumberInput
              label="OPEX (Betriebskosten/Jahr)"
              value={inputs.costs.opex}
              onChange={(value) => updateCosts('opex', value)}
              min={0}
              suffix="€"
              info={INFO_TEXTS.opex}
            />
            <p className="text-xs text-gray-500 mt-1">0 = Automatische Berechnung (1,5% von CAPEX)</p>
          </div>

          <NumberInput
            label="Wartung/Jahr"
            value={inputs.costs.wartung}
            onChange={(value) => updateCosts('wartung', value)}
            min={0}
            suffix="€"
            info={INFO_TEXTS.wartung}
          />

          <NumberInput
            label="Versicherung/Jahr"
            value={inputs.costs.versicherung}
            onChange={(value) => updateCosts('versicherung', value)}
            min={0}
            suffix="€"
            info={INFO_TEXTS.versicherung}
          />
        </div>
      </Accordion>

      {/* Finanzierung */}
      <Accordion title="Finanzierung">
        <div className="space-y-4">
          <Toggle
            label="Finanzierung verwenden"
            checked={inputs.financing.aktiv}
            onChange={(checked) => updateFinancing('aktiv', checked)}
          />

          {inputs.financing.aktiv && (
            <p className="text-sm text-gray-600">
              → Wechseln Sie zum Tab "Finanzierung" um Details zu konfigurieren
            </p>
          )}
        </div>
      </Accordion>
    </div>
  );
};
