import { STORAGE_KEYS } from '@/domain/constants';
import type { CartRepository } from '@/domain/ports';
import { persistedCartStateSchema } from '@/domain/schemas';
import type { CartState } from '@/domain/types';
import { resolveBrowserStorage } from './storage';

export const EMPTY_CART_STATE: CartState = {
  items: [],
  appliedPromoCode: null,
};

export class LocalStorageCartRepository implements CartRepository {
  private readonly storageKey: string;

  private readonly storage: Storage | null;

  constructor(
    storageKey: string = STORAGE_KEYS.cart,
    storage: Storage | null = resolveBrowserStorage(),
  ) {
    this.storageKey = storageKey;
    this.storage = storage;
  }

  public load(): CartState {
    if (this.storage === null) {
      return EMPTY_CART_STATE;
    }

    try {
      const raw = this.storage.getItem(this.storageKey);
      if (raw === null) {
        return EMPTY_CART_STATE;
      }

      const decoded: unknown = JSON.parse(raw);
      const parsed = persistedCartStateSchema.safeParse(decoded);
      if (!parsed.success) {
        this.clear();
        return EMPTY_CART_STATE;
      }

      return parsed.data;
    } catch {
      this.clear();
      return EMPTY_CART_STATE;
    }
  }

  public save(cart: CartState): void {
    if (this.storage === null) {
      return;
    }

    const parsed = persistedCartStateSchema.safeParse(cart);
    if (!parsed.success) {
      return;
    }

    try {
      this.storage.setItem(this.storageKey, JSON.stringify(parsed.data));
    } catch {
      // Ignore QuotaExceededError or restricted storage contexts gracefully.
    }
  }

  public clear(): void {
    if (this.storage === null) {
      return;
    }
    try {
      this.storage.removeItem(this.storageKey);
    } catch {
      // Ignore storage access restrictions gracefully.
    }
  }
}

export class InMemoryCartRepository implements CartRepository {
  private state: CartState;

  constructor(initialState: CartState = EMPTY_CART_STATE) {
    this.state = initialState;
  }

  public load(): CartState {
    return this.state;
  }

  public save(cart: CartState): void {
    const parsed = persistedCartStateSchema.safeParse(cart);
    if (parsed.success) {
      this.state = parsed.data;
    }
  }

  public clear(): void {
    this.state = EMPTY_CART_STATE;
  }
}
