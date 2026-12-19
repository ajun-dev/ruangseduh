import { useId, useMemo, useState, type JSX } from 'react';
import { useDebouncedValue } from '@/application/useDebouncedValue';
import {
  filterAndSortMenuItems,
  type CatalogStatus,
  type MenuSortOption,
} from '@/application/useMenuCatalog';
import { VALIDATION_LIMITS } from '@/domain/constants';
import type { MenuCatalog, MenuCategory, MenuItem } from '@/domain/types';
import { Button } from '@/presentation/components/ui/Button';
import { Input } from '@/presentation/components/ui/Input';
import { CATEGORY_LABELS, COPY_ID } from '@/presentation/copy/id';
import { MenuCard } from './MenuCard';
import { MenuSkeletonGrid } from './MenuSkeletonGrid';

export interface MenuSectionProps {
  readonly catalog: MenuCatalog | null;
  readonly status: CatalogStatus;
  readonly noticeMessage: string | null;
  readonly onReload: () => void;
  readonly onSelectItem: (item: MenuItem) => void;
}

const CATEGORIES: readonly (MenuCategory | 'all')[] = [
  'all',
  'espresso',
  'manual_brew',
  'non_coffee',
  'coffee_beans',
  'pastry',
];

export function MenuSection({
  catalog,
  status,
  noticeMessage,
  onReload,
  onSelectItem,
}: MenuSectionProps): JSX.Element {
  const [category, setCategory] = useState<MenuCategory | 'all'>('all');
  const [searchInput, setSearchInput] = useState<string>('');
  const [oatMilkOnly, setOatMilkOnly] = useState<boolean>(false);
  const [singleOriginOnly, setSingleOriginOnly] = useState<boolean>(false);
  const [caffeineFreeOnly, setCaffeineFreeOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<MenuSortOption>('featured');
  const sortSelectId = useId();

  const debouncedQuery = useDebouncedValue(searchInput, 200);

  const visibleItems = useMemo(() => {
    if (catalog === null) {
      return [];
    }
    return filterAndSortMenuItems(catalog.items, {
      category,
      searchQuery: debouncedQuery,
      oatMilkOnly,
      singleOriginOnly,
      caffeineFreeOnly,
      sortBy,
    });
  }, [catalog, category, debouncedQuery, oatMilkOnly, singleOriginOnly, caffeineFreeOnly, sortBy]);

  const hasActiveFilters =
    category !== 'all' ||
    searchInput.trim().length > 0 ||
    oatMilkOnly ||
    singleOriginOnly ||
    caffeineFreeOnly ||
    sortBy !== 'featured';

  const resetFilters = (): void => {
    setCategory('all');
    setSearchInput('');
    setOatMilkOnly(false);
    setSingleOriginOnly(false);
    setCaffeineFreeOnly(false);
    setSortBy('featured');
  };

  return (
    <section
      id="katalog-menu"
      aria-labelledby="menu-section-heading"
      className="no-print mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2
            id="menu-section-heading"
            className="font-display text-2xl font-semibold text-ink sm:text-3xl"
          >
            {COPY_ID.menu.sectionTitle}
          </h2>
          <p className="text-sm text-ink-muted">{COPY_ID.menu.sectionSubtitle}</p>
        </div>
        {catalog !== null ? (
          <p className="text-xs font-medium text-ink-muted tabular-nums">
            Menampilkan {visibleItems.length} dari {catalog.items.length} sajian
          </p>
        ) : null}
      </div>

      {noticeMessage !== null ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/25 bg-accent-soft px-4 py-3 text-sm text-ink"
        >
          <p>{noticeMessage}</p>
          <Button variant="secondary" size="sm" onClick={onReload}>
            {COPY_ID.menu.retryButton}
          </Button>
        </div>
      ) : null}

      <div className="space-y-4 rounded-2xl border border-border-warm bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori menu">
          {CATEGORIES.map((categoryKey) => {
            const isSelected = category === categoryKey;
            return (
              <button
                key={categoryKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setCategory(categoryKey);
                }}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  isSelected
                    ? 'border-accent bg-accent text-white'
                    : 'border-border-warm bg-canvas text-ink hover:bg-surface-subtle'
                }`}
              >
                {CATEGORY_LABELS[categoryKey]}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <Input
              label={COPY_ID.menu.searchLabel}
              placeholder={COPY_ID.menu.searchPlaceholder}
              value={searchInput}
              maxLength={VALIDATION_LIMITS.maxSearchQueryLength}
              onChange={(event) => {
                setSearchInput(event.target.value);
              }}
            />
          </div>
          <div className="space-y-1.5 md:col-span-3">
            <label htmlFor={sortSelectId} className="block text-sm font-medium text-ink">
              {COPY_ID.menu.sortLabel}
            </label>
            <select
              id={sortSelectId}
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as MenuSortOption);
              }}
              className="w-full rounded-lg border border-border-warm bg-surface px-3 py-2 text-sm text-ink"
            >
              <option value="featured">{COPY_ID.menu.sortOptions.featured}</option>
              <option value="price_asc">{COPY_ID.menu.sortOptions.price_asc}</option>
              <option value="price_desc">{COPY_ID.menu.sortOptions.price_desc}</option>
              <option value="name_asc">{COPY_ID.menu.sortOptions.name_asc}</option>
            </select>
          </div>
          <div className="flex justify-end md:col-span-3">
            {hasActiveFilters ? (
              <Button variant="ghost" size="md" onClick={resetFilters} fullWidth>
                {COPY_ID.menu.resetFilters}
              </Button>
            ) : null}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-2 pt-1"
          role="group"
          aria-label="Filter atribut minuman"
        >
          <button
            type="button"
            aria-pressed={oatMilkOnly}
            onClick={() => {
              setOatMilkOnly((current) => !current);
            }}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              oatMilkOnly
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-border-warm bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {COPY_ID.menu.attributeFilters.oatMilk}
          </button>
          <button
            type="button"
            aria-pressed={singleOriginOnly}
            onClick={() => {
              setSingleOriginOnly((current) => !current);
            }}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              singleOriginOnly
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-border-warm bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {COPY_ID.menu.attributeFilters.singleOrigin}
          </button>
          <button
            type="button"
            aria-pressed={caffeineFreeOnly}
            onClick={() => {
              setCaffeineFreeOnly((current) => !current);
            }}
            className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              caffeineFreeOnly
                ? 'border-accent bg-accent-soft text-accent'
                : 'border-border-warm bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {COPY_ID.menu.attributeFilters.caffeineFree}
          </button>
        </div>
      </div>

      {status === 'loading' ? <MenuSkeletonGrid /> : null}

      {status === 'error' ? (
        <div className="rounded-2xl border border-danger/25 bg-danger-soft p-8 text-center">
          <h3 className="font-display text-xl font-semibold text-ink">{COPY_ID.menu.errorTitle}</h3>
          <p className="mt-2 text-sm text-ink-muted">{noticeMessage}</p>
          <div className="mt-4">
            <Button onClick={onReload}>{COPY_ID.menu.retryButton}</Button>
          </div>
        </div>
      ) : null}

      {status === 'ready' && visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-border-warm bg-surface p-10 text-center">
          <h3 className="font-display text-xl font-semibold text-ink">{COPY_ID.menu.emptyTitle}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            {COPY_ID.menu.emptyDescription}
          </p>
          <div className="mt-5">
            <Button variant="secondary" onClick={resetFilters}>
              {COPY_ID.menu.resetFilters}
            </Button>
          </div>
        </div>
      ) : null}

      {status === 'ready' && visibleItems.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((item) => (
            <MenuCard key={item.id} item={item} onSelectItem={onSelectItem} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
