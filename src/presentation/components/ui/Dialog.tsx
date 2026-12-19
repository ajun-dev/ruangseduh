import { useEffect, useId, useRef, type JSX, type ReactNode } from 'react';
import { Button } from './Button';

export interface DialogProps {
  readonly open: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly closeLabel?: string;
  readonly onClose: () => void;
  readonly className?: string;
  readonly children: ReactNode;
}

export function Dialog({
  open,
  title,
  subtitle,
  closeLabel = 'Tutup dialog',
  onClose,
  className = '',
  children,
}: DialogProps): JSX.Element | null {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const headingId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }

    if (open) {
      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      }
    }

    const handleCancel = (event: Event): void => {
      event.preventDefault();
      onClose();
    };

    const handleMouseDown = (event: MouseEvent): void => {
      if (event.target === dialog) {
        onClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('mousedown', handleMouseDown);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('mousedown', handleMouseDown);
      if (dialog.open) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      className={`m-auto w-[min(92vw,36rem)] max-h-[90vh] overflow-hidden rounded-2xl border border-border-warm bg-surface p-0 text-ink shadow-xl ${className}`}
    >
      <div className="flex max-h-[90vh] flex-col">
        <div className="no-print flex items-start justify-between gap-4 border-b border-border-warm px-5 py-4 sm:px-6">
          <div className="space-y-0.5">
            <h2 id={headingId} className="font-display text-xl font-semibold text-ink">
              {title}
            </h2>
            {subtitle !== undefined && subtitle.length > 0 ? (
              <p className="text-xs text-ink-muted">{subtitle}</p>
            ) : null}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label={closeLabel}>
            ✕
          </Button>
        </div>
        <div className="overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">{children}</div>
      </div>
    </dialog>
  );
}
