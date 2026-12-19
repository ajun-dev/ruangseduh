import type { ButtonHTMLAttributes, JSX, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly type?: 'button' | 'submit' | 'reset';
  readonly fullWidth?: boolean;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Readonly<Record<ButtonVariant, string>> = {
  primary:
    'bg-accent text-white hover:bg-accent-hover border border-transparent disabled:opacity-50',
  secondary:
    'bg-surface text-ink border border-border-warm hover:bg-surface-subtle disabled:opacity-50',
  ghost:
    'bg-transparent text-ink-muted border border-transparent hover:bg-surface-subtle hover:text-ink disabled:opacity-50',
  danger:
    'bg-danger-soft text-danger border border-danger/25 hover:bg-danger hover:text-white disabled:opacity-50',
};

const SIZE_CLASSES: Readonly<Record<ButtonSize, string>> = {
  sm: 'px-3 py-1.5 text-xs font-medium rounded-md',
  md: 'px-4 py-2 text-sm font-medium rounded-lg',
  lg: 'px-5 py-2.5 text-sm font-semibold rounded-lg',
};

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps): JSX.Element {
  const widthClass = fullWidth ? 'w-full' : '';
  const combinedClasses = [
    'inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    widthClass,
    className,
  ]
    .filter((token) => token.length > 0)
    .join(' ');

  if (type === 'submit') {
    return (
      <button type="submit" className={combinedClasses} {...rest}>
        {children}
      </button>
    );
  }

  if (type === 'reset') {
    return (
      <button type="reset" className={combinedClasses} {...rest}>
        {children}
      </button>
    );
  }

  return (
    <button type="button" className={combinedClasses} {...rest}>
      {children}
    </button>
  );
}
