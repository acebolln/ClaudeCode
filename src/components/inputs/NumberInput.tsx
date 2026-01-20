import React from 'react';
import { Input } from '../ui/Input';
import { InfoIcon } from './InfoIcon';

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  info?: string;
  error?: string;
  warning?: string;
}

export const NumberInput: React.FC<NumberInputProps> = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
  info,
  error,
  warning,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    if (!isNaN(newValue)) {
      onChange(newValue);
    }
  };

  return (
    <div>
      <div className="flex items-center">
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
        {info && <InfoIcon text={info} />}
      </div>
      <Input
        type="number"
        value={value}
        onChange={handleChange}
        min={min}
        max={max}
        step={step}
        suffix={suffix}
        error={error}
        warning={warning}
      />
    </div>
  );
};
