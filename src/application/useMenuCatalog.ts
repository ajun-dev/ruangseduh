import { useCallback, useEffect, useState } from 'react';
import type { MenuCatalogProvider } from '@/domain/ports';
import type { MenuCatalog, MenuCategory, MenuItem } from '@/domain/types';
import { mapProblemToIndonesianNotice } from '@/infrastructure/problemDetails';

export type CatalogStatus = 'loading' | 'ready' | 'error';

export type MenuSortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';

export interface MenuFilterCriteria {
  readonly category: MenuCategory | 'all';
  readonly searchQuery: string;
  readonly oatMilkOnly: boolean;
  readonly singleOriginOnly: boolean;
  readonly caffeineFreeOnly: boolean;
  readonly sortBy: MenuSortOption;
}

export interface UseMenuCatalogState {
  readonly catalog: MenuCatalog | null;
  readonly status: CatalogStatus;
  readonly source: 'network' | 'fallback' | null;
  readonly noticeMessage: string | null;
  readonly reload: () => void;
}

export function filterAndSortMenuItems(
  items: readonly MenuItem[],
  criteria: MenuFilterCriteria,
): readonly MenuItem[] {
  const normalizedQuery = criteria.searchQuery.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (criteria.category !== 'all' && item.category !== criteria.category) {
      return false;
    }
    if (criteria.oatMilkOnly && !item.attributes.oatMilkAvailable) {
      return false;
    }
    if (criteria.singleOriginOnly && !item.attributes.singleOrigin) {
      return false;
    }
    if (criteria.caffeineFreeOnly && !item.attributes.caffeineFree) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const searchableText = [item.name, item.description, item.origin ?? '', ...item.tastingNotes]
        .join(' ')
        .toLowerCase();

      if (!searchableText.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  if (criteria.sortBy === 'price_asc') {
    sorted.sort((left, right) => left.basePriceIdr - right.basePriceIdr);
  } else if (criteria.sortBy === 'price_desc') {
    sorted.sort((left, right) => right.basePriceIdr - left.basePriceIdr);
  } else if (criteria.sortBy === 'name_asc') {
    sorted.sort((left, right) => left.name.localeCompare(right.name, 'id-ID'));
  } else {
    sorted.sort((left, right) => Number(right.isFeatured) - Number(left.isFeatured));
  }

  return sorted;
}

export function useMenuCatalog(provider: MenuCatalogProvider): UseMenuCatalogState {
  const [catalog, setCatalog] = useState<MenuCatalog | null>(null);
  const [status, setStatus] = useState<CatalogStatus>('loading');
  const [source, setSource] = useState<'network' | 'fallback' | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const reload = useCallback(() => {
    setReloadToken((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    setStatus('loading');

    provider
      .loadCatalog(controller.signal)
      .then((result) => {
        if (!isActive) {
          return;
        }
        setCatalog(result.catalog);
        setSource(result.source);
        setNoticeMessage(
          result.problem !== null ? mapProblemToIndonesianNotice(result.problem) : null,
        );
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (!isActive || (error instanceof DOMException && error.name === 'AbortError')) {
          return;
        }
        setStatus('error');
        setNoticeMessage(
          'Terjadi kendala saat memuat katalog menu. Silakan muat ulang untuk mencoba lagi.',
        );
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [provider, reloadToken]);

  return {
    catalog,
    status,
    source,
    noticeMessage,
    reload,
  };
}
