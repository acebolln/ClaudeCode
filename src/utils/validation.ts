/**
 * Validation utilities for input fields
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
  warning?: string;
}

/**
 * Validates PLZ (German postal code)
 */
export function validatePLZ(plz: string): ValidationResult {
  if (!plz) {
    return { isValid: true }; // Optional field
  }

  if (!/^\d{5}$/.test(plz)) {
    return {
      isValid: false,
      error: 'PLZ muss aus genau 5 Ziffern bestehen',
    };
  }

  return { isValid: true };
}

/**
 * Validates positive number
 */
export function validatePositive(value: number, fieldName: string): ValidationResult {
  if (value < 0) {
    return {
      isValid: false,
      error: `${fieldName} muss positiv sein`,
    };
  }

  if (value === 0) {
    return {
      isValid: false,
      error: `${fieldName} muss größer als 0 sein`,
    };
  }

  return { isValid: true };
}

/**
 * Validates percentage (0-100)
 */
export function validatePercentage(value: number, fieldName: string): ValidationResult {
  if (value < 0 || value > 100) {
    return {
      isValid: false,
      error: `${fieldName} muss zwischen 0 und 100 liegen`,
    };
  }

  return { isValid: true };
}

/**
 * Validates range
 */
export function validateRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): ValidationResult {
  if (value < min || value > max) {
    return {
      isValid: false,
      error: `${fieldName} muss zwischen ${min} und ${max} liegen`,
    };
  }

  return { isValid: true };
}

/**
 * Validates CAPEX value with warning for unusually low/high values
 */
export function validateCAPEX(capex: number, kWp: number): ValidationResult {
  const validation = validatePositive(capex, 'CAPEX');
  if (!validation.isValid) return validation;

  const costsPerKWp = capex / kWp;

  if (costsPerKWp < 800) {
    return {
      isValid: true,
      warning: `Sehr günstig (${Math.round(costsPerKWp)} €/kWp). Prüfen Sie das Angebot.`,
    };
  }

  if (costsPerKWp > 2500) {
    return {
      isValid: true,
      warning: `Sehr teuer (${Math.round(costsPerKWp)} €/kWp). Vergleichen Sie Angebote.`,
    };
  }

  return { isValid: true };
}

/**
 * Validates interest rate
 */
export function validateZinssatz(zinssatz: number): ValidationResult {
  return validateRange(zinssatz * 100, 0, 15, 'Zinssatz'); // Convert to percentage
}

/**
 * Validates loan term
 */
export function validateLaufzeit(laufzeit: number): ValidationResult {
  return validateRange(laufzeit, 1, 30, 'Laufzeit');
}

/**
 * Validates consumption value
 */
export function validateConsumption(consumption: number): ValidationResult {
  const validation = validatePositive(consumption, 'Jahresverbrauch');
  if (!validation.isValid) return validation;

  if (consumption < 1000) {
    return {
      isValid: true,
      warning: 'Sehr niedriger Verbrauch. Typisch: 2.000-6.000 kWh/Jahr.',
    };
  }

  if (consumption > 10000) {
    return {
      isValid: true,
      warning: 'Sehr hoher Verbrauch. Prüfen Sie Ihre Eingabe.',
    };
  }

  return { isValid: true };
}

/**
 * Validates module count
 */
export function validateModuleCount(count: number): ValidationResult {
  const validation = validatePositive(count, 'Anzahl Module');
  if (!validation.isValid) return validation;

  if (count > 100) {
    return {
      isValid: true,
      warning: 'Sehr große Anlage (>100 Module). Sind Sie sicher?',
    };
  }

  return { isValid: true };
}

/**
 * Validates tilt angle
 */
export function validateTilt(angle: number): ValidationResult {
  return validateRange(angle, 0, 90, 'Neigung');
}

/**
 * Clamps a value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
