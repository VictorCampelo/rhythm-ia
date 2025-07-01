import type { GameState } from "../../lib/game-state";
import type { ClickablePoint } from "../../lib/shared/types";
import type { MusicPlayer } from "../../lib/music-player";

export interface GameCanvasProps {
  gameState: GameState | null;
  musicPlayer: MusicPlayer | null;
  isPlaying: boolean;
  isMobile?: boolean;
  combo: number;
  performanceMode?: boolean;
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

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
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

export interface TravelingParticle {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
  speed: number;
  color: string;
  life?: number;
}

export interface FlashEffect {
  life: number;
  maxLife: number;
  opacity: number;
  color: string;
}

export interface AmbientParticle {
  id: number;
  originX: number;
  originY: number;
  radius: number;
  angle: number;
  speed: number;
  life: number;
  opacity: number;
  color: string;
  size: number;
}

export interface VisualEffects {
  texts: FeedbackText[];
  particles: Particle[];
  shockwaves: Shockwave[];
  ambientParticles: AmbientParticle[];
  travelingParticles: TravelingParticle[];
  flash: FlashEffect | null;
}

export interface HitEffectResult {
  accuracy: string;
  color: string;
  x: number;
  y: number;
  isPerfect: boolean;
}

export interface MousePosition {
  x: number;
  y: number;
}
