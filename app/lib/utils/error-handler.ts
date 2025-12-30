import { ServiceError } from '../errors/service-error';

export const handleServiceError = (error: unknown, context: string): never => {
  console.error(`Service Error [${context}]:`, error);

  if (error instanceof ServiceError) {
    throw error;
  }

  throw new ServiceError(context, error);
};

export const logError = (context: string, error: unknown): void => {
  console.error(`[${context}]`, error);
};
