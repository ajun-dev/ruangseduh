import { describe, expect, it } from 'vitest';
import { computeBrewRecipe } from '@/domain/brewCalculator';

describe('manual brew ratio calculator', () => {
  it('calculates exact V60 water volume and 2x bloom water from coffee dose', () => {
    const recipe = computeBrewRecipe({
      method: 'v60',
      mode: 'coffee_dose',
      coffeeGrams: 15,
      targetWaterMl: 225,
      ratio: 15,
    });

    expect(recipe.methodLabel).toBe('V60 Pour Over');
    expect(recipe.coffeeGrams).toBe(15);
    expect(recipe.waterMl).toBe(225);
    expect(recipe.bloomWaterMl).toBe(30);
    expect(recipe.remainingPourMl).toBe(195);
    expect(recipe.ratioLabel).toBe('1:15');
    expect(recipe.waterTempC).toBe(93);
  });

  it('calculates exact coffee dose in 0.1 g increments from target water volume', () => {
    const recipe = computeBrewRecipe({
      method: 'french_press',
      mode: 'target_water',
      coffeeGrams: 20,
      targetWaterMl: 400,
      ratio: 16,
    });

    expect(recipe.methodLabel).toBe('French Press');
    expect(recipe.waterMl).toBe(400);
    expect(recipe.coffeeGrams).toBe(25);
    expect(recipe.bloomWaterMl).toBe(50);
    expect(recipe.remainingPourMl).toBe(350);
    expect(recipe.grindSizeLabel).toBe('Kasar (Coarse)');
  });

  it('clamps ratio strictly between 1:14 and 1:17 and supports AeroPress preset', () => {
    const tooStrong = computeBrewRecipe({
      method: 'aeropress',
      mode: 'coffee_dose',
      coffeeGrams: 16,
      targetWaterMl: 240,
      ratio: 10,
    });
    expect(tooStrong.ratio).toBe(14);
    expect(tooStrong.waterMl).toBe(224);
    expect(tooStrong.bloomWaterMl).toBe(32);

    const tooWeak = computeBrewRecipe({
      method: 'aeropress',
      mode: 'coffee_dose',
      coffeeGrams: 16,
      targetWaterMl: 240,
      ratio: 22,
    });
    expect(tooWeak.ratio).toBe(17);
    expect(tooWeak.waterMl).toBe(272);
  });
});
