import { z } from 'zod';

export const gameResultSchema = z.object({
  songId: z.string(),
  songName: z.string(),
  score: z.number().int().min(0).max(1000000),
  accuracy: z.number().min(0).max(100),
  perfect: z.number().int().nonnegative(),
  great: z.number().int().nonnegative(),
  good: z.number().int().nonnegative(),
  miss: z.number().int().nonnegative(),
  maxCombo: z.number().int().nonnegative(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  duration: z.number().nonnegative(),
  notes: z.array(z.any()), // Can be more specific if notes structure is known
  playedAt: z.string().datetime().optional(),
});

export type GameResultInput = z.infer<typeof gameResultSchema>;
