import { describe, expect, it } from 'vitest';
import { evaluatePromoCode } from '@/domain/promo';

describe('promo code strategy engine', () => {
  it('applies SEDUHPAGI 15% discount when minimum subtotal Rp50.000 is met', () => {
    const result = evaluatePromoCode({ rawCode: '  seduhpagi ', subtotalIdr: 80000 });
    expect(result.isValid).toBe(true);
    if (result.isValid) {
      expect(result.rule.code).toBe('SEDUHPAGI');
      expect(result.discountIdr).toBe(12000);
      expect(result.message).toContain('SEDUHPAGI');
    }
  });

  it('caps SEDUHPAGI discount at Rp25.000 for large orders', () => {
    const result = evaluatePromoCode({ rawCode: 'SEDUHPAGI', subtotalIdr: 250000 });
    expect(result.isValid).toBe(true);
    if (result.isValid) {
      expect(result.discountIdr).toBe(25000);
    }
  });

  it('rejects SEDUHPAGI below Rp50.000 with shortage feedback in Bahasa Indonesia', () => {
    const result = evaluatePromoCode({ rawCode: 'SEDUHPAGI', subtotalIdr: 38000 });
    expect(result.isValid).toBe(false);
    if (!result.isValid) {
      expect(result.reason).toBe('min_subtotal_not_met');
      expect(result.discountIdr).toBe(0);
      expect(result.message).toContain('minimal belanja');
      expect(result.message).toContain('Rp12.000');
    }
  });

  it('applies HEMAT10K fixed Rp10.000 discount at Rp45.000 minimum subtotal', () => {
    const result = evaluatePromoCode({ rawCode: 'hemat10k', subtotalIdr: 45000 });
    expect(result.isValid).toBe(true);
    if (result.isValid) {
      expect(result.rule.code).toBe('HEMAT10K');
      expect(result.discountIdr).toBe(10000);
    }
  });

  it('rejects unknown and malformed promo codes cleanly', () => {
    const unknown = evaluatePromoCode({ rawCode: 'KOPIGRATIS', subtotalIdr: 100000 });
    expect(unknown.isValid).toBe(false);
    if (!unknown.isValid) {
      expect(unknown.reason).toBe('not_found');
    }

    const malformed = evaluatePromoCode({ rawCode: 'AB!', subtotalIdr: 100000 });
    expect(malformed.isValid).toBe(false);
    if (!malformed.isValid) {
      expect(malformed.reason).toBe('invalid_format');
    }
  });
});
