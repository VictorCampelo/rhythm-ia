import { DAILY_CHALLENGE_REWARD_TIERS } from '@/lib/constants/economy';

export const DAILY_CHALLENGE_TEMPLATES = {
  SCORE: {
    titles: ['Pontuador Diário', 'Caçador de Pontos', 'Score Master'],
    targets: [30000, 50000, 75000, 100000],
    rewards: [...DAILY_CHALLENGE_REWARD_TIERS.SCORE],
  },
  ACCURACY: {
    titles: ['Precisão Perfeita', 'Mira Certeira', 'Acerto Total'],
    targets: [85, 90, 95, 98],
    rewards: [...DAILY_CHALLENGE_REWARD_TIERS.ACCURACY],
  },
  COMBO: {
    titles: ['Combo Master', 'Sequência Perfeita', 'Combo Infinito'],
    targets: [50, 100, 200, 300],
    rewards: [...DAILY_CHALLENGE_REWARD_TIERS.COMBO],
  },
  PERFECT_SONGS: {
    titles: ['Perfeição Musical', 'Mestre da Perfeição', 'Sem Erros'],
    targets: [1, 3, 5, 10],
    rewards: [...DAILY_CHALLENGE_REWARD_TIERS.PERFECT_SONGS],
  },
  PLAY_TIME: {
    titles: ['Maratonista', 'Dedicação Total', 'Jogador Incansável'],
    targets: [1800, 3600, 7200, 14400],
    rewards: [...DAILY_CHALLENGE_REWARD_TIERS.PLAY_TIME],
  },
} as const;

export const CHALLENGE_TYPES = {
  SCORE: 'score',
  ACCURACY: 'accuracy',
  COMBO: 'combo',
  PERFECT_SONGS: 'perfect_songs',
  PLAY_TIME: 'play_time',
  RANK_ACHIEVEMENT: 'rank_achievement',
} as const;
