import { useEffect, useState, type JSX, type SyntheticEvent } from 'react';
import {
  EXTRA_SHOT_PRICE_DELTA_IDR,
  SIZE_PRICE_DELTA_IDR,
  VALIDATION_LIMITS,
} from '@/domain/constants';
import { formatIdr, formatIdrDelta } from '@/domain/formatters';
import {
  calculateUnitPriceIdr,
  createDefaultCustomization,
  getMilkOptionDeltaIdr,
} from '@/domain/pricing';
import { baristaNoteSchema } from '@/domain/schemas';
import type {
  DrinkCustomization,
  DrinkSizeId,
  MenuItem,
  MilkId,
  SweetnessId,
  TemperatureId,
} from '@/domain/types';
import { MenuIllustration } from '@/presentation/components/illustrations/MenuIllustration';
import { Button } from '@/presentation/components/ui/Button';
import { Dialog } from '@/presentation/components/ui/Dialog';
import { Input } from '@/presentation/components/ui/Input';
import {
  COPY_ID,
  MILK_LABELS,
  SIZE_LABELS,
  SWEETNESS_LABELS,
  TEMPERATURE_LABELS,
} from '@/presentation/copy/id';

export interface DrinkCustomizerDialogProps {
  readonly item: MenuItem | null;
  readonly onClose: () => void;
  readonly onConfirm: (item: MenuItem, customization: DrinkCustomization, quantity: number) => void;
}

const SIZE_OPTIONS: readonly DrinkSizeId[] = ['regular', 'large'];
const MILK_OPTIONS: readonly MilkId[] = ['full_cream', 'oat', 'almond'];
const SWEETNESS_OPTIONS: readonly SweetnessId[] = ['normal', 'less_sweet', 'no_sugar'];

export function DrinkCustomizerDialog({
  item,
  onClose,
  onConfirm,
}: DrinkCustomizerDialogProps): JSX.Element | null {
  const [customization, setCustomization] = useState<DrinkCustomization | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [noteError, setNoteError] = useState<string>('');

  useEffect(() => {
    if (item === null) {
      setCustomization(null);
      setQuantity(1);
      setNoteError('');
      return;
    }
    setCustomization(createDefaultCustomization(item));
    setQuantity(1);
    setNoteError('');
  }, [item]);

  if (item === null || customization === null) {
    return null;
  }

  const unitPriceIdr = calculateUnitPriceIdr(item, customization);
  const lineSubtotalIdr = unitPriceIdr * quantity;

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const parsedNote = baristaNoteSchema.safeParse(customization.baristaNote);
    if (!parsedNote.success) {
      setNoteError(parsedNote.error.issues[0]?.message ?? 'Catatan barista tidak valid.');
      return;
    }

    onConfirm(item, { ...customization, baristaNote: parsedNote.data }, quantity);
    onClose();
  };

  return (
    <Dialog
      open
      title={item.name}
      subtitle={`${COPY_ID.customizer.titlePrefix} · ${item.servingSizeLabel}`}
      closeLabel="Tutup jendela kustomisasi minuman"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="flex items-center gap-4 rounded-xl border border-border-warm bg-canvas p-3.5">
          <MenuIllustration illustrationKey={item.illustrationKey} className="h-16 w-16 shrink-0" />
          <div className="space-y-1">
            <p className="text-sm text-ink-muted">{item.description}</p>
            <p className="text-xs font-medium text-accent">{item.tastingNotes.join(' · ')}</p>
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-ink">
            {COPY_ID.customizer.sizeLegend}
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {SIZE_OPTIONS.map((sizeOption) => {
              const isChecked = customization.size === sizeOption;
              return (
                <label
                  key={sizeOption}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                    isChecked
                      ? 'border-accent bg-accent-soft font-medium text-ink'
                      : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="drink-size"
                      value={sizeOption}
                      checked={isChecked}
                      onChange={() => {
                        setCustomization((current) =>
                          current !== null ? { ...current, size: sizeOption } : current,
                        );
                      }}
                      className="accent-accent"
                    />
                    <span>{SIZE_LABELS[sizeOption]}</span>
                  </span>
                  <span className="text-xs tabular-nums">
                    {formatIdrDelta(SIZE_PRICE_DELTA_IDR[sizeOption])}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {item.customization.availableTemperatures.length > 0 ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-ink">
              {COPY_ID.customizer.temperatureLegend}
            </legend>
            <div className="grid grid-cols-2 gap-2.5">
              {item.customization.availableTemperatures.map((tempOption: TemperatureId) => {
                const isChecked = customization.temperature === tempOption;
                return (
                  <label
                    key={tempOption}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                      isChecked
                        ? 'border-accent bg-accent-soft font-medium text-ink'
                        : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
                    }`}
                  >
                    <input
                      type="radio"
                      name="drink-temperature"
                      value={tempOption}
                      checked={isChecked}
                      onChange={() => {
                        setCustomization((current) =>
                          current !== null ? { ...current, temperature: tempOption } : current,
                        );
                      }}
                      className="accent-accent"
                    />
                    <span>{TEMPERATURE_LABELS[tempOption]}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        {item.customization.supportsMilk ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-ink">
              {COPY_ID.customizer.milkLegend}
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {MILK_OPTIONS.map((milkOption) => {
                const isChecked = customization.milk === milkOption;
                const deltaIdr = getMilkOptionDeltaIdr(milkOption, item.customization.defaultMilk);
                const isDefaultIncluded =
                  item.customization.defaultMilk === milkOption && milkOption !== 'full_cream';

                return (
                  <label
                    key={milkOption}
                    className={`flex cursor-pointer flex-col gap-1 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                      isChecked
                        ? 'border-accent bg-accent-soft font-medium text-ink'
                        : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="drink-milk"
                        value={milkOption}
                        checked={isChecked}
                        onChange={() => {
                          setCustomization((current) =>
                            current !== null ? { ...current, milk: milkOption } : current,
                          );
                        }}
                        className="accent-accent"
                      />
                      <span>{MILK_LABELS[milkOption]}</span>
                    </span>
                    <span className="pl-5 text-xs text-ink-muted tabular-nums">
                      {isDefaultIncluded
                        ? COPY_ID.customizer.milkIncludedLabel
                        : formatIdrDelta(deltaIdr)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        {item.customization.supportsSweetness ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-ink">
              {COPY_ID.customizer.sweetnessLegend}
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {SWEETNESS_OPTIONS.map((sweetnessOption) => {
                const isChecked = customization.sweetness === sweetnessOption;
                return (
                  <label
                    key={sweetnessOption}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                      isChecked
                        ? 'border-accent bg-accent-soft font-medium text-ink'
                        : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
                    }`}
                  >
                    <input
                      type="radio"
                      name="drink-sweetness"
                      value={sweetnessOption}
                      checked={isChecked}
                      onChange={() => {
                        setCustomization((current) =>
                          current !== null ? { ...current, sweetness: sweetnessOption } : current,
                        );
                      }}
                      className="accent-accent"
                    />
                    <span>{SWEETNESS_LABELS[sweetnessOption]}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        {item.customization.supportsExtraShot ? (
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-ink">
              {COPY_ID.customizer.addonLegend}
            </legend>
            <label
              className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                customization.extraEspressoShot
                  ? 'border-accent bg-accent-soft font-medium text-ink'
                  : 'border-border-warm bg-surface text-ink-muted hover:bg-canvas'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={customization.extraEspressoShot}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setCustomization((current) =>
                      current !== null ? { ...current, extraEspressoShot: checked } : current,
                    );
                  }}
                  className="accent-accent"
                />
                <span>{COPY_ID.customizer.extraShotLabel}</span>
              </span>
              <span className="text-xs tabular-nums">
                {formatIdrDelta(EXTRA_SHOT_PRICE_DELTA_IDR)}
              </span>
            </label>
          </fieldset>
        ) : null}

        <Input
          label={COPY_ID.customizer.noteLabel}
          placeholder={COPY_ID.customizer.notePlaceholder}
          value={customization.baristaNote}
          error={noteError}
          hint={`${COPY_ID.customizer.noteHint} (${String(customization.baristaNote.length)}/${String(VALIDATION_LIMITS.maxBaristaNoteLength)})`}
          onChange={(event) => {
            const nextValue = event.target.value;
            setCustomization((current) =>
              current !== null ? { ...current, baristaNote: nextValue } : current,
            );
            if (noteError.length > 0) {
              setNoteError('');
            }
          }}
        />

        <div className="space-y-4 border-t border-border-warm pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-ink-muted">{COPY_ID.customizer.unitPriceLabel}</p>
              <p className="text-lg font-semibold text-ink tabular-nums">
                {formatIdr(unitPriceIdr)}
              </p>
            </div>

            <div className="flex items-center gap-2" aria-label={COPY_ID.customizer.quantityLabel}>
              <Button
                variant="secondary"
                size="sm"
                aria-label="Kurangi jumlah gelas"
                disabled={quantity <= VALIDATION_LIMITS.minLineQuantity}
                onClick={() => {
                  setQuantity((current) =>
                    Math.max(VALIDATION_LIMITS.minLineQuantity, current - 1),
                  );
                }}
              >
                −
              </Button>
              <span className="min-w-8 text-center text-sm font-semibold text-ink tabular-nums">
                {quantity}
              </span>
              <Button
                variant="secondary"
                size="sm"
                aria-label="Tambah jumlah gelas"
                disabled={quantity >= VALIDATION_LIMITS.maxLineQuantity}
                onClick={() => {
                  setQuantity((current) =>
                    Math.min(VALIDATION_LIMITS.maxLineQuantity, current + 1),
                  );
                }}
              >
                +
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <Button variant="secondary" onClick={onClose}>
              {COPY_ID.customizer.cancelButton}
            </Button>
            <Button type="submit" size="lg">
              <span>{COPY_ID.customizer.addToCartButton}</span>
              <span className="tabular-nums">· {formatIdr(lineSubtotalIdr)}</span>
            </Button>
          </div>
        </div>
      </form>
    </Dialog>
  );
}
