import { beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEYS } from '@/domain/constants';
import type { CartState, PickupOrder } from '@/domain/types';
import {
  EMPTY_CART_STATE,
  InMemoryCartRepository,
  LocalStorageCartRepository,
} from '@/infrastructure/cartRepository';
import { FALLBACK_MENU_CATALOG } from '@/infrastructure/fallbackMenuCatalog';
import {
  HttpMenuCatalogProvider,
  InMemoryMenuCatalogProvider,
  type FetchLike,
} from '@/infrastructure/httpMenuCatalogProvider';
import {
  InMemoryOrderHistoryRepository,
  LocalStorageOrderHistoryRepository,
} from '@/infrastructure/orderHistoryRepository';

const sampleCart: CartState = {
  items: [
    {
      signature: 'flat-white|regular|hot|oat|normal|shot0|note=',
      menuItemId: 'flat-white',
      name: 'Flat White',
      category: 'espresso',
      illustrationKey: 'hot_latte',
      unitPriceIdr: 42000,
      quantity: 2,
      customization: {
        size: 'regular',
        temperature: 'hot',
        milk: 'oat',
        sweetness: 'normal',
        extraEspressoShot: false,
        baristaNote: '',
      },
    },
  ],
  appliedPromoCode: 'SEDUHPAGI',
};

const sampleOrder: PickupOrder = {
  ticketNumber: '#RS-4821',
  createdAtIso: '2026-12-19T09:00:00+07:00',
  status: 'received',
  customerName: 'Nadia Kusuma',
  pickupMethod: 'counter',
  pickupSlot: '09:30',
  items: sampleCart.items,
  appliedPromoCode: 'SEDUHPAGI',
  totals: {
    subtotalIdr: 84000,
    discountIdr: 12600,
    taxableAmountIdr: 71400,
    taxRatePercent: 11,
    taxIdr: 7854,
    totalIdr: 79254,
  },
};

describe('HttpMenuCatalogProvider', () => {
  it('loads and validates catalog with RFC 9110 Accept header', async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(
      new Response(JSON.stringify(FALLBACK_MENU_CATALOG), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const provider = new HttpMenuCatalogProvider({ fetchImpl: fetchMock });
    const result = await provider.loadCatalog();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const requestInit = fetchMock.mock.calls[0]?.[1];
    expect(requestInit?.headers).toEqual({ Accept: 'application/json' });
    expect(result.source).toBe('network');
    expect(result.problem).toBeNull();
    expect(result.catalog.items).toHaveLength(14);
  });

  it('normalizes HTTP 404 to RFC 9457 ProblemDetails and degrades to offline fallback', async () => {
    const fetchMock = vi
      .fn<FetchLike>()
      .mockResolvedValue(new Response('Not Found', { status: 404 }));

    const provider = new HttpMenuCatalogProvider({ fetchImpl: fetchMock });
    const result = await provider.loadCatalog();

    expect(result.source).toBe('fallback');
    expect(result.problem).toMatchObject({
      status: 404,
      instance: '/api/v1/menu.json',
    });
    expect(result.catalog.items).toHaveLength(14);
  });

  it('normalizes invalid catalog schema payload to RFC 9457 status 502 and uses fallback', async () => {
    const fetchMock = vi.fn<FetchLike>().mockResolvedValue(
      new Response(JSON.stringify({ schemaVersion: '9.9.9', items: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const provider = new HttpMenuCatalogProvider({ fetchImpl: fetchMock });
    const result = await provider.loadCatalog();

    expect(result.source).toBe('fallback');
    expect(result.problem?.status).toBe(502);
  });

  it('normalizes network failures to RFC 9457 status 503 and supports LSP in-memory double', async () => {
    const fetchMock = vi.fn<FetchLike>().mockRejectedValue(new Error('Offline'));
    const httpProvider = new HttpMenuCatalogProvider({ fetchImpl: fetchMock });
    const httpResult = await httpProvider.loadCatalog();

    expect(httpResult.source).toBe('fallback');
    expect(httpResult.problem?.status).toBe(503);

    const memoryProvider = new InMemoryMenuCatalogProvider();
    const memoryResult = await memoryProvider.loadCatalog();
    expect(memoryResult.source).toBe('network');
    expect(memoryResult.catalog.items).toHaveLength(14);
  });
});

function createMockStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length(): number {
      return store.size;
    },
    clear(): void {
      store.clear();
    },
    getItem(key: string): string | null {
      return store.get(key) ?? null;
    },
    key(index: number): string | null {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string): void {
      store.delete(key);
    },
    setItem(key: string, value: string): void {
      store.set(key, value);
    },
  };
}

describe('CartRepository implementations (LSP & Zod boundary safety)', () => {
  let mockStorage: Storage;

  beforeEach(() => {
    mockStorage = createMockStorage();
  });

  it('persists and reloads valid cart state in localStorage and in-memory doubles identically', () => {
    const repositories = [
      new LocalStorageCartRepository(STORAGE_KEYS.cart, mockStorage),
      new InMemoryCartRepository(),
    ];

    for (const repo of repositories) {
      expect(repo.load()).toEqual(EMPTY_CART_STATE);
      repo.save(sampleCart);
      expect(repo.load()).toEqual(sampleCart);
      repo.clear();
      expect(repo.load()).toEqual(EMPTY_CART_STATE);
    }
  });

  it('safely resets tampered or corrupted localStorage cart payloads', () => {
    mockStorage.setItem(STORAGE_KEYS.cart, '{invalid-json');
    const repo = new LocalStorageCartRepository(STORAGE_KEYS.cart, mockStorage);
    expect(repo.load()).toEqual(EMPTY_CART_STATE);

    mockStorage.setItem(
      STORAGE_KEYS.cart,
      JSON.stringify({
        items: [{ signature: 'x', unitPriceIdr: -5000, quantity: 999 }],
        appliedPromoCode: null,
      }),
    );
    expect(repo.load()).toEqual(EMPTY_CART_STATE);
    expect(mockStorage.getItem(STORAGE_KEYS.cart)).toBeNull();
  });
});

describe('OrderHistoryRepository implementations (LSP & Zod boundary safety)', () => {
  let mockStorage: Storage;

  beforeEach(() => {
    mockStorage = createMockStorage();
  });

  it('appends and reloads validated orders across both localStorage and in-memory doubles', () => {
    const repositories = [
      new LocalStorageOrderHistoryRepository(STORAGE_KEYS.orderHistory, mockStorage),
      new InMemoryOrderHistoryRepository(),
    ];

    for (const repo of repositories) {
      expect(repo.loadAll()).toEqual([]);
      const updated = repo.append(sampleOrder);
      expect(updated).toHaveLength(1);
      expect(repo.loadAll()[0]?.ticketNumber).toBe('#RS-4821');
      repo.clear();
      expect(repo.loadAll()).toEqual([]);
    }
  });

  it('recovers safely when stored order history is tampered', () => {
    mockStorage.setItem(
      STORAGE_KEYS.orderHistory,
      JSON.stringify([{ ticketNumber: 'INVALID', customerName: '' }]),
    );
    const repo = new LocalStorageOrderHistoryRepository(STORAGE_KEYS.orderHistory, mockStorage);
    expect(repo.loadAll()).toEqual([]);
    expect(mockStorage.getItem(STORAGE_KEYS.orderHistory)).toBeNull();
  });
});
