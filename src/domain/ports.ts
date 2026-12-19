import type { CartState, MenuCatalog, PickupOrder, ProblemDetails } from './types';

export interface MenuCatalogLoadResult {
  readonly catalog: MenuCatalog;
  readonly source: 'network' | 'fallback';
  readonly problem: ProblemDetails | null;
}

export interface MenuCatalogProvider {
  loadCatalog(signal?: AbortSignal): Promise<MenuCatalogLoadResult>;
}

export interface CartRepository {
  load(): CartState;
  save(cart: CartState): void;
  clear(): void;
}

export interface OrderHistoryRepository {
  loadAll(): readonly PickupOrder[];
  append(order: PickupOrder): readonly PickupOrder[];
  clear(): void;
}
