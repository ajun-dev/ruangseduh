import type {
  BrewMethodId,
  BrewMethodPreset,
  DrinkSizeId,
  MilkId,
  PickupTimeSlot,
  PromoRule,
} from './types';

export const TAX_RATE_PERCENT = 11;

export const CURRENCY_CODE = 'IDR' as const;

export const LOCALE_ID = 'id-ID' as const;

export const TIMEZONE_WIB = 'Asia/Jakarta' as const;

export const MENU_CATALOG_ENDPOINT = '/api/v1/menu.json' as const;

export const CATALOG_FETCH_TIMEOUT_MS = 8000;

export const STORAGE_KEYS = {
  cart: 'ruangseduh:v1:cart',
  orderHistory: 'ruangseduh:v1:order-history',
} as const;

export const VALIDATION_LIMITS = {
  minCustomerNameLength: 2,
  maxCustomerNameLength: 40,
  maxBaristaNoteLength: 80,
  maxSearchQueryLength: 60,
  minPromoCodeLength: 4,
  maxPromoCodeLength: 20,
  minLineQuantity: 1,
  maxLineQuantity: 20,
  maxOrderHistoryItems: 25,
} as const;

export const SIZE_PRICE_DELTA_IDR: Readonly<Record<DrinkSizeId, number>> = {
  regular: 0,
  large: 6000,
};

export const MILK_PRICE_DELTA_IDR: Readonly<Record<MilkId, number>> = {
  full_cream: 0,
  oat: 8000,
  almond: 8000,
};

export const EXTRA_SHOT_PRICE_DELTA_IDR = 7000;

export const PROMO_RULES: readonly PromoRule[] = [
  {
    code: 'SEDUHPAGI',
    strategy: 'percentage',
    percentage: 15,
    maxDiscountIdr: 25000,
    minSubtotalIdr: 50000,
    description: 'Diskon 15% hingga Rp25.000 untuk minimum belanja Rp50.000.',
  },
  {
    code: 'HEMAT10K',
    strategy: 'fixed_amount',
    amountIdr: 10000,
    minSubtotalIdr: 45000,
    description: 'Potongan langsung Rp10.000 untuk minimum belanja Rp45.000.',
  },
];

export const PICKUP_TIME_SLOTS: readonly PickupTimeSlot[] = [
  'asap',
  '07:30',
  '08:30',
  '09:30',
  '10:30',
  '11:30',
  '12:30',
  '13:30',
  '14:30',
  '15:30',
  '16:30',
  '17:30',
  '18:30',
  '19:30',
  '20:30',
];

export const BREW_LIMITS = {
  minRatio: 14,
  maxRatio: 17,
  minDoseGrams: 10,
  maxDoseGrams: 60,
  minWaterMl: 150,
  maxWaterMl: 1000,
} as const;

export const BREW_METHOD_PRESETS: Readonly<Record<BrewMethodId, BrewMethodPreset>> = {
  v60: {
    id: 'v60',
    label: 'V60 Pour Over',
    subtitle: 'Cangkir bersih, aromatik, dan menonjolkan keasaman buah serta floral.',
    defaultDoseGrams: 15,
    defaultWaterMl: 225,
    defaultRatio: 15,
    bloomMultiplier: 2,
    grindSizeLabel: 'Sedang-Halus (Medium-Fine)',
    waterTempC: 93,
    brewTimeLabel: '2:30 – 3:00 menit',
    pourGuidance:
      'Tuang air blooming secara melingkar selama 35–45 detik, lalu lanjutkan 2 hingga 3 kali tuangan bertahap hingga volume target tercapai.',
  },
  french_press: {
    id: 'french_press',
    label: 'French Press',
    subtitle: 'Seduhan imersi penuh dengan tekstur tebal, bulat, dan akhir rasa kakao.',
    defaultDoseGrams: 20,
    defaultWaterMl: 300,
    defaultRatio: 15,
    bloomMultiplier: 2,
    grindSizeLabel: 'Kasar (Coarse)',
    waterTempC: 94,
    brewTimeLabel: '4:00 menit',
    pourGuidance:
      'Basahi seluruh bubuk kopi dengan air blooming 30 detik, tuang sisa air, aduk perlahan di menit pertama, lalu tekan plunger pada menit keempat.',
  },
  aeropress: {
    id: 'aeropress',
    label: 'AeroPress',
    subtitle: 'Ekstraksi cepat bertekanan ringan dengan keseimbangan manis dan kejelasan rasa.',
    defaultDoseGrams: 16,
    defaultWaterMl: 240,
    defaultRatio: 15,
    bloomMultiplier: 2,
    grindSizeLabel: 'Halus-Sedang (Fine-Medium)',
    waterTempC: 90,
    brewTimeLabel: '1:45 – 2:15 menit',
    pourGuidance:
      'Lakukan blooming 30 detik, tuang sisa air lalu aduk lembut 3 kali. Pasang plunger di menit 1:15 dan tekan perlahan selama 30 detik.',
  },
};
