import { PROMO_RULES } from './constants';
import { formatIdr } from './formatters';
import { promoCodeInputSchema } from './schemas';
import type {
  FixedAmountPromoRule,
  PercentagePromoRule,
  PromoEvaluationResult,
  PromoRule,
} from './types';

type DiscountCalculator<TRule extends PromoRule> = (rule: TRule, subtotalIdr: number) => number;

interface PromoStrategyRegistry {
  readonly percentage: DiscountCalculator<PercentagePromoRule>;
  readonly fixed_amount: DiscountCalculator<FixedAmountPromoRule>;
}

/**
 * Strategy registry supporting Open/Closed extension of discount algorithms
 * without modifying evaluation or order-total orchestration logic.
 */
const PROMO_DISCOUNT_STRATEGIES: PromoStrategyRegistry = {
  percentage: (rule, subtotalIdr) => {
    const rawDiscountIdr = Math.round((subtotalIdr * rule.percentage) / 100);
    return Math.min(rawDiscountIdr, rule.maxDiscountIdr, subtotalIdr);
  },
  fixed_amount: (rule, subtotalIdr) => Math.min(rule.amountIdr, subtotalIdr),
};

export function computePromoDiscountIdr(rule: PromoRule, subtotalIdr: number): number {
  if (subtotalIdr < rule.minSubtotalIdr || subtotalIdr <= 0) {
    return 0;
  }

  if (rule.strategy === 'percentage') {
    return PROMO_DISCOUNT_STRATEGIES.percentage(rule, subtotalIdr);
  }
  return PROMO_DISCOUNT_STRATEGIES.fixed_amount(rule, subtotalIdr);
}

export function findPromoRule(
  code: string | null,
  rules: readonly PromoRule[] = PROMO_RULES,
): PromoRule | null {
  if (code === null) {
    return null;
  }
  const normalized = code.trim().toUpperCase();
  return rules.find((rule) => rule.code === normalized) ?? null;
}

export interface EvaluatePromoParams {
  readonly rawCode: string;
  readonly subtotalIdr: number;
  readonly rules?: readonly PromoRule[];
}

export function evaluatePromoCode(params: EvaluatePromoParams): PromoEvaluationResult {
  const { rawCode, subtotalIdr, rules = PROMO_RULES } = params;
  const parsed = promoCodeInputSchema.safeParse(rawCode);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Format kode promo tidak valid.';
    return {
      isValid: false,
      reason: 'invalid_format',
      discountIdr: 0,
      message: firstIssue,
    };
  }

  const rule = findPromoRule(parsed.data, rules);
  if (rule === null) {
    return {
      isValid: false,
      reason: 'not_found',
      discountIdr: 0,
      message: `Kode promo "${parsed.data}" tidak ditemukan. Coba SEDUHPAGI atau HEMAT10K.`,
    };
  }

  if (subtotalIdr < rule.minSubtotalIdr) {
    const shortageIdr = rule.minSubtotalIdr - subtotalIdr;
    return {
      isValid: false,
      reason: 'min_subtotal_not_met',
      discountIdr: 0,
      message: `Kode ${rule.code} membutuhkan minimal belanja ${formatIdr(rule.minSubtotalIdr)} (kurang ${formatIdr(shortageIdr)}).`,
    };
  }

  const discountIdr = computePromoDiscountIdr(rule, subtotalIdr);
  return {
    isValid: true,
    rule,
    discountIdr,
    message: `Kode ${rule.code} diterapkan — hemat ${formatIdr(discountIdr)}.`,
  };
}
