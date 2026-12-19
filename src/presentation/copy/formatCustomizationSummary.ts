import type { DrinkCustomization } from '@/domain/types';
import {
  MILK_LABELS,
  SIZE_LABELS,
  SWEETNESS_LABELS,
  TEMPERATURE_LABELS,
} from '@/presentation/copy/id';

export function formatCustomizationSummary(customization: DrinkCustomization | null): string {
  if (customization === null) {
    return '';
  }

  const parts: string[] = [
    SIZE_LABELS[customization.size],
    TEMPERATURE_LABELS[customization.temperature],
  ];

  if (customization.milk !== null) {
    parts.push(MILK_LABELS[customization.milk]);
  }
  if (customization.sweetness !== null) {
    parts.push(SWEETNESS_LABELS[customization.sweetness]);
  }
  if (customization.extraEspressoShot) {
    parts.push('Extra Shot');
  }

  return parts.join(' · ');
}
