import { useId, type JSX } from 'react';
import { useBrewCalculator } from '@/application/useBrewCalculator';
import { BREW_LIMITS, BREW_METHOD_PRESETS } from '@/domain/constants';
import type { BrewInputMode, BrewMethodId } from '@/domain/types';
import { Badge } from '@/presentation/components/ui/Badge';
import { Button } from '@/presentation/components/ui/Button';
import { COPY_ID } from '@/presentation/copy/id';

const BREW_METHODS: readonly BrewMethodId[] = ['v60', 'french_press', 'aeropress'];
const RATIO_OPTIONS: readonly number[] = [14, 15, 16, 17];

export function BrewCalculatorSection(): JSX.Element {
  const {
    method,
    mode,
    coffeeGrams,
    targetWaterMl,
    ratio,
    recipe,
    selectMethod,
    setMode,
    setCoffeeGrams,
    setTargetWaterMl,
    setRatio,
    resetPreset,
  } = useBrewCalculator('v60');

  const doseInputId = useId();
  const waterInputId = useId();

  const handleModeChange = (nextMode: BrewInputMode): void => {
    setMode(nextMode);
  };

  return (
    <section
      aria-labelledby="brew-calc-heading"
      className="no-print mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6"
    >
      <div className="space-y-1.5">
        <p className="text-xs font-semibold tracking-widest text-accent uppercase">
          UTILITY SEDUH RUMAHAN
        </p>
        <h1
          id="brew-calc-heading"
          className="font-display text-2xl font-semibold text-ink sm:text-3xl"
        >
          {COPY_ID.brew.sectionTitle}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          {COPY_ID.brew.sectionSubtitle}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-border-warm bg-surface p-5 sm:p-6 lg:col-span-7">
          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-ink">{COPY_ID.brew.methodLegend}</legend>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {BREW_METHODS.map((methodKey) => {
                const preset = BREW_METHOD_PRESETS[methodKey];
                const isSelected = method === methodKey;
                return (
                  <label
                    key={methodKey}
                    className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-3.5 transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent-soft text-ink'
                        : 'border-border-warm bg-canvas text-ink-muted hover:bg-surface-subtle'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <input
                        type="radio"
                        name="brew-method"
                        value={methodKey}
                        checked={isSelected}
                        onChange={() => {
                          selectMethod(methodKey);
                        }}
                        className="accent-accent"
                      />
                      <span>{preset.label}</span>
                    </span>
                    <span className="pl-5 text-xs leading-snug text-ink-muted">
                      {preset.waterTempC}°C · {preset.brewTimeLabel}
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-ink-muted">{BREW_METHOD_PRESETS[method].subtitle}</p>
          </fieldset>

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-ink">{COPY_ID.brew.modeLegend}</legend>
            <div className="grid grid-cols-2 gap-2.5">
              <label
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                  mode === 'coffee_dose'
                    ? 'border-accent bg-accent-soft font-medium text-ink'
                    : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="brew-input-mode"
                  value="coffee_dose"
                  checked={mode === 'coffee_dose'}
                  onChange={() => {
                    handleModeChange('coffee_dose');
                  }}
                  className="accent-accent"
                />
                <span>{COPY_ID.brew.modeDose}</span>
              </label>
              <label
                className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                  mode === 'target_water'
                    ? 'border-accent bg-accent-soft font-medium text-ink'
                    : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name="brew-input-mode"
                  value="target_water"
                  checked={mode === 'target_water'}
                  onChange={() => {
                    handleModeChange('target_water');
                  }}
                  className="accent-accent"
                />
                <span>{COPY_ID.brew.modeWater}</span>
              </label>
            </div>
          </fieldset>

          {mode === 'coffee_dose' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={doseInputId} className="text-sm font-semibold text-ink">
                  {COPY_ID.brew.doseLabel}
                </label>
                <span className="text-xs text-ink-muted tabular-nums">
                  {BREW_LIMITS.minDoseGrams}–{BREW_LIMITS.maxDoseGrams} g
                </span>
              </div>
              <input
                id={doseInputId}
                type="number"
                min={BREW_LIMITS.minDoseGrams}
                max={BREW_LIMITS.maxDoseGrams}
                step={0.5}
                value={coffeeGrams}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (!Number.isNaN(next)) {
                    setCoffeeGrams(next);
                  }
                }}
                className="w-full rounded-lg border border-border-warm bg-surface px-3.5 py-2 text-base font-semibold text-ink tabular-nums"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={waterInputId} className="text-sm font-semibold text-ink">
                  {COPY_ID.brew.waterLabel}
                </label>
                <span className="text-xs text-ink-muted tabular-nums">
                  {BREW_LIMITS.minWaterMl}–{BREW_LIMITS.maxWaterMl} ml
                </span>
              </div>
              <input
                id={waterInputId}
                type="number"
                min={BREW_LIMITS.minWaterMl}
                max={BREW_LIMITS.maxWaterMl}
                step={10}
                value={targetWaterMl}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  if (!Number.isNaN(next)) {
                    setTargetWaterMl(next);
                  }
                }}
                className="w-full rounded-lg border border-border-warm bg-surface px-3.5 py-2 text-base font-semibold text-ink tabular-nums"
              />
            </div>
          )}

          <fieldset className="space-y-2.5">
            <legend className="text-sm font-semibold text-ink">{COPY_ID.brew.ratioLabel}</legend>
            <div className="grid grid-cols-4 gap-2">
              {RATIO_OPTIONS.map((ratioValue) => {
                const isSelected = ratio === ratioValue;
                return (
                  <label
                    key={ratioValue}
                    className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-semibold tabular-nums transition-colors ${
                      isSelected
                        ? 'border-accent bg-accent text-white'
                        : 'border-border-warm bg-canvas text-ink hover:bg-surface-subtle'
                    }`}
                  >
                    <input
                      type="radio"
                      name="brew-ratio"
                      value={ratioValue}
                      checked={isSelected}
                      onChange={() => {
                        setRatio(ratioValue);
                      }}
                      className="sr-only"
                    />
                    <span>1:{ratioValue}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="flex justify-end border-t border-border-warm pt-4">
            <Button variant="ghost" size="sm" onClick={resetPreset}>
              {COPY_ID.brew.resetButton}
            </Button>
          </div>
        </div>

        <aside
          aria-live="polite"
          className="flex flex-col justify-between space-y-5 rounded-2xl border border-border-warm bg-surface p-5 sm:p-6 lg:col-span-5"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-ink">
                {COPY_ID.brew.resultHeading}
              </h2>
              <Badge tone="accent">{recipe.ratioLabel}</Badge>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border-warm bg-canvas p-3.5">
                <dt className="text-xs text-ink-muted">{COPY_ID.brew.coffeeResultLabel}</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink tabular-nums">
                  {recipe.coffeeGrams} g
                </dd>
              </div>
              <div className="rounded-xl border border-border-warm bg-canvas p-3.5">
                <dt className="text-xs text-ink-muted">{COPY_ID.brew.waterResultLabel}</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink tabular-nums">
                  {recipe.waterMl} ml
                </dd>
              </div>
              <div className="rounded-xl border border-accent/25 bg-accent-soft p-3.5">
                <dt className="text-xs font-medium text-accent">{COPY_ID.brew.bloomResultLabel}</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-ink tabular-nums">
                  {recipe.bloomWaterMl} ml
                </dd>
              </div>
              <div className="rounded-xl border border-border-warm bg-canvas p-3.5">
                <dt className="text-xs text-ink-muted">{COPY_ID.brew.remainingPourLabel}</dt>
                <dd className="mt-1 font-display text-xl font-semibold text-ink tabular-nums">
                  {recipe.remainingPourMl} ml
                </dd>
              </div>
            </dl>

            <dl className="divide-y divide-border-warm rounded-xl border border-border-warm bg-surface text-sm">
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="text-ink-muted">{COPY_ID.brew.grindResultLabel}</dt>
                <dd className="font-medium text-ink">{recipe.grindSizeLabel}</dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="text-ink-muted">{COPY_ID.brew.tempResultLabel}</dt>
                <dd className="font-medium text-ink tabular-nums">{recipe.waterTempC}°C</dd>
              </div>
              <div className="flex items-center justify-between px-4 py-3">
                <dt className="text-ink-muted">{COPY_ID.brew.timeResultLabel}</dt>
                <dd className="font-medium text-ink tabular-nums">{recipe.brewTimeLabel}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-border-warm bg-surface-subtle p-4">
            <h3 className="text-xs font-semibold tracking-wider text-ink uppercase">
              {COPY_ID.brew.guidanceHeading}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{recipe.pourGuidance}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
