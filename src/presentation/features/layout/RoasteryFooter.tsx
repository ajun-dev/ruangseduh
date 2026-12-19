import type { JSX } from 'react';
import { COPY_ID } from '@/presentation/copy/id';

export function RoasteryFooter(): JSX.Element {
  return (
    <footer className="no-print mt-16 border-t border-border-warm bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-ink">{COPY_ID.brand.name}</p>
          <p>{COPY_ID.brand.locationLine}</p>
        </div>
        <div className="space-y-1 sm:text-right">
          <p>{COPY_ID.brand.operatingHours}</p>
          <p>Simulasi aplikasi web frontend · Tidak memproses transaksi pembayaran nyata.</p>
        </div>
      </div>
    </footer>
  );
}
