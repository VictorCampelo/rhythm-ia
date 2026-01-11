/**
 * Validation utilities for community gallery feature
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates point price is within acceptable range (0-100)
 * @param pointPrice - The point price to validate
 * @returns ValidationResult with error message if invalid
 */
export function validatePointPrice(pointPrice: unknown): ValidationResult {
  if (typeof pointPrice !== 'number') {
    return {
      valid: false,
      error: 'Point price must be a number',
    };
  }

  if (!Number.isInteger(pointPrice)) {
    return {
      valid: false,
      error: 'Point price must be a whole number',
    };
  }

  if (pointPrice < 0 || pointPrice > 100) {
    return {
      valid: false,
      error: 'Point price must be between 0 and 100',
    };
  }

  return { valid: true };
}

/**
 * Validates a music ID is provided and is a non-empty string
 * @param musicId - The music ID to validate
 * @returns ValidationResult with error message if invalid
 */
export function validateMusicId(musicId: unknown): ValidationResult {
  if (typeof musicId !== 'string' || musicId.trim().length === 0) {
    return {
      valid: false,
      error: 'Music ID is required and must be a non-empty string',
    };
  }

  return { valid: true };
}

/**
 * Validates a description for publication requests
 * @param description - The description to validate
 * @returns ValidationResult with error message if invalid
 */
export function validateDescription(description: unknown): ValidationResult {
  if (typeof description !== 'string') {
    return {
      valid: false,
      error: 'Description must be a string',
    };
  }

  const trimmed = description.trim();

  if (trimmed.length < 10) {
    return {
      valid: false,
      error: 'Description must be at least 10 characters',
    };
  }

  if (trimmed.length > 500) {
    return {
      valid: false,
      error: 'Description must not exceed 500 characters',
    };
  }

  return { valid: true };
}

/**
 * Validates additional info for publication requests
 * @param additionalInfo - The additional info to validate
 * @returns ValidationResult with error message if invalid
 */
export function validateAdditionalInfo(
  additionalInfo: unknown
): ValidationResult {
  if (
    additionalInfo === undefined ||
    additionalInfo === null ||
    additionalInfo === ''
  ) {
    return { valid: true }; // Optional field
  }

  if (typeof additionalInfo !== 'string') {
    return {
      valid: false,
      error: 'Additional info must be a string',
    };
  }

  if (additionalInfo.length > 300) {
    return {
      valid: false,
      error: 'Additional info must not exceed 300 characters',
    };
  }

  return { valid: true };
}

/**
 * Validates a rejection reason is provided
 * @param rejectionReason - The rejection reason to validate
 * @returns ValidationResult with error message if invalid
 */
export function validateRejectionReason(
  rejectionReason: unknown
): ValidationResult {
  if (
    typeof rejectionReason !== 'string' ||
    rejectionReason.trim().length === 0
  ) {
    return {
      valid: false,
      error: 'Rejection reason is required and must be a non-empty string',
    };
  }

  if (rejectionReason.length > 500) {
    return {
      valid: false,
      error: 'Rejection reason must not exceed 500 characters',
    };
  }

  return { valid: true };
}

/**
 * Validates a request ID is provided
 * @param requestId - The request ID to validate
 * @returns ValidationResult with error message if invalid
 */
export function validateRequestId(requestId: unknown): ValidationResult {
  if (typeof requestId !== 'string' || requestId.trim().length === 0) {
    return {
      valid: false,
      error: 'Request ID is required',
    };
  }

  return { valid: true };
}
