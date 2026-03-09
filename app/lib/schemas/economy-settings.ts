import { POINT_SETTING_TYPES } from '@/lib/types/economy-settings';
import { z } from 'zod';

const requiredString = (fieldName: string) =>
  z
    .string({
      error: issue =>
        issue.input === undefined
          ? `${fieldName} is required`
          : `${fieldName} must be a string`,
    })
    .trim()
    .min(1, `${fieldName} is required`);

const optionalDescription = z.string().trim().max(500).optional();

const optionalMetadata = z.record(z.string(), z.unknown()).optional();

export const createPointSettingSchema = z.object({
  type: z.enum(POINT_SETTING_TYPES, {
    error: issue =>
      issue.input === undefined
        ? 'Type is required'
        : 'Invalid point setting type',
  }),
  identifier: requiredString('Identifier'),
  value: z
    .number({
      error: issue =>
        issue.input === undefined
          ? 'Value is required'
          : 'Value must be a number',
    })
    .finite('Value must be a valid number')
    .min(0, 'Value must be zero or a positive number'),
  description: optionalDescription,
  isActive: z.boolean().optional(),
  source: z.string().trim().optional(),
  metadata: optionalMetadata,
});

export const updatePointSettingSchema = z
  .object({
    id: requiredString('Id'),
    type: z.enum(POINT_SETTING_TYPES).optional(),
    identifier: requiredString('Identifier').optional(),
    value: z
      .number({ error: 'Value must be a number' })
      .finite('Value must be a valid number')
      .min(0, 'Value must be zero or a positive number')
      .optional(),
    description: optionalDescription,
    isActive: z.boolean().optional(),
    source: z.string().trim().optional(),
    metadata: optionalMetadata,
  })
  .refine(
    data =>
      data.type !== undefined ||
      data.identifier !== undefined ||
      data.value !== undefined ||
      data.description !== undefined ||
      data.isActive !== undefined ||
      data.source !== undefined ||
      data.metadata !== undefined,
    {
      message: 'At least one field must be provided for update',
      path: ['id'],
    }
  );

export const pointSettingIdSchema = z.object({
  id: requiredString('Id'),
});

export type CreatePointSettingInput = z.infer<typeof createPointSettingSchema>;
export type UpdatePointSettingInput = z.infer<typeof updatePointSettingSchema>;
