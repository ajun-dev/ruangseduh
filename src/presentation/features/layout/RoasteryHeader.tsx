import type { JSX } from 'react';
import { formatIdr } from '@/domain/formatters';
import { Button } from '@/presentation/components/ui/Button';
import { COPY_ID } from '@/presentation/copy/id';

export type ActiveTab = 'menu' | 'brew' | 'history';

export interface RoasteryHeaderProps {
  readonly activeTab: ActiveTab;
  readonly onSelectTab: (tab: ActiveTab) => void;
  readonly cartItemCount: number;
  readonly cartSubtotalIdr: number;
  readonly orderHistoryCount: number;
  readonly onOpenCart: () => void;
}

export function RoasteryHeader({
  activeTab,
  onSelectTab,
  cartItemCount,
  cartSubtotalIdr,
  orderHistoryCount,
  onOpenCart,
}: RoasteryHeaderProps): JSX.Element {
  const navItems: readonly {
    readonly id: ActiveTab;
    readonly label: string;
    readonly count?: number;
  }[] = [
    { id: 'menu', label: COPY_ID.navigation.menuTab },
    { id: 'brew', label: COPY_ID.navigation.brewTab },
    { id: 'history', label: COPY_ID.navigation.historyTab, count: orderHistoryCount },
  ];

  return (
    <header className="no-print sticky top-0 z-30 border-b border-border-warm bg-surface/95 backdrop-blur-xs">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {COPY_ID.navigation.skipToMain}
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <svg
            viewBox="0 0 36 36"
            aria-hidden="true"
            focusable="false"
            className="h-9 w-9 shrink-0"
          >
            <rect width="36" height="36" rx="10" fill="#1F1915" />
            <path d="M10 11h16l-6 10h-4l-6-10Z" fill="#FAF7F2" />
            <circle cx="18" cy="25.5" r="2.2" fill="#D49556" />
          </svg>
          <div>
            <p className="font-display text-lg leading-tight font-semibold tracking-tight text-ink">
              {COPY_ID.brand.name}
            </p>
            <p className="text-xs text-ink-muted">{COPY_ID.brand.subtitle}</p>
          </div>
        </div>

        <nav aria-label="Navigasi utama" className="order-3 flex w-full gap-1 sm:order-2 sm:w-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectTab(item.id);
                }}
                className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:flex-none sm:text-sm ${
                  isActive
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                <span>{item.label}</span>
                {item.count !== undefined && item.count > 0 ? (
                  <span className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-ink tabular-nums">
                    {item.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="order-2 sm:order-3">
          <Button
            variant="primary"
            size="md"
            onClick={onOpenCart}
            aria-label={`${COPY_ID.navigation.cartButton} (${String(cartItemCount)} item)`}
          >
            <span>{COPY_ID.navigation.cartButton}</span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold tabular-nums">
              {cartItemCount}
            </span>
            {cartSubtotalIdr > 0 ? (
              <span className="hidden border-l border-white/25 pl-2 text-xs font-semibold tabular-nums md:inline">
                {formatIdr(cartSubtotalIdr)}
              </span>
            ) : null}
          </Button>
        </div>
      </div>
    </header>
  );
}
