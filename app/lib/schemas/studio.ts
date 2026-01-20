import { z } from 'zod';

export const studioSaveSchema = z.object({
  title: z.string().min(1).max(100),
  artist: z.string().min(1).max(100),
  genre: z.string().min(1).max(50),
  tags: z.string().min(0).optional(),
  studioDataUrl: z.string().url(),
  audioUrl: z.string().url().optional(),
  imageUrl: z.string().url().optional(),
  isUpdate: z
    .string()
    .refine(v => v === 'true' || v === 'false')
    .transform(v => v === 'true'),
  songId: z.string().min(0).optional().nullable(),
});

export type StudioSaveInput = z.infer<typeof studioSaveSchema>;
