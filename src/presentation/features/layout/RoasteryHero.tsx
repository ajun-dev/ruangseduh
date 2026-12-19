import type { JSX } from 'react';
import { Button } from '@/presentation/components/ui/Button';
import { COPY_ID } from '@/presentation/copy/id';

export interface RoasteryHeroProps {
  readonly onExploreMenu: () => void;
  readonly onOpenBrewCalculator: () => void;
}

export function RoasteryHero({
  onExploreMenu,
  onOpenBrewCalculator,
}: RoasteryHeroProps): JSX.Element {
  return (
    <section
      aria-labelledby="hero-heading"
      className="no-print border-b border-border-warm bg-surface-subtle/60"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
        <div className="space-y-5 lg:col-span-8">
          <p className="text-xs font-semibold tracking-widest text-accent uppercase">
            {COPY_ID.hero.eyebrow}
          </p>
          <h1
            id="hero-heading"
            className="font-display text-3xl leading-tight font-semibold tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]"
          >
            {COPY_ID.hero.heading}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            {COPY_ID.hero.description}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button size="lg" onClick={onExploreMenu}>
              {COPY_ID.hero.primaryCta}
            </Button>
            <Button variant="secondary" size="lg" onClick={onOpenBrewCalculator}>
              {COPY_ID.hero.secondaryCta}
            </Button>
          </div>
          <p className="text-xs text-ink-muted">
            {COPY_ID.brand.operatingHours} · {COPY_ID.brand.locationLine}
          </p>
        </div>

        <div className="hidden justify-end lg:col-span-4 lg:flex">
          <svg
            viewBox="0 0 260 220"
            aria-hidden="true"
            focusable="false"
            className="h-52 w-60 rounded-2xl border border-border-warm bg-canvas p-3"
          >
            <rect
              x="14"
              y="14"
              width="232"
              height="192"
              rx="16"
              fill="#FFFFFF"
              stroke="#E2D6C5"
              strokeWidth="1.5"
            />
            <path
              d="M52 54h68l-22 44H74L52 54Z"
              fill="#FAF7F2"
              stroke="#1F1915"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M64 54l16 32M86 54v32M108 54L92 86" stroke="#E2D6C5" strokeWidth="1.5" />
            <path d="M62 98h48" stroke="#1F1915" strokeWidth="2.5" strokeLinecap="round" />
            <path
              d="M66 98h40l10 48a10 10 0 0 1-10 12H66a10 10 0 0 1-10-12l10-48Z"
              fill="#FAF7F2"
              stroke="#1F1915"
              strokeWidth="2.2"
            />
            <path d="M61 128h50l4 18a8 8 0 0 1-8 10H65a8 8 0 0 1-8-10l4-18Z" fill="#8C3F1E" />
            <circle cx="86" cy="112" r="2.8" fill="#8C3F1E" />
            <path
              d="M150 96h52v34a24 24 0 0 1-24 24h-4a24 24 0 0 1-24-24V96Z"
              fill="#F3EDE3"
              stroke="#1F1915"
              strokeWidth="2.2"
            />
            <path
              d="M202 104h10a9 9 0 0 1 0 18h-10"
              fill="none"
              stroke="#1F1915"
              strokeWidth="2.2"
            />
            <ellipse
              cx="176"
              cy="96"
              rx="26"
              ry="6.5"
              fill="#C68B59"
              stroke="#1F1915"
              strokeWidth="2"
            />
            <path
              d="M168 78c0-7 6-7 6-14M184 80c0-7 6-7 6-14"
              stroke="#8C3F1E"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M40 170h180" stroke="#1F1915" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </section>
  );
}
