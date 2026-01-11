import {
  validateAdditionalInfo,
  validateDescription,
  validateMusicId,
  validatePointPrice,
  validateRejectionReason,
  validateRequestId,
} from '../validation';

describe('Validation Utilities', () => {
  describe('validatePointPrice', () => {
    it('should accept valid point prices (0-100)', () => {
      expect(validatePointPrice(0).valid).toBe(true);
      expect(validatePointPrice(50).valid).toBe(true);
      expect(validatePointPrice(100).valid).toBe(true);
    });

    it('should reject negative point prices', () => {
      const result = validatePointPrice(-1);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('between 0 and 100');
    });

    it('should reject point prices over 100', () => {
      const result = validatePointPrice(101);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('between 0 and 100');
    });

    it('should reject non-integer point prices', () => {
      const result = validatePointPrice(50.5);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('whole number');
    });

    it('should reject non-number point prices', () => {
      const result = validatePointPrice('50' as any);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must be a number');
    });
  });

  describe('validateMusicId', () => {
    it('should accept valid music IDs', () => {
      expect(validateMusicId('music-123').valid).toBe(true);
      expect(validateMusicId('abc').valid).toBe(true);
    });

    it('should reject empty music IDs', () => {
      const result = validateMusicId('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject whitespace-only music IDs', () => {
      const result = validateMusicId('   ');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject non-string music IDs', () => {
      const result = validateMusicId(123 as any);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject undefined music IDs', () => {
      const result = validateMusicId(undefined);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });
  });

  describe('validateDescription', () => {
    it('should accept valid descriptions', () => {
      expect(validateDescription('This is a valid description').valid).toBe(
        true
      );
      expect(validateDescription('a'.repeat(10)).valid).toBe(true);
      expect(validateDescription('a'.repeat(500)).valid).toBe(true);
    });

    it('should reject descriptions under 10 characters', () => {
      const result = validateDescription('short');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('at least 10 characters');
    });

    it('should reject descriptions over 500 characters', () => {
      const result = validateDescription('a'.repeat(501));
      expect(result.valid).toBe(false);
      expect(result.error).toContain('not exceed 500 characters');
    });

    it('should reject non-string descriptions', () => {
      const result = validateDescription(123 as any);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must be a string');
    });
  });

  describe('validateAdditionalInfo', () => {
    it('should accept valid additional info', () => {
      expect(validateAdditionalInfo('Some additional info').valid).toBe(true);
      expect(validateAdditionalInfo('a'.repeat(300)).valid).toBe(true);
    });

    it('should accept empty/undefined additional info (optional field)', () => {
      expect(validateAdditionalInfo('').valid).toBe(true);
      expect(validateAdditionalInfo(undefined).valid).toBe(true);
      expect(validateAdditionalInfo(null).valid).toBe(true);
    });

    it('should reject additional info over 300 characters', () => {
      const result = validateAdditionalInfo('a'.repeat(301));
      expect(result.valid).toBe(false);
      expect(result.error).toContain('not exceed 300 characters');
    });

    it('should reject non-string additional info', () => {
      const result = validateAdditionalInfo(123 as any);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('must be a string');
    });
  });

  describe('validateRejectionReason', () => {
    it('should accept valid rejection reasons', () => {
      expect(
        validateRejectionReason('This music violates our guidelines').valid
      ).toBe(true);
      expect(validateRejectionReason('a'.repeat(10)).valid).toBe(true);
    });

    it('should reject empty rejection reasons', () => {
      const result = validateRejectionReason('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject whitespace-only rejection reasons', () => {
      const result = validateRejectionReason('   ');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject rejection reasons over 500 characters', () => {
      const result = validateRejectionReason('a'.repeat(501));
      expect(result.valid).toBe(false);
      expect(result.error).toContain('not exceed 500 characters');
    });

    it('should reject non-string rejection reasons', () => {
      const result = validateRejectionReason(123 as any);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });
  });

  describe('validateRequestId', () => {
    it('should accept valid request IDs', () => {
      expect(validateRequestId('req-123').valid).toBe(true);
      expect(validateRequestId('abc').valid).toBe(true);
    });

    it('should reject empty request IDs', () => {
      const result = validateRequestId('');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject whitespace-only request IDs', () => {
      const result = validateRequestId('   ');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });

    it('should reject non-string request IDs', () => {
      const result = validateRequestId(123 as any);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('required');
    });
  });
});
