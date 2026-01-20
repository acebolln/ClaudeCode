import React from 'react';
import type { SimpleInputs } from '../../../types';
import { Input } from '../../ui/Input';
import { Select } from '../../ui/Select';
import { Toggle } from '../../ui/Toggle';
import { InfoIcon } from '../../inputs/InfoIcon';
import { INFO_TEXTS } from '../../../utils/constants';

interface SimpleModeProps {
  inputs: SimpleInputs;
  onChange: (inputs: SimpleInputs) => void;
}

export const SimpleMode: React.FC<SimpleModeProps> = ({ inputs, onChange }) => {
  const updateInput = <K extends keyof SimpleInputs>(key: K, value: SimpleInputs[K]) => {
    onChange({ ...inputs, [key]: value });
  };

  return (
    <div className="space-y-4">
      {/* PLZ */}
      <div>
        <div className="flex items-center">
          <label className="block text-sm font-medium text-gray-700">PLZ (optional)</label>
          <InfoIcon text={INFO_TEXTS.plz} />
        </div>
        <Input
          type="text"
          value={inputs.plz}
          onChange={(e) => updateInput('plz', e.target.value)}
          placeholder="z.B. 80331"
          maxLength={5}
        />
      </div>

      {/* Anlagengröße */}
      <Select
        label="Anlagengröße"
        value={inputs.anlagengroesse}
        onChange={(value) => updateInput('anlagengroesse', value as typeof inputs.anlagengroesse)}
        options={[
          { value: 'klein', label: 'Klein (~5 kWp, 12 Module)' },
          { value: 'mittel', label: 'Mittel (~10 kWp, 24 Module)' },
          { value: 'gross', label: 'Groß (~15 kWp, 36 Module)' },
        ]}
      />

      {/* Speicher */}
      <div>
        <Toggle
          label="Batteriespeicher"
          checked={inputs.speicher}
          onChange={(checked) => updateInput('speicher', checked)}
        />
        <p className="text-xs text-gray-500 mt-1 ml-15">
          {inputs.speicher ? 'Automatisch dimensioniert (0,5 kWh pro kWp)' : 'Kein Speicher'}
        </p>
      </div>

      {/* Jahresverbrauch */}
      <Select
        label="Jahresverbrauch"
        value={inputs.jahresverbrauch}
        onChange={(value) => updateInput('jahresverbrauch', value as typeof inputs.jahresverbrauch)}
        options={[
          { value: 'niedrig', label: 'Niedrig (2.500 kWh/Jahr)' },
          { value: 'mittel', label: 'Mittel (3.500 kWh/Jahr)' },
          { value: 'hoch', label: 'Hoch (5.000 kWh/Jahr)' },
        ]}
      />

      {/* Finanzierung */}
      <div>
        <Toggle
          label="Finanzierung verwenden"
          checked={inputs.finanzierung}
          onChange={(checked) => updateInput('finanzierung', checked)}
        />
        {inputs.finanzierung && (
          <p className="text-xs text-gray-500 mt-1 ml-15">
            → Wechseln Sie zum Tab "Finanzierung" um Details zu konfigurieren
          </p>
        )}
      </div>
    </div>
  );
};
