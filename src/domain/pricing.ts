import {
  EXTRA_SHOT_PRICE_DELTA_IDR,
  MILK_PRICE_DELTA_IDR,
  SIZE_PRICE_DELTA_IDR,
  TAX_RATE_PERCENT,
} from './constants';
import { computePromoDiscountIdr } from './promo';
import type {
  CartLineItem,
  DrinkCustomization,
  MenuItem,
  MilkId,
  OrderTotals,
  PromoRule,
} from './types';

/**
 * Computes the milk add-on delta for a drink.
 * Drinks whose recipe already includes a plant milk (e.g., Matcha Oat Latte) do not double-charge
 * when keeping their default milk.
 */
export function getMilkOptionDeltaIdr(selectedMilk: MilkId, defaultMilk: MilkId | null): number {
  if (defaultMilk !== null && selectedMilk === defaultMilk) {
    return 0;
  }
  return MILK_PRICE_DELTA_IDR[selectedMilk];
}

export function createDefaultCustomization(item: MenuItem): DrinkCustomization | null {
  if (!item.customization.isCustomizable) {
    return null;
  }
  return {
    size: 'regular',
    temperature: item.customization.defaultTemperature ?? 'hot',
    milk: item.customization.supportsMilk ? (item.customization.defaultMilk ?? 'full_cream') : null,
    sweetness: item.customization.supportsSweetness ? 'normal' : null,
    extraEspressoShot: false,
    baristaNote: '',
  };
}

export function calculateUnitPriceIdr(
  item: MenuItem,
  customization: DrinkCustomization | null,
): number {
  if (customization === null || !item.customization.isCustomizable) {
    return item.basePriceIdr;
  }

  const sizeDelta = SIZE_PRICE_DELTA_IDR[customization.size];
  const milkDelta =
    item.customization.supportsMilk && customization.milk !== null
      ? getMilkOptionDeltaIdr(customization.milk, item.customization.defaultMilk)
      : 0;
  const shotDelta =
    item.customization.supportsExtraShot && customization.extraEspressoShot
      ? EXTRA_SHOT_PRICE_DELTA_IDR
      : 0;

  return item.basePriceIdr + sizeDelta + milkDelta + shotDelta;
}

function normalizeBaristaNoteForSignature(note: string): string {
  return note.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * Generates a deterministic canonical key so identical drink configurations merge quantities,
 * while any difference in size, temperature, milk, sweetness, extra shot, or barista note
 * remains a distinct cart line.
 */
export function buildCartLineSignature(
  menuItemId: string,
  customization: DrinkCustomization | null,
): string {
  if (customization === null) {
    return `${menuItemId}::standard`;
  }

  const normalizedNote = normalizeBaristaNoteForSignature(customization.baristaNote);
  return [
    menuItemId,
    customization.size,
    customization.temperature,
    customization.milk ?? 'no_milk',
    customization.sweetness ?? 'no_sweetness',
    customization.extraEspressoShot ? 'shot1' : 'shot0',
    `note=${normalizedNote}`,
  ].join('|');
}

export interface CalculateOrderTotalsParams {
  readonly items: readonly CartLineItem[];
  readonly promoRule: PromoRule | null;
  readonly taxRatePercent?: number;
}

/**
 * Computes deterministic integer-IDR order totals.
 * Indonesian PPN 11% is applied to the net discounted subtotal and rounded half-up
 * to the nearest integer Rupiah (ISO 4217 0-decimal currency).
 */
export function calculateOrderTotals(params: CalculateOrderTotalsParams): OrderTotals {
  const { items, promoRule, taxRatePercent = TAX_RATE_PERCENT } = params;

  const subtotalIdr = items.reduce((sum, line) => sum + line.unitPriceIdr * line.quantity, 0);

  const discountIdr = promoRule !== null ? computePromoDiscountIdr(promoRule, subtotalIdr) : 0;

  const taxableAmountIdr = Math.max(0, subtotalIdr - discountIdr);
  const taxIdr = Math.round((taxableAmountIdr * taxRatePercent) / 100);
  const totalIdr = taxableAmountIdr + taxIdr;

  return {
    subtotalIdr,
    discountIdr,
    taxableAmountIdr,
    taxRatePercent,
    taxIdr,
    totalIdr,
  };
}
