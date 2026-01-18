import { z } from 'zod';

export const studioSaveSchema = z.object({
  title: z.string().min(1).max(100),
  artist: z.string().min(1).max(100),
  genre: z.string().min(1).max(50),
  tags: z.string().optional(),
  studioDataUrl: z.string().url(),
  isUpdate: z
    .string()
    .refine(v => v === 'true' || v === 'false')
    .transform(v => v === 'true'),
  songId: z.string().optional().nullable(),
  // Files are usually handled separately from the Zod schema when using withValidation as currently implemented for JSON
  // but if we use it for FormData we might need a different approach or specialized schema.
});

export type StudioSaveInput = z.infer<typeof studioSaveSchema>;
