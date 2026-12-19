import { useId, type InputHTMLAttributes, type JSX } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly hideLabel?: boolean;
}

export function Input({
  label,
  hint,
  error,
  hideLabel = false,
  id,
  className = '',
  ...rest
}: InputProps): JSX.Element {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  const describedByIds: string[] = [];
  if (hint !== undefined && hint.length > 0) {
    describedByIds.push(hintId);
  }
  if (error !== undefined && error.length > 0) {
    describedByIds.push(errorId);
  }

  const hasError = error !== undefined && error.length > 0;
  const borderClass = hasError
    ? 'border-danger focus:border-danger'
    : 'border-border-warm focus:border-accent';

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className={hideLabel ? 'sr-only' : 'block text-sm font-medium text-ink'}
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={hasError ? true : undefined}
        aria-describedby={describedByIds.length > 0 ? describedByIds.join(' ') : undefined}
        className={`w-full rounded-lg border bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted/75 transition-colors ${borderClass} ${className}`}
        {...rest}
      />
      {hint !== undefined && hint.length > 0 && !hasError ? (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
      {hasError ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
