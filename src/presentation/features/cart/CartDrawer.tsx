import { useState, type JSX, type SyntheticEvent } from 'react';
import type { PromoFeedback } from '@/application/useCart';
import { VALIDATION_LIMITS } from '@/domain/constants';
import { formatIdr } from '@/domain/formatters';
import type { CartLineItem, OrderTotals } from '@/domain/types';
import { MenuIllustration } from '@/presentation/components/illustrations/MenuIllustration';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { Drawer } from '@/presentation/components/ui/Drawer';
import { Input } from '@/presentation/components/ui/Input';
import { formatCustomizationSummary } from '@/presentation/copy/formatCustomizationSummary';
import { COPY_ID } from '@/presentation/copy/id';

export interface CartDrawerProps {
  readonly open: boolean;
  readonly items: readonly CartLineItem[];
  readonly appliedPromoCode: string | null;
  readonly promoFeedback: PromoFeedback | null;
  readonly totals: OrderTotals;
  readonly onClose: () => void;
  readonly onUpdateQuantity: (signature: string, delta: number) => void;
  readonly onRemoveItem: (signature: string) => void;
  readonly onClearCart: () => void;
  readonly onApplyPromo: (rawCode: string) => boolean;
  readonly onRemovePromo: () => void;
  readonly onProceedCheckout: () => void;
}

const PROMO_TONE_CLASSES: Readonly<Record<PromoFeedback['tone'], string>> = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-ink-muted',
};

export function CartDrawer({
  open,
  items,
  appliedPromoCode,
  promoFeedback,
  totals,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onApplyPromo,
  onRemovePromo,
  onProceedCheckout,
}: CartDrawerProps): JSX.Element | null {
  const [promoInput, setPromoInput] = useState<string>('');

  const handlePromoSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const applied = onApplyPromo(promoInput);
    if (applied) {
      setPromoInput('');
    }
  };

  return (
    <Drawer
      open={open}
      title={COPY_ID.cart.title}
      subtitle={items.length > 0 ? `${String(items.length)} baris pesanan` : ''}
      closeLabel={COPY_ID.cart.closeLabel}
      onClose={onClose}
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-14 text-center">
          <p className="font-display text-lg font-semibold text-ink">{COPY_ID.cart.emptyTitle}</p>
          <p className="mt-2 max-w-xs text-sm text-ink-muted">{COPY_ID.cart.emptyDescription}</p>
          <div className="mt-5">
            <Button variant="secondary" onClick={onClose}>
              {COPY_ID.cart.browseMenuCta}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
              Daftar Sajian
            </span>
            <Button variant="ghost" size="sm" onClick={onClearCart}>
              {COPY_ID.cart.clearCartButton}
            </Button>
          </div>

          <ul className="divide-y divide-border-warm rounded-xl border border-border-warm bg-canvas/50">
            {items.map((line) => {
              const summary = formatCustomizationSummary(line.customization);
              const lineTotalIdr = line.unitPriceIdr * line.quantity;

              return (
                <li key={line.signature} className="space-y-3 p-3.5">
                  <div className="flex items-start gap-3">
                    <MenuIllustration
                      illustrationKey={line.illustrationKey}
                      className="h-14 w-14 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display text-sm font-semibold text-ink">{line.name}</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`${COPY_ID.cart.removeItemLabel} ${line.name}`}
                          onClick={() => {
                            onRemoveItem(line.signature);
                          }}
                        >
                          Hapus
                        </Button>
                      </div>
                      {summary.length > 0 ? (
                        <p className="text-xs text-ink-muted">{summary}</p>
                      ) : null}
                      {line.customization !== null && line.customization.baristaNote.length > 0 ? (
                        <p className="text-xs italic text-accent">
                          Catatan: &ldquo;{line.customization.baristaNote}&rdquo;
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        aria-label={`Kurangi jumlah ${line.name}`}
                        onClick={() => {
                          onUpdateQuantity(line.signature, -1);
                        }}
                      >
                        −
                      </Button>
                      <span className="min-w-7 text-center text-sm font-semibold text-ink tabular-nums">
                        {line.quantity}
                      </span>
                      <Button
                        variant="secondary"
                        size="sm"
                        aria-label={`Tambah jumlah ${line.name}`}
                        disabled={line.quantity >= VALIDATION_LIMITS.maxLineQuantity}
                        onClick={() => {
                          onUpdateQuantity(line.signature, 1);
                        }}
                      >
                        +
                      </Button>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-ink tabular-nums">
                        {formatIdr(lineTotalIdr)}
                      </p>
                      <p className="text-[11px] text-ink-muted tabular-nums">
                        {formatIdr(line.unitPriceIdr)} / item
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="space-y-2.5 rounded-xl border border-border-warm bg-surface p-4">
            <form onSubmit={handlePromoSubmit} className="space-y-2.5" noValidate>
              <Input
                label={COPY_ID.cart.promoLabel}
                placeholder={COPY_ID.cart.promoPlaceholder}
                value={promoInput}
                maxLength={VALIDATION_LIMITS.maxPromoCodeLength}
                hint={COPY_ID.cart.promoHint}
                onChange={(event) => {
                  setPromoInput(event.target.value);
                }}
              />
              <div className="flex items-center gap-2">
                <Button type="submit" variant="secondary" size="sm">
                  {COPY_ID.cart.promoApplyButton}
                </Button>
                {appliedPromoCode !== null ? (
                  <div className="flex items-center gap-2">
                    <Badge tone="success">{appliedPromoCode}</Badge>
                    <Button variant="ghost" size="sm" onClick={onRemovePromo}>
                      {COPY_ID.cart.promoRemoveButton}
                    </Button>
                  </div>
                ) : null}
              </div>
            </form>

            {promoFeedback !== null ? (
              <p
                role="status"
                aria-live="polite"
                className={`text-xs font-medium ${PROMO_TONE_CLASSES[promoFeedback.tone]}`}
              >
                {promoFeedback.message}
              </p>
            ) : null}
          </div>

          <dl className="space-y-2 rounded-xl border border-border-warm bg-canvas p-4 text-sm">
            <div className="flex justify-between text-ink-muted">
              <dt>{COPY_ID.cart.subtotalLabel}</dt>
              <dd className="tabular-nums">{formatIdr(totals.subtotalIdr)}</dd>
            </div>
            {totals.discountIdr > 0 ? (
              <div className="flex justify-between font-medium text-success">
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
            <div className="flex justify-between border-t border-border-warm pt-2.5 text-base font-semibold text-ink">
              <dt>{COPY_ID.cart.totalLabel}</dt>
              <dd className="tabular-nums">{formatIdr(totals.totalIdr)}</dd>
            </div>
          </dl>

          <Button size="lg" fullWidth onClick={onProceedCheckout}>
            {COPY_ID.cart.proceedCheckoutButton}
          </Button>
        </div>
      )}
    </Drawer>
  );
}
