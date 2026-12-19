import type { CartLineItem, CheckoutInput, OrderTotals, PickupOrder } from './types';

export interface CreatePickupOrderParams {
  readonly input: CheckoutInput;
  readonly items: readonly CartLineItem[];
  readonly appliedPromoCode: string | null;
  readonly totals: OrderTotals;
  readonly createdAtIso: string;
  readonly sequenceSeed: number;
}

/**
 * Derives a deterministic 4-digit pickup ticket code (#RS-XXXX) from order content,
 * timestamp, and sequence seed so ticket generation is pure and unit-testable.
 */
export function generateDeterministicTicketNumber(seedSource: string): string {
  let hash = 2166136261;
  for (let index = 0; index < seedSource.length; index += 1) {
    hash ^= seedSource.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  const numericCode = (Math.abs(hash) % 9000) + 1000;
  return `#RS-${String(numericCode)}`;
}

export function createPickupOrder(params: CreatePickupOrderParams): PickupOrder {
  const { input, items, appliedPromoCode, totals, createdAtIso, sequenceSeed } = params;
  const seed = `${createdAtIso}|${input.customerName}|${String(sequenceSeed)}|${String(totals.totalIdr)}`;

  return {
    ticketNumber: generateDeterministicTicketNumber(seed),
    createdAtIso,
    status: 'received',
    customerName: input.customerName.trim(),
    pickupMethod: input.pickupMethod,
    pickupSlot: input.pickupSlot,
    items: items.map((line) => ({ ...line })),
    appliedPromoCode,
    totals,
  };
}
