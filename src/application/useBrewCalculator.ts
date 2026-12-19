import { useCallback, useMemo, useState } from 'react';
import { computeBrewRecipe } from '@/domain/brewCalculator';
import { BREW_METHOD_PRESETS } from '@/domain/constants';
import type { BrewInputMode, BrewMethodId, BrewRecipeResult } from '@/domain/types';

export interface UseBrewCalculatorResult {
  readonly method: BrewMethodId;
  readonly mode: BrewInputMode;
  readonly coffeeGrams: number;
  readonly targetWaterMl: number;
  readonly ratio: number;
  readonly recipe: BrewRecipeResult;
  readonly selectMethod: (nextMethod: BrewMethodId) => void;
  readonly setMode: (nextMode: BrewInputMode) => void;
  readonly setCoffeeGrams: (grams: number) => void;
  readonly setTargetWaterMl: (waterMl: number) => void;
  readonly setRatio: (nextRatio: number) => void;
  readonly resetPreset: () => void;
}

export function useBrewCalculator(initialMethod: BrewMethodId = 'v60'): UseBrewCalculatorResult {
  const initialPreset = BREW_METHOD_PRESETS[initialMethod];

  const [method, setMethod] = useState<BrewMethodId>(initialMethod);
  const [mode, setMode] = useState<BrewInputMode>('coffee_dose');
  const [coffeeGrams, setCoffeeGrams] = useState<number>(initialPreset.defaultDoseGrams);
  const [targetWaterMl, setTargetWaterMl] = useState<number>(initialPreset.defaultWaterMl);
  const [ratio, setRatio] = useState<number>(initialPreset.defaultRatio);

  const selectMethod = useCallback((nextMethod: BrewMethodId) => {
    const preset = BREW_METHOD_PRESETS[nextMethod];
    setMethod(nextMethod);
    setCoffeeGrams(preset.defaultDoseGrams);
    setTargetWaterMl(preset.defaultWaterMl);
    setRatio(preset.defaultRatio);
  }, []);

  const resetPreset = useCallback(() => {
    const preset = BREW_METHOD_PRESETS[method];
    setMode('coffee_dose');
    setCoffeeGrams(preset.defaultDoseGrams);
    setTargetWaterMl(preset.defaultWaterMl);
    setRatio(preset.defaultRatio);
  }, [method]);

  const recipe = useMemo(
    () =>
      computeBrewRecipe({
        method,
        mode,
        coffeeGrams,
        targetWaterMl,
        ratio,
      }),
    [method, mode, coffeeGrams, targetWaterMl, ratio],
  );

  return {
    method,
    mode,
    coffeeGrams,
    targetWaterMl,
    ratio,
    recipe,
    selectMethod,
    setMode,
    setCoffeeGrams,
    setTargetWaterMl,
    setRatio,
    resetPreset,
  };
}
