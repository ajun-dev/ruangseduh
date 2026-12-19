import { CATALOG_FETCH_TIMEOUT_MS, MENU_CATALOG_ENDPOINT } from '@/domain/constants';
import type { MenuCatalogLoadResult, MenuCatalogProvider } from '@/domain/ports';
import { menuCatalogSchema } from '@/domain/schemas';
import type { MenuCatalog, ProblemDetails } from '@/domain/types';
import { FALLBACK_MENU_CATALOG } from './fallbackMenuCatalog';
import {
  createHttpStatusProblem,
  createSchemaValidationProblem,
  normalizeFetchErrorToProblemDetails,
} from './problemDetails';

export type FetchLike = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export interface HttpMenuCatalogProviderOptions {
  readonly endpoint?: string;
  readonly timeoutMs?: number;
  readonly fetchImpl?: FetchLike;
  readonly fallbackCatalog?: MenuCatalog;
}

export class HttpMenuCatalogProvider implements MenuCatalogProvider {
  private readonly endpoint: string;

  private readonly timeoutMs: number;

  private readonly fetchImpl: FetchLike;

  private readonly fallbackCatalog: MenuCatalog;

  constructor(options: HttpMenuCatalogProviderOptions = {}) {
    this.endpoint = options.endpoint ?? MENU_CATALOG_ENDPOINT;
    this.timeoutMs = options.timeoutMs ?? CATALOG_FETCH_TIMEOUT_MS;
    this.fetchImpl = options.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
    this.fallbackCatalog = options.fallbackCatalog ?? FALLBACK_MENU_CATALOG;
  }

  public async loadCatalog(signal?: AbortSignal): Promise<MenuCatalogLoadResult> {
    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => {
      controller.abort();
    }, this.timeoutMs);

    const handleCallerAbort = (): void => {
      controller.abort();
    };

    if (signal !== undefined) {
      if (signal.aborted) {
        globalThis.clearTimeout(timeoutId);
        controller.abort();
      } else {
        signal.addEventListener('abort', handleCallerAbort, { once: true });
      }
    }

    try {
      const response = await this.fetchImpl(this.endpoint, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        return this.buildFallbackResult(createHttpStatusProblem(response.status, this.endpoint));
      }

      const rawPayload: unknown = await response.json();
      const parsed = menuCatalogSchema.safeParse(rawPayload);

      if (!parsed.success) {
        return this.buildFallbackResult(createSchemaValidationProblem(this.endpoint));
      }

      return {
        catalog: parsed.data,
        source: 'network',
        problem: null,
      };
    } catch (error: unknown) {
      if (signal?.aborted === true) {
        throw error;
      }
      return this.buildFallbackResult(normalizeFetchErrorToProblemDetails(error, this.endpoint));
    } finally {
      globalThis.clearTimeout(timeoutId);
      if (signal !== undefined) {
        signal.removeEventListener('abort', handleCallerAbort);
      }
    }
  }

  private buildFallbackResult(problem: ProblemDetails): MenuCatalogLoadResult {
    return {
      catalog: this.fallbackCatalog,
      source: 'fallback',
      problem,
    };
  }
}

export class InMemoryMenuCatalogProvider implements MenuCatalogProvider {
  private readonly result: MenuCatalogLoadResult;

  constructor(
    catalog: MenuCatalog = FALLBACK_MENU_CATALOG,
    source: 'network' | 'fallback' = 'network',
    problem: ProblemDetails | null = null,
  ) {
    this.result = { catalog, source, problem };
  }

  public loadCatalog(): Promise<MenuCatalogLoadResult> {
    return Promise.resolve(this.result);
  }
}
