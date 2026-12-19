export type MenuCategory = 'espresso' | 'manual_brew' | 'non_coffee' | 'coffee_beans' | 'pastry';

export type DrinkSizeId = 'regular' | 'large';

export type TemperatureId = 'hot' | 'iced';

export type MilkId = 'full_cream' | 'oat' | 'almond';

export type SweetnessId = 'normal' | 'less_sweet' | 'no_sugar';

export type IllustrationKey =
  | 'iced_latte'
  | 'hot_latte'
  | 'espresso_black'
  | 'piccolo_glass'
  | 'v60_dripper'
  | 'kalita_wave'
  | 'iced_pourover'
  | 'matcha_cup'
  | 'cocoa_cup'
  | 'herbal_tea'
  | 'coffee_bag'
  | 'croissant'
  | 'kouign_amann';

export interface SizeModifierOption {
  readonly id: DrinkSizeId;
  readonly label: string;
  readonly volumeHint: string;
  readonly priceDeltaIdr: number;
}

export interface TemperatureOption {
  readonly id: TemperatureId;
  readonly label: string;
}

export interface MilkModifierOption {
  readonly id: MilkId;
  readonly label: string;
  readonly priceDeltaIdr: number;
}

export interface SweetnessOption {
  readonly id: SweetnessId;
  readonly label: string;
}

export interface ExtraShotOption {
  readonly id: 'extra_espresso_shot';
  readonly label: string;
  readonly priceDeltaIdr: number;
}

export interface ModifierGroups {
  readonly sizes: readonly SizeModifierOption[];
  readonly temperatures: readonly TemperatureOption[];
  readonly milks: readonly MilkModifierOption[];
  readonly sweetnessLevels: readonly SweetnessOption[];
  readonly extraEspressoShot: ExtraShotOption;
}

export interface MenuItemAttributes {
  readonly oatMilkAvailable: boolean;
  readonly singleOrigin: boolean;
  readonly caffeineFree: boolean;
}

export interface MenuItemCustomization {
  readonly isCustomizable: boolean;
  readonly supportsMilk: boolean;
  readonly supportsSweetness: boolean;
  readonly supportsExtraShot: boolean;
  readonly availableTemperatures: readonly TemperatureId[];
  readonly defaultTemperature: TemperatureId | null;
  readonly defaultMilk: MilkId | null;
}

export interface MenuItem {
  readonly id: string;
  readonly name: string;
  readonly category: MenuCategory;
  readonly description: string;
  readonly basePriceIdr: number;
  readonly tastingNotes: readonly string[];
  readonly origin: string | null;
  readonly servingSizeLabel: string;
  readonly attributes: MenuItemAttributes;
  readonly customization: MenuItemCustomization;
  readonly illustrationKey: IllustrationKey;
  readonly isFeatured: boolean;
}

export interface MenuCatalog {
  readonly schemaVersion: '1.0.0';
  readonly currency: 'IDR';
  readonly taxRatePercent: number;
  readonly updatedAt: string;
  readonly modifierGroups: ModifierGroups;
  readonly items: readonly MenuItem[];
}

export interface DrinkCustomization {
  readonly size: DrinkSizeId;
  readonly temperature: TemperatureId;
  readonly milk: MilkId | null;
  readonly sweetness: SweetnessId | null;
  readonly extraEspressoShot: boolean;
  readonly baristaNote: string;
}

export interface CartLineItem {
  readonly signature: string;
  readonly menuItemId: string;
  readonly name: string;
  readonly category: MenuCategory;
  readonly illustrationKey: IllustrationKey;
  readonly unitPriceIdr: number;
  readonly quantity: number;
  readonly customization: DrinkCustomization | null;
}

export interface CartState {
  readonly items: readonly CartLineItem[];
  readonly appliedPromoCode: string | null;
}

export type PromoStrategyType = 'percentage' | 'fixed_amount';

export interface PercentagePromoRule {
  readonly code: string;
  readonly strategy: 'percentage';
  readonly percentage: number;
  readonly maxDiscountIdr: number;
  readonly minSubtotalIdr: number;
  readonly description: string;
}

export interface FixedAmountPromoRule {
  readonly code: string;
  readonly strategy: 'fixed_amount';
  readonly amountIdr: number;
  readonly minSubtotalIdr: number;
  readonly description: string;
}

export type PromoRule = PercentagePromoRule | FixedAmountPromoRule;

export type PromoRejectionReason = 'invalid_format' | 'not_found' | 'min_subtotal_not_met';

export type PromoEvaluationResult =
  | {
      readonly isValid: true;
      readonly rule: PromoRule;
      readonly discountIdr: number;
      readonly message: string;
    }
  | {
      readonly isValid: false;
      readonly reason: PromoRejectionReason;
      readonly discountIdr: 0;
      readonly message: string;
    };

export interface OrderTotals {
  readonly subtotalIdr: number;
  readonly discountIdr: number;
  readonly taxableAmountIdr: number;
  readonly taxRatePercent: number;
  readonly taxIdr: number;
  readonly totalIdr: number;
}

export type PickupMethod = 'counter' | 'dine_in';

export type PickupTimeSlot =
  | 'asap'
  | '07:30'
  | '08:30'
  | '09:30'
  | '10:30'
  | '11:30'
  | '12:30'
  | '13:30'
  | '14:30'
  | '15:30'
  | '16:30'
  | '17:30'
  | '18:30'
  | '19:30'
  | '20:30';

export interface CheckoutInput {
  readonly customerName: string;
  readonly pickupMethod: PickupMethod;
  readonly pickupSlot: PickupTimeSlot;
}

export type PickupOrderStatus = 'received';

export interface PickupOrder {
  readonly ticketNumber: string;
  readonly createdAtIso: string;
  readonly status: PickupOrderStatus;
  readonly customerName: string;
  readonly pickupMethod: PickupMethod;
  readonly pickupSlot: PickupTimeSlot;
  readonly items: readonly CartLineItem[];
  readonly appliedPromoCode: string | null;
  readonly totals: OrderTotals;
}

export type BrewMethodId = 'v60' | 'french_press' | 'aeropress';

export type BrewInputMode = 'coffee_dose' | 'target_water';

export interface BrewMethodPreset {
  readonly id: BrewMethodId;
  readonly label: string;
  readonly subtitle: string;
  readonly defaultDoseGrams: number;
  readonly defaultWaterMl: number;
  readonly defaultRatio: number;
  readonly bloomMultiplier: number;
  readonly grindSizeLabel: string;
  readonly waterTempC: number;
  readonly brewTimeLabel: string;
  readonly pourGuidance: string;
}

export interface BrewCalculationInput {
  readonly method: BrewMethodId;
  readonly mode: BrewInputMode;
  readonly coffeeGrams: number;
  readonly targetWaterMl: number;
  readonly ratio: number;
}

export interface BrewRecipeResult {
  readonly method: BrewMethodId;
  readonly methodLabel: string;
  readonly coffeeGrams: number;
  readonly waterMl: number;
  readonly bloomWaterMl: number;
  readonly remainingPourMl: number;
  readonly ratio: number;
  readonly ratioLabel: string;
  readonly grindSizeLabel: string;
  readonly waterTempC: number;
  readonly brewTimeLabel: string;
  readonly pourGuidance: string;
}

/** RFC 9457 Problem Details for HTTP APIs. */
export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail: string;
  readonly instance?: string;
}
