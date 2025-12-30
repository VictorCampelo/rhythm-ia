/**
 * Health System for Rhythm Game
 *
 * Implements a Guitar Hero-like health system with:
 * - Health bar that depletes on misses
 * - Recovery on good/perfect hits
 * - Game over when health reaches zero
 * - Dynamic difficulty adjustment based on performance
 */

export type GameMode = 'free' | 'life';

export interface HealthSystemState {
  currentHealth: number;
  maxHealth: number;
  gameMode: GameMode;
  isGameOver: boolean;
  consecutiveMisses: number;
  consecutiveHits: number;
  healthChangeReason: 'hit' | 'miss' | 'perfect' | 'good' | 'ok' | null;
  healthChangeAmount: number; // Added to track the amount of health change
}

export class HealthSystem {
  private state: HealthSystemState;
  private healthHistory: number[] = [];
  private maxHistoryLength = 50;

  // Health configuration
  private static readonly MAX_HEALTH = 100;
  private static readonly PERFECT_HIT_HEALTH = 3; // Increased for better reward
  private static readonly GOOD_HIT_HEALTH = 1.5; // Increased for better reward
  private static readonly OK_HIT_HEALTH = 0.75; // Adjusted for balance
  private static readonly MISS_PENALTY = 2.5; // Adjusted for more impact
  private static readonly COMBO_BONUS_MULTIPLIER = 1.5; // Increased from 1.2

  // Difficulty scaling
  private static readonly CONSECUTIVE_MISSES_THRESHOLD = 3; // Increased from 3
  private static readonly CONSECUTIVE_HITS_BONUS_THRESHOLD = 5; // Reduced from 5
  private static readonly HEALTH_DECAY_RATE = 0.02; // Adjusted for more forgiving gameplay

  constructor(gameMode: GameMode = 'free') {
    this.state = {
      currentHealth: HealthSystem.MAX_HEALTH,
      maxHealth: HealthSystem.MAX_HEALTH,
      gameMode,
      isGameOver: false,
      consecutiveMisses: 0,
      consecutiveHits: 0,
      healthChangeReason: null,
      healthChangeAmount: 0, // Initialize health change amount
    };
  }

  /**
   * Process a hit result and update health accordingly
   */
  processHit(accuracy: 'perfect' | 'good' | 'ok' | 'miss'): void {
    if (this.state.gameMode === 'free' || this.state.isGameOver) {
      return;
    }

    this.state.healthChangeReason = accuracy;
    this.state.consecutiveMisses = 0;

    let healthChange = 0;

    switch (accuracy) {
      case 'perfect':
        healthChange = HealthSystem.PERFECT_HIT_HEALTH;
        this.state.consecutiveHits++;
        break;
      case 'good':
        healthChange = HealthSystem.GOOD_HIT_HEALTH;
        this.state.consecutiveHits++;
        break;
      case 'ok':
        healthChange = HealthSystem.OK_HIT_HEALTH;
        this.state.consecutiveHits++;
        break;
      case 'miss':
        healthChange = -HealthSystem.MISS_PENALTY;
        this.state.consecutiveHits = 0;
        this.state.consecutiveMisses++;
        break;
    }

    // Apply combo bonus for consecutive hits
    if (
      this.state.consecutiveHits >=
      HealthSystem.CONSECUTIVE_HITS_BONUS_THRESHOLD
    ) {
      healthChange *= HealthSystem.COMBO_BONUS_MULTIPLIER;
    }

    // Apply increased penalty for consecutive misses
    if (
      this.state.consecutiveMisses >= HealthSystem.CONSECUTIVE_MISSES_THRESHOLD
    ) {
      const penaltyMultiplier =
        1 +
        (this.state.consecutiveMisses -
          HealthSystem.CONSECUTIVE_MISSES_THRESHOLD) *
          0.3;
      healthChange *= penaltyMultiplier;
    }

    // Track the health change amount for UI feedback
    this.state.healthChangeAmount = healthChange;

    this.updateHealth(healthChange);
  }

  /**
   * Update health by the specified amount
   */
  private updateHealth(change: number): void {
    const previousHealth = this.state.currentHealth;
    this.state.currentHealth = Math.max(
      0,
      Math.min(this.state.maxHealth, this.state.currentHealth + change)
    );

    // Track health history for analysis
    this.healthHistory.push(this.state.currentHealth);
    if (this.healthHistory.length > this.maxHistoryLength) {
      this.healthHistory.shift();
    }

    // Check for game over
    if (this.state.currentHealth <= 0) {
      this.state.isGameOver = true;
    }

    // Check for health recovery (for UI feedback)
    if (change > 0 && previousHealth < this.state.currentHealth) {
      this.state.healthChangeReason = 'hit'; // Set to hit for positive changes
    }
  }

  /**
   * Apply passive health decay over time (for life mode)
   */
  applyTimeDecay(deltaTime: number): void {
    if (this.state.gameMode === 'free' || this.state.isGameOver) {
      return;
    }

    // Use a more precise time-based calculation
    const decay = HealthSystem.HEALTH_DECAY_RATE * (deltaTime / 1000);
    this.updateHealth(-decay);
    this.state.healthChangeReason = null; // Time decay doesn't show as a reason
    this.state.healthChangeAmount = -decay; // Track the decay amount
  }

  /**
   * Reset the health system
   */
  reset(gameMode?: GameMode): void {
    this.state = {
      currentHealth: HealthSystem.MAX_HEALTH,
      maxHealth: HealthSystem.MAX_HEALTH,
      gameMode: gameMode || this.state.gameMode,
      isGameOver: false,
      consecutiveMisses: 0,
      consecutiveHits: 0,
      healthChangeReason: null,
      healthChangeAmount: 0, // Reset health change amount
    };
    this.healthHistory = [];
  }

  /**
   * Get current state
   */
  getState(): HealthSystemState {
    return { ...this.state };
  }

  /**
   * Get health percentage (0-1)
   */
  getHealthPercentage(): number {
    return this.state.currentHealth / this.state.maxHealth;
  }

  /**
   * Get health color based on current health level
   */
  getHealthColor(): string {
    const percentage = this.getHealthPercentage();

    if (percentage > 0.6) return '#10b981'; // Green
    if (percentage > 0.3) return '#f59e0b'; // Yellow/Orange
    return '#ef4444'; // Red
  }

  /**
   * Check if player is in danger zone (low health)
   */
  isInDangerZone(): boolean {
    return this.getHealthPercentage() < 0.25;
  }

  /**
   * Get performance trend based on health history
   */
  getPerformanceTrend(): 'improving' | 'declining' | 'stable' {
    if (this.healthHistory.length < 10) return 'stable';

    const recent = this.healthHistory.slice(-5);
    const older = this.healthHistory.slice(-10, -5);

    const recentAvg = recent.reduce((sum, val) => sum + val, 0) / recent.length;
    const olderAvg = older.reduce((sum, val) => sum + val, 0) / older.length;

    if (recentAvg > olderAvg + 5) return 'improving';
    if (recentAvg < olderAvg - 5) return 'declining';
    return 'stable';
  }

  /**
   * Get recommended difficulty adjustment based on performance
   */
  getDifficultyRecommendation(): 'increase' | 'decrease' | 'maintain' {
    const trend = this.getPerformanceTrend();
    const avgHealth =
      this.healthHistory.reduce((sum, val) => sum + val, 0) /
      this.healthHistory.length;

    if (trend === 'improving' && avgHealth > 70) return 'increase';
    if (trend === 'declining' || avgHealth < 30) return 'decrease';
    return 'maintain';
  }

  /**
   * Calculate health recovery amount for revival items (if implemented later)
   */
  calculateRecovery(recoveryType: 'small' | 'medium' | 'full'): number {
    switch (recoveryType) {
      case 'small':
        return Math.min(20, HealthSystem.MAX_HEALTH - this.state.currentHealth);
      case 'medium':
        return Math.min(50, HealthSystem.MAX_HEALTH - this.state.currentHealth);
      case 'full':
        return HealthSystem.MAX_HEALTH - this.state.currentHealth;
    }
  }

  /**
   * Get the last health change amount for UI feedback
   */
  getLastHealthChangeAmount(): number {
    return this.state.healthChangeAmount;
  }
}
