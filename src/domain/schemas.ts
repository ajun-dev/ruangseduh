import { z } from 'zod';
import { PICKUP_TIME_SLOTS, VALIDATION_LIMITS } from './constants';

export const menuCategorySchema = z.enum([
  'espresso',
  'manual_brew',
  'non_coffee',
  'coffee_beans',
  'pastry',
]);

export const drinkSizeSchema = z.enum(['regular', 'large']);

export const temperatureSchema = z.enum(['hot', 'iced']);

export const milkSchema = z.enum(['full_cream', 'oat', 'almond']);

export const sweetnessSchema = z.enum(['normal', 'less_sweet', 'no_sugar']);

export const illustrationKeySchema = z.enum([
  'iced_latte',
  'hot_latte',
  'espresso_black',
  'piccolo_glass',
  'v60_dripper',
  'kalita_wave',
  'iced_pourover',
  'matcha_cup',
  'cocoa_cup',
  'herbal_tea',
  'coffee_bag',
  'croissant',
  'kouign_amann',
]);

const sizeModifierOptionSchema = z.strictObject({
  id: drinkSizeSchema,
  label: z.string().min(1),
  volumeHint: z.string().min(1),
  priceDeltaIdr: z.number().int().min(0),
});

const temperatureOptionSchema = z.strictObject({
  id: temperatureSchema,
  label: z.string().min(1),
});

const milkModifierOptionSchema = z.strictObject({
  id: milkSchema,
  label: z.string().min(1),
  priceDeltaIdr: z.number().int().min(0),
});

const sweetnessOptionSchema = z.strictObject({
  id: sweetnessSchema,
  label: z.string().min(1),
});

const extraShotOptionSchema = z.strictObject({
  id: z.literal('extra_espresso_shot'),
  label: z.string().min(1),
  priceDeltaIdr: z.number().int().min(0),
});

export const modifierGroupsSchema = z.strictObject({
  sizes: z.array(sizeModifierOptionSchema).min(2),
  temperatures: z.array(temperatureOptionSchema).min(2),
  milks: z.array(milkModifierOptionSchema).min(3),
  sweetnessLevels: z.array(sweetnessOptionSchema).min(3),
  extraEspressoShot: extraShotOptionSchema,
});

export const menuItemSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(2).max(80),
  category: menuCategorySchema,
  description: z.string().min(10).max(240),
  basePriceIdr: z.number().int().min(1000),
  tastingNotes: z.array(z.string().min(2).max(32)).min(2).max(4),
  origin: z.string().min(2).max(120).nullable(),
  servingSizeLabel: z.string().min(2).max(32),
  attributes: z.strictObject({
    oatMilkAvailable: z.boolean(),
    singleOrigin: z.boolean(),
    caffeineFree: z.boolean(),
  }),
  customization: z.strictObject({
    isCustomizable: z.boolean(),
    supportsMilk: z.boolean(),
    supportsSweetness: z.boolean(),
    supportsExtraShot: z.boolean(),
    availableTemperatures: z.array(temperatureSchema),
    defaultTemperature: temperatureSchema.nullable(),
    defaultMilk: milkSchema.nullable(),
  }),
  illustrationKey: illustrationKeySchema,
  isFeatured: z.boolean(),
});

export const menuCatalogSchema = z.strictObject({
  schemaVersion: z.literal('1.0.0'),
  currency: z.literal('IDR'),
  taxRatePercent: z.number().int().min(0).max(100),
  updatedAt: z.iso.datetime({ offset: true }),
  modifierGroups: modifierGroupsSchema,
  items: z.array(menuItemSchema).min(14),
});

export const baristaNoteSchema = z
  .string()
  .trim()
  .max(
    VALIDATION_LIMITS.maxBaristaNoteLength,
    `Catatan barista maksimal ${String(VALIDATION_LIMITS.maxBaristaNoteLength)} karakter.`,
  );

export const drinkCustomizationSchema = z.strictObject({
  size: drinkSizeSchema,
  temperature: temperatureSchema,
  milk: milkSchema.nullable(),
  sweetness: sweetnessSchema.nullable(),
  extraEspressoShot: z.boolean(),
  baristaNote: baristaNoteSchema,
});

export const searchQuerySchema = z
  .string()
  .trim()
  .max(
    VALIDATION_LIMITS.maxSearchQueryLength,
    `Kata kunci pencarian maksimal ${String(VALIDATION_LIMITS.maxSearchQueryLength)} karakter.`,
  );

export const promoCodeInputSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(
    z
      .string()
      .min(
        VALIDATION_LIMITS.minPromoCodeLength,
        `Kode promo minimal ${String(VALIDATION_LIMITS.minPromoCodeLength)} karakter.`,
      )
      .max(
        VALIDATION_LIMITS.maxPromoCodeLength,
        `Kode promo maksimal ${String(VALIDATION_LIMITS.maxPromoCodeLength)} karakter.`,
      )
      .regex(/^[A-Z0-9]+$/, 'Kode promo hanya boleh berisi huruf dan angka tanpa spasi.'),
  );

export const pickupMethodSchema = z.enum(['counter', 'dine_in'], {
  error: 'Pilih metode pengambilan yang tersedia.',
});

export const pickupTimeSlotSchema = z.enum(PICKUP_TIME_SLOTS, {
  error: 'Pilih waktu pengambilan dalam jam operasional 07:00–21:00 WIB.',
});

export const checkoutInputSchema = z.strictObject({
  customerName: z
    .string()
    .trim()
    .min(
      VALIDATION_LIMITS.minCustomerNameLength,
      `Nama pemesan minimal ${String(VALIDATION_LIMITS.minCustomerNameLength)} karakter.`,
    )
    .max(
      VALIDATION_LIMITS.maxCustomerNameLength,
      `Nama pemesan maksimal ${String(VALIDATION_LIMITS.maxCustomerNameLength)} karakter.`,
    )
    .regex(
      /^[A-Za-zÀ-ÿ0-9\s.'-]+$/,
      'Nama pemesan hanya boleh memuat huruf, angka, spasi, titik, atau tanda hubung.',
    ),
  pickupMethod: pickupMethodSchema,
  pickupSlot: pickupTimeSlotSchema,
});

export const cartLineItemSchema = z.strictObject({
  signature: z.string().min(1).max(200),
  menuItemId: z.string().min(1).max(80),
  name: z.string().min(2).max(80),
  category: menuCategorySchema,
  illustrationKey: illustrationKeySchema,
  unitPriceIdr: z.number().int().min(1000),
  quantity: z
    .number()
    .int()
    .min(VALIDATION_LIMITS.minLineQuantity)
    .max(VALIDATION_LIMITS.maxLineQuantity),
  customization: drinkCustomizationSchema.nullable(),
});

export const persistedCartStateSchema = z.strictObject({
  items: z.array(cartLineItemSchema).max(50),
  appliedPromoCode: z.string().min(4).max(20).nullable(),
});

export const orderTotalsSchema = z.strictObject({
  subtotalIdr: z.number().int().min(0),
  discountIdr: z.number().int().min(0),
  taxableAmountIdr: z.number().int().min(0),
  taxRatePercent: z.number().int().min(0).max(100),
  taxIdr: z.number().int().min(0),
  totalIdr: z.number().int().min(0),
});

export const pickupOrderSchema = z.strictObject({
  ticketNumber: z.string().regex(/^#RS-[A-Z0-9]{4}$/),
  createdAtIso: z.iso.datetime({ offset: true }),
  status: z.literal('received'),
  customerName: z.string().min(2).max(40),
  pickupMethod: pickupMethodSchema,
  pickupSlot: pickupTimeSlotSchema,
  items: z.array(cartLineItemSchema).min(1).max(50),
  appliedPromoCode: z.string().min(4).max(20).nullable(),
  totals: orderTotalsSchema,
});

export const persistedOrderHistorySchema = z
  .array(pickupOrderSchema)
  .max(VALIDATION_LIMITS.maxOrderHistoryItems);
