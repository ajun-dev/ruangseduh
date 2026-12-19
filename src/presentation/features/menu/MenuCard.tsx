import type { JSX } from 'react';
import { formatIdr } from '@/domain/formatters';
import type { MenuItem } from '@/domain/types';
import { MenuIllustration } from '@/presentation/components/illustrations/MenuIllustration';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { CATEGORY_LABELS, COPY_ID } from '@/presentation/copy/id';

export interface MenuCardProps {
  readonly item: MenuItem;
  readonly onSelectItem: (item: MenuItem) => void;
}

export function MenuCard({ item, onSelectItem }: MenuCardProps): JSX.Element {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border-warm bg-surface p-5 transition-colors hover:border-accent/40">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <MenuIllustration illustrationKey={item.illustrationKey} className="h-20 w-20 shrink-0" />
          <div className="flex flex-wrap justify-end gap-1.5">
            <Badge tone="neutral">{CATEGORY_LABELS[item.category]}</Badge>
            {item.attributes.singleOrigin ? <Badge tone="accent">Single Origin</Badge> : null}
            {item.attributes.caffeineFree ? <Badge tone="success">Non-Kafein</Badge> : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-lg leading-snug font-semibold text-ink">{item.name}</h3>
          {item.origin !== null ? (
            <p className="text-xs font-medium text-accent">{item.origin}</p>
          ) : null}
          <p className="text-sm leading-relaxed text-ink-muted">{item.description}</p>
        </div>

        <div className="flex flex-wrap gap-1.5" aria-label="Catatan rasa">
          {item.tastingNotes.map((note) => (
            <span
              key={note}
              className="rounded-md bg-surface-subtle px-2 py-0.5 text-xs text-ink-muted"
            >
              {note}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-3 border-t border-border-warm/70 pt-4">
        <div>
          <p className="text-base font-semibold text-ink tabular-nums">
            {formatIdr(item.basePriceIdr)}
          </p>
          <p className="text-xs text-ink-muted">
            {item.servingSizeLabel}
            {item.attributes.oatMilkAvailable ? ' · Oat Milk tersedia' : ''}
          </p>
        </div>
        <Button
          size="sm"
          variant={item.customization.isCustomizable ? 'primary' : 'secondary'}
          onClick={() => {
            onSelectItem(item);
          }}
        >
          {item.customization.isCustomizable
            ? COPY_ID.menu.customizeButton
            : COPY_ID.menu.quickAddButton}
        </Button>
      </div>
    </article>
  );
}
