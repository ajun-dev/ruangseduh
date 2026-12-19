import { useId, useState, type JSX, type SyntheticEvent } from 'react';
import { PICKUP_TIME_SLOTS, VALIDATION_LIMITS } from '@/domain/constants';
import { formatIdr } from '@/domain/formatters';
import { checkoutInputSchema } from '@/domain/schemas';
import type {
  CartLineItem,
  CheckoutInput,
  OrderTotals,
  PickupMethod,
  PickupTimeSlot,
} from '@/domain/types';
import { Button } from '@/presentation/components/ui/Button';
import { Dialog } from '@/presentation/components/ui/Dialog';
import { Input } from '@/presentation/components/ui/Input';
import { formatCustomizationSummary } from '@/presentation/copy/formatCustomizationSummary';
import { COPY_ID, PICKUP_METHOD_LABELS, formatPickupSlotLabel } from '@/presentation/copy/id';

export interface CheckoutDialogProps {
  readonly open: boolean;
  readonly items: readonly CartLineItem[];
  readonly totals: OrderTotals;
  readonly appliedPromoCode: string | null;
  readonly onClose: () => void;
  readonly onBackToCart: () => void;
  readonly onSubmitOrder: (input: CheckoutInput) => void;
}

const PICKUP_METHODS: readonly PickupMethod[] = ['counter', 'dine_in'];

export function CheckoutDialog({
  open,
  items,
  totals,
  appliedPromoCode,
  onClose,
  onBackToCart,
  onSubmitOrder,
}: CheckoutDialogProps): JSX.Element | null {
  const [customerName, setCustomerName] = useState<string>('');
  const [pickupMethod, setPickupMethod] = useState<PickupMethod>('counter');
  const [pickupSlot, setPickupSlot] = useState<PickupTimeSlot>('asap');
  const [nameError, setNameError] = useState<string>('');
  const slotSelectId = useId();

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const parsed = checkoutInputSchema.safeParse({
      customerName,
      pickupMethod,
      pickupSlot,
    });

    if (!parsed.success) {
      const nameIssue = parsed.error.issues.find((issue) => issue.path[0] === 'customerName');
      setNameError(
        nameIssue?.message ?? parsed.error.issues[0]?.message ?? 'Periksa kembali data pemesanan.',
      );
      return;
    }

    setNameError('');
    setCustomerName('');
    onSubmitOrder(parsed.data);
  };

  return (
    <Dialog
      open={open}
      title={COPY_ID.checkout.title}
      subtitle="Ambil pesanan langsung di kedai tanpa antre panjang"
      closeLabel={COPY_ID.checkout.closeLabel}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div
          role="note"
          className="rounded-xl border border-border-warm bg-surface-subtle px-4 py-3 text-xs leading-relaxed text-ink-muted"
        >
          {COPY_ID.checkout.simulationNotice}
        </div>

        <Input
          label={COPY_ID.checkout.customerNameLabel}
          placeholder={COPY_ID.checkout.customerNamePlaceholder}
          value={customerName}
          maxLength={VALIDATION_LIMITS.maxCustomerNameLength}
          error={nameError}
          required
          onChange={(event) => {
            setCustomerName(event.target.value);
            if (nameError.length > 0) {
              setNameError('');
            }
          }}
        />

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-ink">
            {COPY_ID.checkout.pickupMethodLegend}
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {PICKUP_METHODS.map((methodOption) => {
              const isChecked = pickupMethod === methodOption;
              return (
                <label
                  key={methodOption}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                    isChecked
                      ? 'border-accent bg-accent-soft font-medium text-ink'
                      : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
                  }`}
                >
                  <input
                    type="radio"
                    name="pickup-method"
                    value={methodOption}
                    checked={isChecked}
                    onChange={() => {
                      setPickupMethod(methodOption);
                    }}
                    className="accent-accent"
                  />
                  <span>{PICKUP_METHOD_LABELS[methodOption]}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-1.5">
          <label htmlFor={slotSelectId} className="block text-sm font-medium text-ink">
            {COPY_ID.checkout.pickupSlotLabel}
          </label>
          <select
            id={slotSelectId}
            value={pickupSlot}
            onChange={(event) => {
              setPickupSlot(event.target.value as PickupTimeSlot);
            }}
            className="w-full rounded-lg border border-border-warm bg-surface px-3.5 py-2 text-sm text-ink"
          >
            {PICKUP_TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {formatPickupSlotLabel(slot)}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2.5 rounded-xl border border-border-warm bg-canvas p-4">
          <h3 className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
            {COPY_ID.checkout.summaryHeading}
          </h3>
          <ul className="space-y-1.5 text-xs text-ink">
            {items.map((line) => {
              const details = formatCustomizationSummary(line.customization);
              return (
                <li key={line.signature} className="flex justify-between gap-2">
                  <span className="text-ink-muted">
                    <strong className="font-medium text-ink">
                      {line.quantity}× {line.name}
                    </strong>
                    {details.length > 0 ? ` (${details})` : ''}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatIdr(line.unitPriceIdr * line.quantity)}
                  </span>
                </li>
              );
            })}
          </ul>
          <dl className="space-y-1 border-t border-border-warm pt-2.5 text-xs">
            <div className="flex justify-between text-ink-muted">
              <dt>{COPY_ID.cart.subtotalLabel}</dt>
              <dd className="tabular-nums">{formatIdr(totals.subtotalIdr)}</dd>
            </div>
            {totals.discountIdr > 0 ? (
              <div className="flex justify-between text-success">
                <dt>
                  {COPY_ID.cart.discountLabel}
                  {appliedPromoCode !== null ? ` (${appliedPromoCode})` : ''}
                </dt>
                <dd className="tabular-nums">−{formatIdr(totals.discountIdr)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between text-ink-muted">
              <dt>{COPY_ID.cart.taxLabel}</dt>
              <dd className="tabular-nums">{formatIdr(totals.taxIdr)}</dd>
            </div>
            <div className="flex justify-between pt-1 text-sm font-semibold text-ink">
              <dt>{COPY_ID.cart.totalLabel}</dt>
              <dd className="tabular-nums">{formatIdr(totals.totalIdr)}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border-warm pt-4">
          <Button variant="secondary" onClick={onBackToCart}>
            {COPY_ID.checkout.backButton}
          </Button>
          <Button type="submit" size="lg">
            {COPY_ID.checkout.submitButton}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
