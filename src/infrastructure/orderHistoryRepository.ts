import { STORAGE_KEYS, VALIDATION_LIMITS } from '@/domain/constants';
import type { OrderHistoryRepository } from '@/domain/ports';
import { persistedOrderHistorySchema, pickupOrderSchema } from '@/domain/schemas';
import type { PickupOrder } from '@/domain/types';
import { resolveBrowserStorage } from './storage';

export class LocalStorageOrderHistoryRepository implements OrderHistoryRepository {
  private readonly storageKey: string;

  private readonly storage: Storage | null;

  constructor(
    storageKey: string = STORAGE_KEYS.orderHistory,
    storage: Storage | null = resolveBrowserStorage(),
  ) {
    this.storageKey = storageKey;
    this.storage = storage;
  }

  public loadAll(): readonly PickupOrder[] {
    if (this.storage === null) {
      return [];
    }

    try {
      const raw = this.storage.getItem(this.storageKey);
      if (raw === null) {
        return [];
      }

      const decoded: unknown = JSON.parse(raw);
      const parsed = persistedOrderHistorySchema.safeParse(decoded);
      if (!parsed.success) {
        this.clear();
        return [];
      }

      return parsed.data;
    } catch {
      this.clear();
      return [];
    }
  }

  public append(order: PickupOrder): readonly PickupOrder[] {
    const validatedOrder = pickupOrderSchema.safeParse(order);
    const existing = this.loadAll();

    if (!validatedOrder.success) {
      return existing;
    }

    const updated = [validatedOrder.data, ...existing].slice(
      0,
      VALIDATION_LIMITS.maxOrderHistoryItems,
    );

    if (this.storage !== null) {
      try {
        this.storage.setItem(this.storageKey, JSON.stringify(updated));
      } catch {
        // Ignore QuotaExceededError or restricted storage contexts gracefully.
      }
    }

    return updated;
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

export class InMemoryOrderHistoryRepository implements OrderHistoryRepository {
  private orders: readonly PickupOrder[];

  constructor(initialOrders: readonly PickupOrder[] = []) {
    this.orders = initialOrders;
  }

  public loadAll(): readonly PickupOrder[] {
    return this.orders;
  }

  public append(order: PickupOrder): readonly PickupOrder[] {
    const validated = pickupOrderSchema.safeParse(order);
    if (!validated.success) {
      return this.orders;
    }
    this.orders = [validated.data, ...this.orders].slice(0, VALIDATION_LIMITS.maxOrderHistoryItems);
    return this.orders;
  }

  public clear(): void {
    this.orders = [];
  }
}
