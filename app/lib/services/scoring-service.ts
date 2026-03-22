import { GameState } from '../processing/game-processing/game-state';
import { Difficulty } from '../types/game-canvas-types';
import { MusicService } from './music-service';

// SSRF Protection: allowlist of trusted domains for chart data fetching
const ALLOWED_CHART_DOMAINS = ['data.rhyffy.com'];

function validateChartUrl(url: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('INVALID_CHART_URL');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('INSECURE_CHART_URL');
  }
  if (!ALLOWED_CHART_DOMAINS.includes(parsed.hostname)) {
    throw new Error(`CHART_URL_DOMAIN_NOT_ALLOWED: ${parsed.hostname}`);
  }
}

export class ScoringService {
  /**
   * Re-calculates and verifies the game result on the server.
   */
  static async calculateResult(params: {
    songId: string;
    difficulty: Difficulty;
    isMobile: boolean;
    clicks: number[]; // Flat array [time1, x1, y1, time2, x2, y2, ...]
    duration: number;
    canvasWidth?: number;
    canvasHeight?: number;
    playedAt?: string | Date;
  }) {
    const {
      songId,
      difficulty,
      isMobile,
      clicks,
      duration,
      canvasWidth = 1000,
      canvasHeight = 1000,
    } = params;

    // 1. Fetch Chart Data
    const music = await MusicService.getMusicById(songId);
    if (!music) {
      throw new Error(`Music with ID ${songId} not found`);
    }

    // Determine the correct JSON URL for the difficulty
    let chartUrl = music.jsonUrl;
    if (chartUrl.includes('data.rhyffy.com')) {
      // Regular official/studio songs use difficulty suffix
      if (!chartUrl.endsWith(`-${difficulty}.json`)) {
        chartUrl = chartUrl.replace('.json', `-${difficulty}.json`);
      }
    }

    // SSRF guard: only allow trusted domains
    validateChartUrl(chartUrl);
    const response = await fetch(chartUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch song chart from ${chartUrl}`);
    }

    const jsonData = await response.json();
    // Handle both direct JSON and wrapped proxy responses
    const fullChart = jsonData.data || jsonData;
    const onsetData = isMobile ? fullChart.mobile : fullChart.desktop;

    if (!onsetData || !Array.isArray(onsetData)) {
      throw new Error(
        `Incomplete chart data for ${difficulty} on ${isMobile ? 'mobile' : 'desktop'}`
      );
    }

    // 2. Simulate Game
    const game = new GameState(onsetData, isMobile, difficulty);

    // Replay clicks
    for (let i = 0; i < clicks.length; i += 3) {
      const time = clicks[i];
      const x = clicks[i + 1];
      const y = clicks[i + 2];

      game.update(time);
      // Replay the click with the same dimensions the user had
      game.handleClick(
        x * canvasWidth,
        y * canvasHeight,
        time,
        canvasWidth,
        canvasHeight
      );
    }

    // Final update at the end of the song
    game.update(duration * 1000);

    const hitStats = game.getHitStats();
    const finalStats = game.getFinalStats();

    return {
      score: finalStats.score,
      accuracy: finalStats.accuracy,
      maxCombo: finalStats.maxCombo,
      notes: {
        total: game.getTotalNotes(),
        perfect: hitStats.perfect,
        good: hitStats.good,
        ok: hitStats.ok,
        early: hitStats.early,
        miss: hitStats.miss,
      },
    };
  }
}
