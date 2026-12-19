import type { JSX } from 'react';
import { COPY_ID } from '@/presentation/copy/id';

const SKELETON_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6'] as const;

export function MenuSkeletonGrid(): JSX.Element {
  return (
    <div aria-busy="true" aria-label={COPY_ID.menu.loadingLabel} className="space-y-4">
      <p className="sr-only">{COPY_ID.menu.loadingLabel}</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SKELETON_KEYS.map((key) => (
          <div
            key={key}
            className="animate-pulse rounded-2xl border border-border-warm bg-surface p-5"
          >
            <div className="flex items-start justify-between">
              <div className="h-20 w-20 rounded-xl bg-surface-subtle" />
              <div className="h-5 w-20 rounded-full bg-surface-subtle" />
            </div>
            <div className="mt-4 space-y-2.5">
              <div className="h-5 w-2/3 rounded bg-surface-subtle" />
              <div className="h-3.5 w-1/2 rounded bg-surface-subtle" />
              <div className="h-12 w-full rounded bg-surface-subtle" />
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border-warm/60 pt-4">
              <div className="h-5 w-24 rounded bg-surface-subtle" />
              <div className="h-8 w-28 rounded-md bg-surface-subtle" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
