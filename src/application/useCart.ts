import { useCallback, useEffect, useMemo, useState } from 'react';
import { PROMO_RULES, TAX_RATE_PERCENT, VALIDATION_LIMITS } from '@/domain/constants';
import type { CartRepository } from '@/domain/ports';
import {
  buildCartLineSignature,
  calculateOrderTotals,
  calculateUnitPriceIdr,
} from '@/domain/pricing';
import { evaluatePromoCode, findPromoRule } from '@/domain/promo';
import type {
  CartLineItem,
  CartState,
  DrinkCustomization,
  MenuItem,
  OrderTotals,
} from '@/domain/types';

export interface PromoFeedback {
  readonly tone: 'success' | 'error' | 'info';
  readonly message: string;
}

export interface UseCartResult {
  readonly items: readonly CartLineItem[];
  readonly itemCount: number;
  readonly appliedPromoCode: string | null;
  readonly promoFeedback: PromoFeedback | null;
  readonly totals: OrderTotals;
  readonly liveAnnouncement: string;
  readonly addItem: (
    item: MenuItem,
    customization: DrinkCustomization | null,
    quantity?: number,
  ) => void;
  readonly updateQuantity: (signature: string, delta: number) => void;
  readonly removeItem: (signature: string) => void;
  readonly clearCart: () => void;
  readonly applyPromoCode: (rawCode: string) => boolean;
  readonly removePromoCode: () => void;
}

export function useCart(
  repository: CartRepository,
  taxRatePercent: number = TAX_RATE_PERCENT,
): UseCartResult {
  const [cart, setCart] = useState<CartState>(() => repository.load());
  const [promoFeedback, setPromoFeedback] = useState<PromoFeedback | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  useEffect(() => {
    repository.save(cart);
  }, [cart, repository]);

  const subtotalIdr = useMemo(
    () => cart.items.reduce((sum, line) => sum + line.unitPriceIdr * line.quantity, 0),
    [cart.items],
  );

  const activePromoRule = useMemo(() => {
    if (cart.appliedPromoCode === null) {
      return null;
    }
    const rule = findPromoRule(cart.appliedPromoCode, PROMO_RULES);
    if (rule === null || subtotalIdr < rule.minSubtotalIdr) {
      return null;
    }
    return rule;
  }, [cart.appliedPromoCode, subtotalIdr]);

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: cart.items,
        promoRule: activePromoRule,
        taxRatePercent,
      }),
    [cart.items, activePromoRule, taxRatePercent],
  );

  const itemCount = useMemo(
    () => cart.items.reduce((count, line) => count + line.quantity, 0),
    [cart.items],
  );

  const addItem = useCallback(
    (item: MenuItem, customization: DrinkCustomization | null, quantity = 1) => {
      const safeQuantity = Math.max(
        VALIDATION_LIMITS.minLineQuantity,
        Math.min(Math.round(quantity), VALIDATION_LIMITS.maxLineQuantity),
      );
      const signature = buildCartLineSignature(item.id, customization);
      const unitPriceIdr = calculateUnitPriceIdr(item, customization);

      setCart((previous) => {
        const existingIndex = previous.items.findIndex((line) => line.signature === signature);
        if (existingIndex >= 0) {
          const updatedItems = previous.items.map((line, index) => {
            if (index !== existingIndex) {
              return line;
            }
            const nextQty = Math.min(
              line.quantity + safeQuantity,
              VALIDATION_LIMITS.maxLineQuantity,
            );
            return { ...line, quantity: nextQty };
          });
          return { ...previous, items: updatedItems };
        }

        const newLine: CartLineItem = {
          signature,
          menuItemId: item.id,
          name: item.name,
          category: item.category,
          illustrationKey: item.illustrationKey,
          unitPriceIdr,
          quantity: safeQuantity,
          customization,
        };
        return { ...previous, items: [...previous.items, newLine] };
      });

      setLiveAnnouncement(`${item.name} ditambahkan ke keranjang.`);
    },
    [],
  );

  const updateQuantity = useCallback((signature: string, delta: number) => {
    setCart((previous) => {
      const updatedItems = previous.items
        .map((line) => {
          if (line.signature !== signature) {
            return line;
          }
          const nextQuantity = Math.min(line.quantity + delta, VALIDATION_LIMITS.maxLineQuantity);
          return { ...line, quantity: nextQuantity };
        })
        .filter((line) => line.quantity > 0);

      return {
        items: updatedItems,
        appliedPromoCode: updatedItems.length === 0 ? null : previous.appliedPromoCode,
      };
    });
    setLiveAnnouncement('Jumlah pesanan di keranjang diperbarui.');
  }, []);

  const removeItem = useCallback((signature: string) => {
    setCart((previous) => {
      const remaining = previous.items.filter((line) => line.signature !== signature);
      return {
        items: remaining,
        appliedPromoCode: remaining.length === 0 ? null : previous.appliedPromoCode,
      };
    });
    setLiveAnnouncement('Item dihapus dari keranjang.');
  }, []);

  const clearCart = useCallback(() => {
    setCart({ items: [], appliedPromoCode: null });
    setPromoFeedback(null);
    repository.clear();
    setLiveAnnouncement('Keranjang pesanan dikosongkan.');
  }, [repository]);

  const applyPromoCode = useCallback(
    (rawCode: string): boolean => {
      const evaluation = evaluatePromoCode({ rawCode, subtotalIdr });
      if (!evaluation.isValid) {
        setPromoFeedback({ tone: 'error', message: evaluation.message });
        setLiveAnnouncement(evaluation.message);
        return false;
      }

      setCart((previous) => ({ ...previous, appliedPromoCode: evaluation.rule.code }));
      setPromoFeedback({ tone: 'success', message: evaluation.message });
      setLiveAnnouncement(evaluation.message);
      return true;
    },
    [subtotalIdr],
  );

  const removePromoCode = useCallback(() => {
    setCart((previous) => ({ ...previous, appliedPromoCode: null }));
    setPromoFeedback({ tone: 'info', message: 'Kode promo dilepas dari pesanan.' });
    setLiveAnnouncement('Kode promo dilepas dari pesanan.');
  }, []);

  const effectivePromoFeedback = useMemo<PromoFeedback | null>(() => {
    if (cart.appliedPromoCode !== null && activePromoRule === null) {
      const rule = findPromoRule(cart.appliedPromoCode, PROMO_RULES);
      if (rule !== null && subtotalIdr < rule.minSubtotalIdr) {
        const rechecked = evaluatePromoCode({ rawCode: rule.code, subtotalIdr });
        return { tone: 'error', message: rechecked.message };
      }
    }
    return promoFeedback;
  }, [cart.appliedPromoCode, activePromoRule, subtotalIdr, promoFeedback]);

  return {
    items: cart.items,
    itemCount,
    appliedPromoCode: activePromoRule !== null ? activePromoRule.code : cart.appliedPromoCode,
    promoFeedback: effectivePromoFeedback,
    totals,
    liveAnnouncement,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyPromoCode,
    removePromoCode,
  };
}
