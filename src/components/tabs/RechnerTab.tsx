import React, { useState } from 'react';
import type { CalculationMode, SimpleInputs, ExpertInputs, CalculationResults, FinancingResults } from '../../types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Toggle } from '../ui/Toggle';
import { SimpleMode } from './rechner/SimpleMode';
import { ExpertMode } from './rechner/ExpertMode';
import { ResultsPanel } from './rechner/ResultsPanel';
import { berechneAmortisationsrechner } from '../../utils/formulas';
import { DEFAULT_EXPERT_INPUTS, SIMPLE_MODE_PRESETS, FALLBACK_SPEZIFISCHER_ERTRAG } from '../../utils/constants';

interface RechnerTabProps {
  mode: CalculationMode;
  onModeChange: (mode: CalculationMode) => void;
  simpleInputs: SimpleInputs;
  onSimpleInputsChange: (inputs: SimpleInputs) => void;
  expertInputs: ExpertInputs;
  onExpertInputsChange: (inputs: ExpertInputs) => void;
  results: CalculationResults | null;
  onResultsChange: (results: CalculationResults | null) => void;
  financingResults: FinancingResults | null;
  onFinancingResultsChange: (results: FinancingResults | null) => void;
  onSaveScenario: () => void;
}

export const RechnerTab: React.FC<RechnerTabProps> = ({
  mode,
  onModeChange,
  simpleInputs,
  onSimpleInputsChange,
  expertInputs,
  onExpertInputsChange,
  results,
  onResultsChange,
  financingResults,
  onFinancingResultsChange,
  onSaveScenario,
}) => {
  const [isCalculating, setIsCalculating] = useState(false);

  // Convert simple inputs to expert inputs
  const convertSimpleToExpert = (): ExpertInputs => {
    const preset = SIMPLE_MODE_PRESETS.anlagengroesse[simpleInputs.anlagengroesse];
    const verbrauch = SIMPLE_MODE_PRESETS.jahresverbrauch[simpleInputs.jahresverbrauch];

    const kWp = (preset.anzahlModule * preset.wpProModul) / 1000;
    const speicherKapazitaet = simpleInputs.speicher ? kWp * 0.5 : 0;
    const speicherKosten = simpleInputs.speicher ? speicherKapazitaet * 800 : 0;

    return {
      ...DEFAULT_EXPERT_INPUTS,
      location: {
        ...DEFAULT_EXPERT_INPUTS.location,
        plz: simpleInputs.plz,
      },
      generator: {
        anzahlModule: preset.anzahlModule,
        leistungProModul: preset.wpProModul,
      },
      storage: {
        vorhanden: simpleInputs.speicher,
        kapazitaet: speicherKapazitaet,
        kosten: speicherKosten,
      },
      consumption: {
        ...DEFAULT_EXPERT_INPUTS.consumption,
        jahresverbrauch: verbrauch,
      },
      financing: {
        ...DEFAULT_EXPERT_INPUTS.financing,
        aktiv: simpleInputs.finanzierung,
      },
    };
  };

  const handleCalculate = () => {
    setIsCalculating(true);

    try {
      // Use expert inputs directly or convert from simple mode
      const inputsToUse = mode === 'expert' ? expertInputs : convertSimpleToExpert();

      // Calculate results
      const calculationResults = berechneAmortisationsrechner(
        inputsToUse,
        FALLBACK_SPEZIFISCHER_ERTRAG
      );

      onResultsChange(calculationResults);

      // Calculate financing if enabled
      // This will be implemented when financing results are calculated
      onFinancingResultsChange(null);

    } catch (error) {
      console.error('Calculation error:', error);
      alert('Fehler bei der Berechnung. Bitte überprüfen Sie Ihre Eingaben.');
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Toggle & Save Button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <label className="flex items-center space-x-3">
            <span className="text-sm font-medium text-gray-700">Simple Mode</span>
            <Toggle
              checked={mode === 'expert'}
              onChange={(checked) => onModeChange(checked ? 'expert' : 'simple')}
            />
            <span className="text-sm font-medium text-gray-700">Expert Mode</span>
          </label>
        </div>

        {results && (
          <Button onClick={onSaveScenario} variant="secondary">
            💾 Als Szenario speichern
          </Button>
        )}
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Inputs */}
        <div className="space-y-6">
          <Card title="Eingaben">
            {mode === 'simple' ? (
              <SimpleMode inputs={simpleInputs} onChange={onSimpleInputsChange} />
            ) : (
              <ExpertMode inputs={expertInputs} onChange={onExpertInputsChange} />
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
              <Button
                onClick={handleCalculate}
                disabled={isCalculating}
                className="w-full"
              >
                {isCalculating ? 'Berechne...' : 'Berechnen'}
              </Button>
            </div>
          </Card>
        </div>

        {/* Right: Results */}
        <div className="space-y-6">
          {results ? (
            <ResultsPanel results={results} financingResults={financingResults} />
          ) : (
            <Card>
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg">Geben Sie Ihre Daten ein und klicken Sie auf "Berechnen"</p>
                <p className="text-sm mt-2">Die Ergebnisse werden hier angezeigt</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
