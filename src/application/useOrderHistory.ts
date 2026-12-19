import { useCallback, useState } from 'react';
import type { OrderHistoryRepository } from '@/domain/ports';
import type { PickupOrder } from '@/domain/types';

export interface UseOrderHistoryResult {
  readonly orders: readonly PickupOrder[];
  readonly recordOrder: (order: PickupOrder) => void;
  readonly clearHistory: () => void;
}

export function useOrderHistory(repository: OrderHistoryRepository): UseOrderHistoryResult {
  const [orders, setOrders] = useState<readonly PickupOrder[]>(() => repository.loadAll());

  const recordOrder = useCallback(
    (order: PickupOrder) => {
      const updated = repository.append(order);
      setOrders(updated);
    },
    [repository],
  );

  const clearHistory = useCallback(() => {
    repository.clear();
    setOrders([]);
  }, [repository]);

  return {
    orders,
    recordOrder,
    clearHistory,
  };
}
