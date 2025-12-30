export class ServiceError extends Error {
  constructor(
    public readonly context: string,
    public readonly originalError?: unknown,
    message?: string
  ) {
    super(message || `Error in ${context}`);
    this.name = 'ServiceError';
  }
}

export class ValidationError extends ServiceError {
  constructor(context: string, message: string) {
    super(context, undefined, message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends ServiceError {
  constructor(context: string, resource: string) {
    super(context, undefined, `${resource} not found`);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends ServiceError {
  constructor(context: string = 'Authentication') {
    super(context, undefined, 'Unauthorized access');
    this.name = 'UnauthorizedError';
  }
}

export class InsufficientPointsError extends ServiceError {
  constructor(required: number, available: number) {
    super(
      'Purchase',
      undefined,
      `Insufficient points. Required: ${required}, Available: ${available}`
    );
    this.name = 'InsufficientPointsError';
  }
}
