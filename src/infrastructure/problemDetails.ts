import type { ProblemDetails } from '@/domain/types';

export interface CreateProblemParams {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance?: string;
}

export function createProblemDetails(params: CreateProblemParams): ProblemDetails {
  const base: ProblemDetails = {
    type: params.type,
    title: params.title,
    status: params.status,
    detail: params.detail,
  };

  if (params.instance !== undefined) {
    return { ...base, instance: params.instance };
  }
  return base;
}

export function createHttpStatusProblem(status: number, instance: string): ProblemDetails {
  return createProblemDetails({
    type: `https://ruangseduh.local/problems/http-${String(status)}`,
    title: 'Catalog HTTP request failed',
    status,
    detail: `Menu catalog endpoint responded with HTTP status ${String(status)}.`,
    instance,
  });
}

export function createSchemaValidationProblem(instance: string): ProblemDetails {
  return createProblemDetails({
    type: 'https://ruangseduh.local/problems/invalid-catalog-schema',
    title: 'Catalog payload failed contract validation',
    status: 502,
    detail: 'Menu catalog response did not satisfy the OpenAPI 3.1.0 Zod schema contract.',
    instance,
  });
}

export function normalizeFetchErrorToProblemDetails(
  error: unknown,
  instance: string,
): ProblemDetails {
  if (error instanceof DOMException && error.name === 'AbortError') {
    return createProblemDetails({
      type: 'https://ruangseduh.local/problems/request-timeout',
      title: 'Catalog request timed out or aborted',
      status: 504,
      detail: 'The request to load the menu catalog exceeded the timeout window.',
      instance,
    });
  }

  const detailMessage =
    error instanceof Error && error.message.length > 0
      ? error.message
      : 'Unable to reach the menu catalog endpoint.';

  return createProblemDetails({
    type: 'https://ruangseduh.local/problems/network-failure',
    title: 'Catalog network request failed',
    status: 503,
    detail: detailMessage,
    instance,
  });
}

export function mapProblemToIndonesianNotice(problem: ProblemDetails): string {
  if (problem.status === 504) {
    return 'Koneksi ke katalog menu melebihi batas waktu. Menampilkan katalog luring RuangSeduh.';
  }
  if (problem.status === 404) {
    return 'Berkas katalog menu tidak ditemukan di server. Menampilkan katalog cadangan luring.';
  }
  if (problem.status === 502) {
    return 'Format data katalog terbaru tidak sesuai kontrak. Menampilkan katalog cadangan terverifikasi.';
  }
  return 'Katalog daring sedang tidak dapat dijangkau. Anda tetap dapat memesan menggunakan katalog luring.';
}
