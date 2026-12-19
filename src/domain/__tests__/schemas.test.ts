import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatIdr, formatWibDateTime } from '@/domain/formatters';
import { baristaNoteSchema, checkoutInputSchema, menuCatalogSchema } from '@/domain/schemas';
import { createPickupOrder } from '@/domain/ticket';
import { FALLBACK_MENU_CATALOG } from '@/infrastructure/fallbackMenuCatalog';

describe('Zod boundary schemas, formatting, and ticket generation', () => {
  it('validates public/api/v1/menu.json strictly against menuCatalogSchema', () => {
    const catalogPath = resolve(process.cwd(), 'public/api/v1/menu.json');
    const rawJson: unknown = JSON.parse(readFileSync(catalogPath, 'utf-8'));
    const parsed = menuCatalogSchema.safeParse(rawJson);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.items.length).toBeGreaterThanOrEqual(14);
      expect(parsed.data.currency).toBe('IDR');
      expect(parsed.data.taxRatePercent).toBe(11);
    }
  });

  it('validates the offline fallback catalog against menuCatalogSchema', () => {
    const parsed = menuCatalogSchema.safeParse(FALLBACK_MENU_CATALOG);
    expect(parsed.success).toBe(true);
  });

  it('enforces barista note trimming and 80-character limit with Bahasa Indonesia feedback', () => {
    const valid = baristaNoteSchema.safeParse('  Tanpa sedotan plastik  ');
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data).toBe('Tanpa sedotan plastik');
    }

    const tooLong = baristaNoteSchema.safeParse('a'.repeat(81));
    expect(tooLong.success).toBe(false);
    if (!tooLong.success) {
      expect(tooLong.error.issues[0]?.message).toContain('maksimal 80 karakter');
    }
  });

  it('validates pickup checkout inputs cleanly', () => {
    const valid = checkoutInputSchema.safeParse({
      customerName: '  Alya Pratama ',
      pickupMethod: 'counter',
      pickupSlot: 'asap',
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.customerName).toBe('Alya Pratama');
    }

    const shortName = checkoutInputSchema.safeParse({
      customerName: 'A',
      pickupMethod: 'counter',
      pickupSlot: '09:30',
    });
    expect(shortName.success).toBe(false);
    if (!shortName.success) {
      expect(shortName.error.issues[0]?.message).toContain('minimal 2 karakter');
    }
  });

  it('generates deterministic #RS-XXXX pickup tickets and formats IDR and WIB timestamps', () => {
    const orderParams = {
      input: {
        customerName: 'Dimas Wijaya',
        pickupMethod: 'counter' as const,
        pickupSlot: 'asap' as const,
      },
      items: [
        {
          signature: 'flat-white|regular|hot|full_cream|normal|shot0|note=',
          menuItemId: 'flat-white',
          name: 'Flat White',
          category: 'espresso' as const,
          illustrationKey: 'hot_latte' as const,
          unitPriceIdr: 34000,
          quantity: 1,
          customization: null,
        },
      ],
      appliedPromoCode: null,
      totals: {
        subtotalIdr: 34000,
        discountIdr: 0,
        taxableAmountIdr: 34000,
        taxRatePercent: 11,
        taxIdr: 3740,
        totalIdr: 37740,
      },
      createdAtIso: '2026-12-19T08:15:00+07:00',
      sequenceSeed: 1,
    };

    const first = createPickupOrder(orderParams);
    const second = createPickupOrder(orderParams);

    expect(first.ticketNumber).toMatch(/^#RS-\d{4}$/);
    expect(first.ticketNumber).toBe(second.ticketNumber);
    expect(formatIdr(37740)).toBe('Rp37.740');
    expect(formatWibDateTime('2026-12-19T08:15:00+07:00')).toContain('WIB');
  });
});
