import type { JSX, ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'danger';

export interface BadgeProps {
  readonly tone?: BadgeTone;
  readonly children: ReactNode;
  readonly className?: string;
}

const TONE_CLASSES: Readonly<Record<BadgeTone, string>> = {
  neutral: 'bg-surface-subtle text-ink-muted border-border-warm',
  accent: 'bg-accent-soft text-accent border-accent/20',
  success: 'bg-success-soft text-success border-success/20',
  danger: 'bg-danger-soft text-danger border-danger/20',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps): JSX.Element {
  const classes = [
    'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-tight',
    TONE_CLASSES[tone],
    className,
  ]
    .filter((token) => token.length > 0)
    .join(' ');

  return <span className={classes}>{children}</span>;
}
