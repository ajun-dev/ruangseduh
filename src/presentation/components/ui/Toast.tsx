import type { JSX } from 'react';

export interface ToastProps {
  readonly message: string;
}

export function Toast({ message }: ToastProps): JSX.Element {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="no-print pointer-events-none fixed right-4 bottom-4 z-40 max-w-sm"
    >
      {message.length > 0 ? (
        <div className="rounded-xl border border-border-warm bg-ink px-4 py-3 text-sm font-medium text-canvas shadow-lg">
          {message}
        </div>
      ) : null}
    </div>
  );
}
