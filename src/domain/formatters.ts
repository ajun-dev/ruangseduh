import { CURRENCY_CODE, LOCALE_ID, TIMEZONE_WIB } from './constants';

const idrFormatter = new Intl.NumberFormat(LOCALE_ID, {
  style: 'currency',
  currency: CURRENCY_CODE,
  maximumFractionDigits: 0,
});

const wibDateTimeFormatter = new Intl.DateTimeFormat(LOCALE_ID, {
  timeZone: TIMEZONE_WIB,
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/**
 * Formats integer IDR minor units using native Intl (0 decimal places per ISO 4217).
 * Replaces non-breaking spaces with standard spaces for consistent copy & test rendering.
 */
export function formatIdr(amountIdr: number): string {
  const safeInteger = Math.round(amountIdr);
  return idrFormatter.format(safeInteger).replace(/\u00A0/g, '');
}

export function formatIdrDelta(deltaIdr: number): string {
  if (deltaIdr <= 0) {
    return '+Rp0';
  }
  return `+${formatIdr(deltaIdr)}`;
}

export function formatWibDateTime(isoTimestamp: string): string {
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }
  return `${wibDateTimeFormatter.format(parsed)} WIB`;
}
