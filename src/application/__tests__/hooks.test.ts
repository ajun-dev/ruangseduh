import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useBrewCalculator } from '@/application/useBrewCalculator';
import { useCart } from '@/application/useCart';
import { filterAndSortMenuItems, useMenuCatalog } from '@/application/useMenuCatalog';
import { useOrderHistory } from '@/application/useOrderHistory';
import type { DrinkCustomization, PickupOrder } from '@/domain/types';
import { InMemoryCartRepository } from '@/infrastructure/cartRepository';
import { FALLBACK_MENU_CATALOG } from '@/infrastructure/fallbackMenuCatalog';
import { InMemoryMenuCatalogProvider } from '@/infrastructure/httpMenuCatalogProvider';
import { InMemoryOrderHistoryRepository } from '@/infrastructure/orderHistoryRepository';

function getItem(id: string): (typeof FALLBACK_MENU_CATALOG.items)[number] {
  const item = FALLBACK_MENU_CATALOG.items.find((entry) => entry.id === id);
  if (item === undefined) {
    throw new Error(`Missing test item: ${id}`);
  }
  return item;
}

describe('application hooks with dependency injection', () => {
  it('loads menu catalog via MenuCatalogProvider and filters/sorts accurately', async () => {
    const provider = new InMemoryMenuCatalogProvider();
    const { result } = renderHook(() => useMenuCatalog(provider));

    await waitFor(() => {
      expect(result.current.status).toBe('ready');
    });

    expect(result.current.catalog?.items).toHaveLength(14);
    expect(result.current.source).toBe('network');

    const floralItems = filterAndSortMenuItems(FALLBACK_MENU_CATALOG.items, {
      category: 'all',
      searchQuery: 'floral',
      oatMilkOnly: false,
      singleOriginOnly: true,
      caffeineFreeOnly: false,
      sortBy: 'price_asc',
    });

    expect(floralItems.length).toBeGreaterThanOrEqual(3);
    expect(floralItems[0]?.id).toBe('v60-gayo-pantan-musara');
  });

  it('deduplicates identical cart items, splits distinct customizations, and re-evaluates promos', () => {
    const repo = new InMemoryCartRepository();
    const { result } = renderHook(() => useCart(repo));

    const kopiSusu = getItem('es-kopi-susu-gula-aren');
    const oatLessSweet: DrinkCustomization = {
      size: 'regular',
      temperature: 'iced',
      milk: 'oat',
      sweetness: 'less_sweet',
      extraEspressoShot: false,
      baristaNote: '',
    };
    const fullCreamNormal: DrinkCustomization = {
      ...oatLessSweet,
      milk: 'full_cream',
      sweetness: 'normal',
    };

    act(() => {
      result.current.addItem(kopiSusu, oatLessSweet, 1);
      result.current.addItem(kopiSusu, oatLessSweet, 1);
      result.current.addItem(kopiSusu, fullCreamNormal, 1);
    });

    // Two distinct lines: qty 2 + qty 1 = 3 total cups
    expect(result.current.items).toHaveLength(2);
    expect(result.current.itemCount).toBe(3);

    // Subtotal: 2 * 36.000 + 1 * 28.000 = 100.000
    expect(result.current.totals.subtotalIdr).toBe(100000);

    act(() => {
      const applied = result.current.applyPromoCode('SEDUHPAGI');
      expect(applied).toBe(true);
    });

    // 15% of 100.000 = 15.000 discount
    expect(result.current.totals.discountIdr).toBe(15000);

    // Drop subtotal below Rp50.000 -> discount resets to 0 with Bahasa Indonesia notice
    const firstSignature = result.current.items[0]?.signature ?? '';
    act(() => {
      result.current.removeItem(firstSignature);
    });

    expect(result.current.totals.subtotalIdr).toBe(28000);
    expect(result.current.totals.discountIdr).toBe(0);
    expect(result.current.promoFeedback?.tone).toBe('error');
  });

  it('records and clears order history via OrderHistoryRepository', () => {
    const repo = new InMemoryOrderHistoryRepository();
    const { result } = renderHook(() => useOrderHistory(repo));

    const order: PickupOrder = {
      ticketNumber: '#RS-2048',
      createdAtIso: '2026-12-19T10:00:00+07:00',
      status: 'received',
      customerName: 'Raka Mahendra',
      pickupMethod: 'dine_in',
      pickupSlot: 'asap',
      items: [
        {
          signature: 'croissant-mentega::standard',
          menuItemId: 'croissant-mentega',
          name: 'Croissant Mentega',
          category: 'pastry',
          illustrationKey: 'croissant',
          unitPriceIdr: 28000,
          quantity: 1,
          customization: null,
        },
      ],
      appliedPromoCode: null,
      totals: {
        subtotalIdr: 28000,
        discountIdr: 0,
        taxableAmountIdr: 28000,
        taxRatePercent: 11,
        taxIdr: 3080,
        totalIdr: 31080,
      },
    };

    act(() => {
      result.current.recordOrder(order);
    });

    expect(result.current.orders).toHaveLength(1);
    expect(result.current.orders[0]?.ticketNumber).toBe('#RS-2048');

    act(() => {
      result.current.clearHistory();
    });
    expect(result.current.orders).toHaveLength(0);
  });

  it('updates brew calculator recipes reactively across methods and modes', () => {
    const { result } = renderHook(() => useBrewCalculator('v60'));

    expect(result.current.recipe.waterMl).toBe(225);
    expect(result.current.recipe.bloomWaterMl).toBe(30);

    act(() => {
      result.current.selectMethod('french_press');
    });
    expect(result.current.recipe.coffeeGrams).toBe(20);
    expect(result.current.recipe.waterMl).toBe(300);

    act(() => {
      result.current.setMode('target_water');
      result.current.setTargetWaterMl(480);
      result.current.setRatio(16);
    });
    expect(result.current.recipe.coffeeGrams).toBe(30);
    expect(result.current.recipe.bloomWaterMl).toBe(60);
  });
});
