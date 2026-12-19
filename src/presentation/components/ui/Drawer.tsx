import { useEffect, useId, useRef, type JSX, type ReactNode } from 'react';
import { Button } from './Button';

export interface DrawerProps {
  readonly open: boolean;
  readonly title: string;
  readonly subtitle?: string;
  readonly closeLabel?: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

export function Drawer({
  open,
  title,
  subtitle,
  closeLabel = 'Tutup panel',
  onClose,
  children,
}: DrawerProps): JSX.Element | null {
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
      className="no-print m-0 ml-auto h-dvh max-h-dvh w-[min(100vw,28rem)] overflow-hidden border-l border-border-warm bg-surface p-0 text-ink shadow-2xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-4 border-b border-border-warm px-5 py-4">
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
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </dialog>
  );
}
