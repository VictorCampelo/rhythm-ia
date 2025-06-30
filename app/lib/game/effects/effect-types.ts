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
