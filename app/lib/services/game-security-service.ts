interface GameChallengeResponse {
  challengeToken: string;
  challengeId: string;
  expiresIn: number;
  songMetadata: {
    noteCount: number;
    songDuration: number;
    difficulty: string;
    expectedScoreRange: {
      min: number;
      max: number;
    };
  };
}

interface SecureGameResult {
  songId: string;
  score: number;
  accuracy: number;
  maxCombo: number;
  notes: {
    perfect: number;
    good: number;
    ok: number;
    early: number;
    miss: number;
  };
  difficulty: string;
  challengeToken: string;
  playedAt: Date;
}

export class GameSecurityService {
  private static challengeCache = new Map<string, GameChallengeResponse>();

  static async createGameChallenge(
    songId: string,
    difficulty: string = 'desktop'
  ): Promise<GameChallengeResponse> {
    const cacheKey = `${songId}-${difficulty}`;

    if (this.challengeCache.has(cacheKey)) {
      const cached = this.challengeCache.get(cacheKey)!;
      const timeLeft =
        cached.expiresIn - (Date.now() - this.getCacheTime(cacheKey));

      if (timeLeft > 60000) {
        return cached;
      } else {
        this.challengeCache.delete(cacheKey);
      }
    }

    try {
      const response = await fetch('/api/game-challenge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ songId, difficulty }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create game challenge');
      }

      const challenge: GameChallengeResponse = await response.json();

      this.challengeCache.set(cacheKey, challenge);
      this.setCacheTime(cacheKey, Date.now());

      setTimeout(() => {
        this.challengeCache.delete(cacheKey);
        this.deleteCacheTime(cacheKey);
      }, challenge.expiresIn - 60000);

      return challenge;
    } catch (error) {
      console.error('Error creating game challenge:', error);
      throw error;
    }
  }

  static async submitSecureGameResult(
    gameResult: SecureGameResult
  ): Promise<any> {
    try {
      const response = await fetch('/api/game-results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameResult),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to submit game result');
      }

      const result = await response.json();

      const cacheKey = `${gameResult.songId}-${gameResult.difficulty}`;
      this.challengeCache.delete(cacheKey);
      this.deleteCacheTime(cacheKey);

      return result;
    } catch (error) {
      console.error('Error submitting game result:', error);
      throw error;
    }
  }

  static validateClientResult(
    gameResult: Omit<SecureGameResult, 'challengeToken' | 'playedAt'>,
    challenge: GameChallengeResponse
  ): boolean {
    const totalNotes = Object.values(gameResult.notes).reduce(
      (a, b) => a + b,
      0
    );

    if (Math.abs(totalNotes - challenge.songMetadata.noteCount) > 3) {
      console.warn('Note count validation failed');
      return false;
    }

    if (gameResult.accuracy > 100 || gameResult.accuracy < 0) {
      console.warn('Invalid accuracy range');
      return false;
    }

    if (gameResult.maxCombo > totalNotes) {
      console.warn('Max combo exceeds total notes');
      return false;
    }

    const { perfect, good, ok, early, miss } = gameResult.notes;
    const totalHits = perfect + good + ok;
    const totalAttempts = perfect + good + ok + early + miss;

    const calculatedAccuracy =
      totalAttempts > 0 ? (totalHits / totalAttempts) * 100 : 100;
    if (Math.abs(calculatedAccuracy - gameResult.accuracy) > 2) {
      console.warn('Accuracy calculation mismatch');
      return false;
    }

    const maxPossibleScore = challenge.songMetadata.expectedScoreRange.max;
    if (gameResult.score > maxPossibleScore * 1.2) {
      console.warn('Score exceeds reasonable maximum');
      return false;
    }

    return true;
  }

  static isValidChallenge(challenge: GameChallengeResponse | null): boolean {
    if (!challenge) return false;

    const cacheKey = Object.keys(this.challengeCache).find(
      key => this.challengeCache.get(key) === challenge
    );

    if (!cacheKey) return false;

    const cacheTime = this.getCacheTime(cacheKey);
    const timeElapsed = Date.now() - cacheTime;

    return timeElapsed < challenge.expiresIn;
  }

  private static cacheTimeMap = new Map<string, number>();

  private static setCacheTime(key: string, time: number): void {
    this.cacheTimeMap.set(key, time);
  }

  private static getCacheTime(key: string): number {
    return this.cacheTimeMap.get(key) || 0;
  }

  private static deleteCacheTime(key: string): void {
    this.cacheTimeMap.delete(key);
  }

  static clearCache(): void {
    this.challengeCache.clear();
    this.cacheTimeMap.clear();
  }

  static getChallengeInfo(
    songId: string,
    difficulty: string
  ): GameChallengeResponse | null {
    const cacheKey = `${songId}-${difficulty}`;
    return this.challengeCache.get(cacheKey) || null;
  }
}
