import { z } from 'zod';

export const gameResultSchema = z.object({
  songId: z.string(),
  songName: z.string(),
  score: z.number().int().min(0).max(20000000).optional(),
  accuracy: z.number().min(0).max(100).optional(),
  perfect: z.number().int().nonnegative().optional(),
  great: z.number().int().nonnegative().optional(),
  good: z.number().int().nonnegative().optional(),
  miss: z.number().int().nonnegative().optional(),
  maxCombo: z.number().int().nonnegative().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  duration: z.number().nonnegative(),
  notes: z
    .object({
      total: z.number().int().nonnegative(),
      perfect: z.number().int().nonnegative(),
      good: z.number().int().nonnegative(),
      miss: z.number().int().nonnegative(),
      ok: z.number().int().nonnegative(),
      early: z.number().int().nonnegative(),
    })
    .optional(),
  playedAt: z.string().datetime().optional(),
  clicks: z.array(z.number()).optional(), // Flat array [time1, x1, y1, time2, x2, y2, ...]
  isMobile: z.boolean().optional(),
  canvasWidth: z.number().optional(),
  canvasHeight: z.number().optional(),
  seasonId: z.string().optional(),
  deviceInfo: z.any().optional(),
});

export type GameResultInput = z.infer<typeof gameResultSchema>;
