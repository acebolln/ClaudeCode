import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  warning?: string;
  suffix?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  warning,
  suffix,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || `input-${label?.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          className={`
            w-full px-3 py-2 border rounded-lg
            focus:outline-none focus:ring-2 focus:ring-solar-yellow focus:border-transparent
            ${error ? 'border-red-500' : warning ? 'border-yellow-500' : 'border-gray-300'}
            ${suffix ? 'pr-12' : ''}
            ${className}
          `}
          {...props}
        />
        {suffix && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-500">
            {suffix}
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {warning && !error && <p className="text-sm text-yellow-600">{warning}</p>}
    </div>
  );
};
