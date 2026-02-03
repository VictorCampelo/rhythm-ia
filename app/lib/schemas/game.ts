import { z } from 'zod';

export const gameResultSchema = z.object({
  songId: z.string(),
  songName: z.string(),
  score: z.number().int().min(0).max(20000000),
  accuracy: z.number().min(0).max(100),
  perfect: z.number().int().nonnegative(),
  great: z.number().int().nonnegative(),
  good: z.number().int().nonnegative(),
  miss: z.number().int().nonnegative(),
  maxCombo: z.number().int().nonnegative(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  duration: z.number().nonnegative(),
  notes: z.object({
    total: z.number().int().nonnegative(),
    perfect: z.number().int().nonnegative(),
    good: z.number().int().nonnegative(),
    miss: z.number().int().nonnegative(),
    ok: z.number().int().nonnegative(),
    early: z.number().int().nonnegative(),
  }),
  playedAt: z.string().datetime().optional(),
});

export type GameResultInput = z.infer<typeof gameResultSchema>;
