import { describe, expect, it } from 'vitest';
import { PROMO_RULES } from '@/domain/constants';
import {
  buildCartLineSignature,
  calculateOrderTotals,
  calculateUnitPriceIdr,
  createDefaultCustomization,
} from '@/domain/pricing';
import type { CartLineItem, DrinkCustomization } from '@/domain/types';
import { FALLBACK_MENU_CATALOG } from '@/infrastructure/fallbackMenuCatalog';

function getMenuItemById(id: string): (typeof FALLBACK_MENU_CATALOG.items)[number] {
  const found = FALLBACK_MENU_CATALOG.items.find((item) => item.id === id);
  if (found === undefined) {
    throw new Error(`Missing test fixture item: ${id}`);
  }
  return found;
}

describe('pricing domain logic', () => {
  it('computes integer-IDR unit prices with size, milk, and extra shot modifiers', () => {
    const kopiSusu = getMenuItemById('es-kopi-susu-gula-aren');
    const custom: DrinkCustomization = {
      size: 'large',
      temperature: 'iced',
      milk: 'oat',
      sweetness: 'less_sweet',
      extraEspressoShot: true,
      baristaNote: 'Es sedikit',
    };

    // 28.000 base + 6.000 large + 8.000 oat + 7.000 extra shot = 49.000
    expect(calculateUnitPriceIdr(kopiSusu, custom)).toBe(49000);
  });

  it('does not double-charge Oat Milk on Matcha Oat Latte when keeping its default milk', () => {
    const matchaOat = getMenuItemById('matcha-oat-latte');
    const defaultCustom = createDefaultCustomization(matchaOat);
    expect(defaultCustom).not.toBeNull();
    expect(calculateUnitPriceIdr(matchaOat, defaultCustom)).toBe(38000);

    if (defaultCustom !== null) {
      const switchedToAlmond: DrinkCustomization = { ...defaultCustom, milk: 'almond' };
      expect(calculateUnitPriceIdr(matchaOat, switchedToAlmond)).toBe(46000);
    }
  });

  it('keeps base price unchanged for non-customizable items such as pastries and beans', () => {
    const beans = getMenuItemById('biji-kopi-flores-bajawa-250g');
    expect(createDefaultCustomization(beans)).toBeNull();
    expect(calculateUnitPriceIdr(beans, null)).toBe(125000);
  });

  it('builds deterministic cart line signatures for deduplication and differentiation', () => {
    const baseConfig: DrinkCustomization = {
      size: 'regular',
      temperature: 'iced',
      milk: 'oat',
      sweetness: 'normal',
      extraEspressoShot: false,
      baristaNote: '  Es   Sedikit  ',
    };
    const equivalentConfig: DrinkCustomization = {
      ...baseConfig,
      baristaNote: 'es sedikit',
    };
    const differentSugarConfig: DrinkCustomization = {
      ...baseConfig,
      sweetness: 'no_sugar',
    };
    const differentMilkConfig: DrinkCustomization = {
      ...baseConfig,
      milk: 'almond',
    };

    expect(buildCartLineSignature('es-kopi-susu-gula-aren', baseConfig)).toBe(
      buildCartLineSignature('es-kopi-susu-gula-aren', equivalentConfig),
    );
    expect(buildCartLineSignature('es-kopi-susu-gula-aren', baseConfig)).not.toBe(
      buildCartLineSignature('es-kopi-susu-gula-aren', differentSugarConfig),
    );
    expect(buildCartLineSignature('es-kopi-susu-gula-aren', baseConfig)).not.toBe(
      buildCartLineSignature('es-kopi-susu-gula-aren', differentMilkConfig),
    );
    expect(buildCartLineSignature('croissant-mentega', null)).toBe('croissant-mentega::standard');
  });

  it('calculates subtotal, promo discount, PPN 11% deterministic integer rounding, and total', () => {
    const seduhPagiRule = PROMO_RULES[0] ?? null;
    const lines: readonly CartLineItem[] = [
      {
        signature: 'es-kopi-susu-gula-aren|regular|iced|full_cream|normal|shot0|note=',
        menuItemId: 'es-kopi-susu-gula-aren',
        name: 'Es Kopi Susu Gula Aren',
        category: 'espresso',
        illustrationKey: 'iced_latte',
        unitPriceIdr: 28000,
        quantity: 2,
        customization: null,
      },
    ];

    // Subtotal: 56.000
    // SEDUHPAGI 15% of 56.000 = 8.400
    // Taxable: 47.600
    // PPN 11%: Math.round(47600 * 11 / 100) = 5.236
    // Total: 52.836
    const totals = calculateOrderTotals({ items: lines, promoRule: seduhPagiRule });
    expect(totals).toEqual({
      subtotalIdr: 56000,
      discountIdr: 8400,
      taxableAmountIdr: 47600,
      taxRatePercent: 11,
      taxIdr: 5236,
      totalIdr: 52836,
    });
  });

  it('rounds fractional PPN 11% deterministically to integer Rupiah', () => {
    const lines: readonly CartLineItem[] = [
      {
        signature: 'v60-gayo-pantan-musara::standard',
        menuItemId: 'v60-gayo-pantan-musara',
        name: 'V60 Gayo Pantan Musara',
        category: 'manual_brew',
        illustrationKey: 'v60_dripper',
        unitPriceIdr: 38005,
        quantity: 1,
        customization: null,
      },
    ];

    // 38005 * 11 / 100 = 4180.55 -> rounds to 4181
    const totals = calculateOrderTotals({ items: lines, promoRule: null });
    expect(totals.taxIdr).toBe(4181);
    expect(totals.totalIdr).toBe(42186);
  });
});
