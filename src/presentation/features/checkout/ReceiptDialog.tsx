import type { JSX } from 'react';
import { formatIdr, formatWibDateTime } from '@/domain/formatters';
import type { PickupOrder } from '@/domain/types';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { Dialog } from '@/presentation/components/ui/Dialog';
import { formatCustomizationSummary } from '@/presentation/copy/formatCustomizationSummary';
import { COPY_ID, PICKUP_METHOD_LABELS, formatPickupSlotLabel } from '@/presentation/copy/id';

export interface ReceiptDialogProps {
  readonly order: PickupOrder | null;
  readonly onClose: () => void;
}

export function ReceiptDialog({ order, onClose }: ReceiptDialogProps): JSX.Element | null {
  if (order === null) {
    return null;
  }

  return (
    <Dialog
      open
      title={COPY_ID.receipt.title}
      subtitle={`${COPY_ID.brand.name} · ${COPY_ID.brand.locationLine}`}
      closeLabel={COPY_ID.receipt.closeLabel}
      onClose={onClose}
      className="print-receipt-dialog"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-warm bg-canvas p-4">
          <div>
            <p className="text-xs font-medium tracking-wider text-ink-muted uppercase">
              {COPY_ID.receipt.ticketLabel}
            </p>
            <p className="font-mono text-2xl font-bold tracking-tight text-ink">
              {order.ticketNumber}
            </p>
          </div>
          <Badge tone="success">{COPY_ID.receipt.statusReceived}</Badge>
        </div>

        <ol
          aria-label={COPY_ID.receipt.statusLabel}
          className="grid grid-cols-3 gap-2 text-center text-xs"
        >
          <li className="rounded-lg border border-success/30 bg-success-soft px-2 py-2 font-semibold text-success">
            1. {COPY_ID.receipt.statusStepReceived}
          </li>
          <li className="rounded-lg border border-border-warm bg-surface px-2 py-2 text-ink-muted">
            2. {COPY_ID.receipt.statusStepBrewing}
          </li>
          <li className="rounded-lg border border-border-warm bg-surface px-2 py-2 text-ink-muted">
            3. {COPY_ID.receipt.statusStepReady}
          </li>
        </ol>

        <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border-warm bg-surface p-4 text-xs">
          <div>
            <dt className="text-ink-muted">{COPY_ID.receipt.customerLabel}</dt>
            <dd className="mt-0.5 font-semibold text-ink">{order.customerName}</dd>
          </div>
          <div>
            <dt className="text-ink-muted">{COPY_ID.receipt.methodLabel}</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {PICKUP_METHOD_LABELS[order.pickupMethod]}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">{COPY_ID.receipt.pickupTimeLabel}</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {formatPickupSlotLabel(order.pickupSlot)}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">{COPY_ID.receipt.createdAtLabel}</dt>
            <dd className="mt-0.5 font-semibold text-ink tabular-nums">
              {formatWibDateTime(order.createdAtIso)}
            </dd>
          </div>
        </dl>

        <div className="space-y-2">
          <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
            Rincian Pesanan
          </h3>
          <ul className="divide-y divide-border-warm rounded-xl border border-border-warm bg-surface">
            {order.items.map((line) => {
              const summary = formatCustomizationSummary(line.customization);
              return (
                <li
                  key={line.signature}
                  className="flex items-start justify-between gap-3 p-3 text-sm"
                >
                  <div className="space-y-0.5">
                    <p className="font-medium text-ink">
                      {line.quantity}× {line.name}
                    </p>
                    {summary.length > 0 ? (
                      <p className="text-xs text-ink-muted">{summary}</p>
                    ) : null}
                    {line.customization !== null && line.customization.baristaNote.length > 0 ? (
                      <p className="text-xs italic text-accent">
                        Catatan: &ldquo;{line.customization.baristaNote}&rdquo;
                      </p>
                    ) : null}
                  </div>
                  <p className="shrink-0 font-medium text-ink tabular-nums">
                    {formatIdr(line.unitPriceIdr * line.quantity)}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        <dl className="space-y-1.5 rounded-xl border border-border-warm bg-canvas p-4 text-sm">
          <div className="flex justify-between text-ink-muted">
            <dt>{COPY_ID.cart.subtotalLabel}</dt>
            <dd className="tabular-nums">{formatIdr(order.totals.subtotalIdr)}</dd>
          </div>
          {order.totals.discountIdr > 0 ? (
            <div className="flex justify-between font-medium text-success">
              <dt>
                {COPY_ID.cart.discountLabel}
                {order.appliedPromoCode !== null ? ` (${order.appliedPromoCode})` : ''}
              </dt>
              <dd className="tabular-nums">−{formatIdr(order.totals.discountIdr)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between text-ink-muted">
            <dt>{COPY_ID.cart.taxLabel}</dt>
            <dd className="tabular-nums">{formatIdr(order.totals.taxIdr)}</dd>
          </div>
          <div className="flex justify-between border-t border-border-warm pt-2 text-base font-semibold text-ink">
            <dt>{COPY_ID.cart.totalLabel}</dt>
            <dd className="tabular-nums">{formatIdr(order.totals.totalIdr)}</dd>
          </div>
        </dl>

        <p className="text-center text-[11px] text-ink-muted">
          {COPY_ID.receipt.simulationFootnote}
        </p>

        <div className="no-print flex items-center justify-end gap-2.5 border-t border-border-warm pt-4">
          <Button
            variant="secondary"
            onClick={() => {
              window.print();
            }}
          >
            {COPY_ID.receipt.printButton}
          </Button>
          <Button onClick={onClose}>{COPY_ID.receipt.doneButton}</Button>
        </div>
      </div>
    </Dialog>
  );
}
