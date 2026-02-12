import { GameState } from '../../../lib/processing/game-processing/game-state';
import { MusicPlayer } from '../../../lib/utils/music-player';
export type GameStatus =
  | 'waiting'
  | 'loading'
  | 'countdown'
  | 'playing'
  | 'paused'
  | 'finished';

export interface GameCanvasProps {
  gameState: GameState | null;
  musicPlayer: MusicPlayer | null;
  isPlaying: boolean;
  isMobile?: boolean;
  combo?: number;
  performanceMode?: boolean;
  artworkUrl?: string | null;
  isStudioMode?: boolean;
  onPointUpdate?: (pointId: string, x: number, y: number) => void;
  onPointDrag?: (pointId: string, x: number, y: number) => void;
  isDraggable?: boolean;
  onHit?: (accuracy: 'perfect' | 'good' | 'ok' | 'miss') => void;
}

export interface FeedbackText {
  id: number;
  text: string;
  x: number;
  y: number;
  life: number;
  opacity: number;
  color: string;
  size: number;
}

export interface Shockwave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  color: string;
}

export interface FlashEffect {
  life: number;
  maxLife: number;
  opacity: number;
  color: string;
}

// Flying score popup effect
export interface FlyingScore {
  id: number;
  score: number;
  x: number;
  y: number;
  targetY: number;
  life: number;
  maxLife: number;
  color: string;
  scale: number;
  isPerfect: boolean;
}

export interface VisualEffects {
  texts: FeedbackText[];
  shockwaves: Shockwave[];
  flash: FlashEffect | null;
  particles: any[];
  ambientParticles: any[];
  travelingParticles: any[];
  // New fun effects
  flyingScores: FlyingScore[];
  cursorTrail: CursorTrailPoint[];
}

export interface HitEffectResult {
  accuracy: string;
  color: string;
  x: number;
  y: number;
  isPerfect: boolean;
  score?: number;
  combo?: number;
}

export interface MousePosition {
  x: number;
  y: number;
}

export interface CursorTrailPoint {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color?: string;
}
