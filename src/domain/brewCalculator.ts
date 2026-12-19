import { BREW_LIMITS, BREW_METHOD_PRESETS } from './constants';
import type { BrewCalculationInput, BrewRecipeResult } from './types';

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(Math.max(value, min), max);
}

function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Computes an exact manual brew recipe from either coffee dose (g) or target water (ml)
 * using the OCP preset map for each brewing method.
 */
export function computeBrewRecipe(input: BrewCalculationInput): BrewRecipeResult {
  const preset = BREW_METHOD_PRESETS[input.method];
  const ratio = Math.round(clampNumber(input.ratio, BREW_LIMITS.minRatio, BREW_LIMITS.maxRatio));

  let coffeeGrams: number;
  let waterMl: number;

  if (input.mode === 'coffee_dose') {
    coffeeGrams = roundToTenth(
      clampNumber(input.coffeeGrams, BREW_LIMITS.minDoseGrams, BREW_LIMITS.maxDoseGrams),
    );
    waterMl = Math.round(coffeeGrams * ratio);
  } else {
    waterMl = Math.round(
      clampNumber(input.targetWaterMl, BREW_LIMITS.minWaterMl, BREW_LIMITS.maxWaterMl),
    );
    coffeeGrams = roundToTenth(waterMl / ratio);
  }

  const bloomWaterMl = Math.round(coffeeGrams * preset.bloomMultiplier);
  const remainingPourMl = Math.max(0, waterMl - bloomWaterMl);

  return {
    method: preset.id,
    methodLabel: preset.label,
    coffeeGrams,
    waterMl,
    bloomWaterMl,
    remainingPourMl,
    ratio,
    ratioLabel: `1:${String(ratio)}`,
    grindSizeLabel: preset.grindSizeLabel,
    waterTempC: preset.waterTempC,
    brewTimeLabel: preset.brewTimeLabel,
    pourGuidance: preset.pourGuidance,
  };
}
