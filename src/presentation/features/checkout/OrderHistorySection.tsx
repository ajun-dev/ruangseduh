import type { JSX } from 'react';
import { formatIdr, formatWibDateTime } from '@/domain/formatters';
import type { PickupOrder } from '@/domain/types';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { COPY_ID, PICKUP_METHOD_LABELS, formatPickupSlotLabel } from '@/presentation/copy/id';

export interface OrderHistorySectionProps {
  readonly orders: readonly PickupOrder[];
  readonly onViewReceipt: (order: PickupOrder) => void;
  readonly onClearHistory: () => void;
  readonly onBrowseMenu: () => void;
}

export function OrderHistorySection({
  orders,
  onViewReceipt,
  onClearHistory,
  onBrowseMenu,
}: OrderHistorySectionProps): JSX.Element {
  return (
    <section
      aria-labelledby="history-heading"
      className="no-print mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1
            id="history-heading"
            className="font-display text-2xl font-semibold text-ink sm:text-3xl"
          >
            {COPY_ID.history.sectionTitle}
          </h1>
          <p className="text-sm text-ink-muted">{COPY_ID.history.sectionSubtitle}</p>
        </div>
        {orders.length > 0 ? (
          <Button variant="ghost" size="sm" onClick={onClearHistory}>
            {COPY_ID.history.clearHistoryButton}
          </Button>
        ) : null}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface p-10 text-center">
          <h2 className="font-display text-xl font-semibold text-ink">
            {COPY_ID.history.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            {COPY_ID.history.emptyDescription}
          </p>
          <div className="mt-5">
            <Button onClick={onBrowseMenu}>{COPY_ID.cart.browseMenuCta}</Button>
          </div>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const totalCups = order.items.reduce((sum, line) => sum + line.quantity, 0);
            return (
              <li
                key={`${order.ticketNumber}-${order.createdAtIso}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border-warm bg-surface p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-base font-bold text-ink">
                      {order.ticketNumber}
                    </span>
                    <Badge tone="success">{COPY_ID.receipt.statusReceived}</Badge>
                    <span className="text-xs text-ink-muted tabular-nums">
                      {formatWibDateTime(order.createdAtIso)}
                    </span>
                  </div>
                  <p className="text-sm text-ink">
                    {order.customerName} · {PICKUP_METHOD_LABELS[order.pickupMethod]} ·{' '}
                    {formatPickupSlotLabel(order.pickupSlot)}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {totalCups} item (
                    {order.items.map((line) => `${String(line.quantity)}× ${line.name}`).join(', ')}
                    )
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="text-base font-semibold text-ink tabular-nums">
                    {formatIdr(order.totals.totalIdr)}
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onViewReceipt(order);
                    }}
                  >
                    {COPY_ID.history.viewReceiptButton}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
