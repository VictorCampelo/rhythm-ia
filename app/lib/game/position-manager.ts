/**
 * Enhanced Global Position Manager for rhythm game notes.
 * Creates smooth, playable patterns with better flow and reduced erratic movement.
 * Uses improved flow-based positioning with better spacing and continuity.
 */
export class GlobalPositionManager {
  private positions: { x: number; y: number; time: number }[] = [];
  private readonly TIME_WINDOW = 3500;
  private readonly DEFAULT_POSITION = { x: 0.5, y: 0.5 };
  private readonly DISTANCE_DECAY = 1.5;
  private readonly MIN_SPACING = 0.10;
  private readonly GROUP_SPACING = 0.35;
  private readonly MAX_POSITIONS_CACHE = 60;
  private readonly MARGIN_MULTIPLIER = 1.0;
  private readonly DEFAULT_MAX_TRIES = 100;
  private readonly MARGIN_DOUBLE = 2;
  private lastGroupTime = 0;
  private anchorPoint: { x: number; y: number };
  private lastPosition: { x: number; y: number };
  private anchorCooldown = 0;
  private lastGroupShape: string | null = null;

  // Enhanced flow direction parameters for smoother movement
  private currentFlow: { x: number; y: number } = { x: 0, y: 0 };
  private flowStrength = 0.25;
  private flowDamping = 0.88;
  private flowChangeRate = 0.12;
  private flowMomentum = 0.95;
  
  // Enhanced spiral parameters for more interesting patterns
  private spiralAngle = 0;
  private spiralRadius = 0.22;
  private spiralSpeed = 0.6;
  private spiralCenter: { x: number; y: number };

  // Enhanced pattern state with better timing
  private currentPattern: 'flow' | 'spiral' | 'wave' | 'orbit' = 'flow';
  private patternTimer = 0;
  private patternDuration = 10000; // Switch pattern every 10 seconds for better consistency
  private transitionProgress = 0;
  private lastPatternPosition: { x: number; y: number } = { x: 0.5, y: 0.5 };

  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number
  ) {
    this.anchorPoint = { ...this.DEFAULT_POSITION };
    this.lastPosition = { ...this.DEFAULT_POSITION };
    this.spiralCenter = { x: 0.5, y: 0.5 };
    
    // Initialize flow with smooth random direction
    const angle = this.rng() * Math.PI * 2;
    this.currentFlow.x = Math.cos(angle) * this.flowStrength;
    this.currentFlow.y = Math.sin(angle) * this.flowStrength;
  }

  /**
   * Registra uma nova posição no histórico.
   * Mantém apenas as últimas posições para evitar sobrecarga.
   */
  register(x: number, y: number, time: number): void {
    this.positions.push({ x, y, time });
    this.positions.sort((a, b) => a.time - b.time);
    if (this.positions.length > this.MAX_POSITIONS_CACHE) {
      this.positions = this.positions.slice(-this.MAX_POSITIONS_CACHE);
    }
    const last = this.positions[this.positions.length - 1];
    if (last) {
      this.lastPosition = { x: last.x, y: last.y };
      this.lastPatternPosition = { x: last.x, y: last.y };
    }
  }

  /**
   * Define o tipo de forma para o último grupo.
   * Usado para permitir continuidade entre grupos sequenciais.
   */
  setLastGroupShape(shape: string): void {
    this.lastGroupShape = shape;
  }

  /**
   * Retorna o tipo de forma do último grupo.
   */
  getLastGroupShape(): string | null {
    return this.lastGroupShape;
  }

  /**
   * Verifica se uma posição é válida (dentro dos limites e sem colisão).
   */
  valid(x: number, y: number, time: number, minDist: number): boolean {
    if (!this.isWithinBounds(x, y)) return false;
    return !this.hasCollision(x, y, time, minDist);
  }

  /**
   * Garante que a posição está dentro da área jogável, respeitando margem.
   */
  private isWithinBounds(x: number, y: number): boolean {
    const safeMargin = this.margin * this.MARGIN_MULTIPLIER;
    return (
      x >= safeMargin &&
      x <= 1 - safeMargin &&
      y >= safeMargin &&
      y <= 1 - safeMargin
    );
  }

  /**
   * Verifica se há colisão com posições recentes, considerando espaçamento mínimo.
   */
  private hasCollision(
    x: number,
    y: number,
    time: number,
    minDist: number
  ): boolean {
    const isNewGroup = Math.abs(time - this.lastGroupTime) > this.TIME_WINDOW;
    if (isNewGroup) {
      this.lastGroupTime = time;
    }
    return this.positions.some((p) => {
      const timeDiff = Math.abs(time - p.time);
      if (timeDiff >= this.TIME_WINDOW) return false;
      const distance = Math.hypot(x - p.x, y - p.y);
      const timeRatio = 1 - timeDiff / this.TIME_WINDOW;
      const requiredDistance = isNewGroup
        ? this.GROUP_SPACING
        : Math.max(
            minDist * Math.pow(timeRatio, this.DISTANCE_DECAY),
            this.MIN_SPACING
          );
      return distance < requiredDistance;
    });
  }

  /**
   * Enhanced flow update with better transition handling
   */
  private updateFlow(time: number): void {
    this.patternTimer += 16;
    
    // Handle pattern transitions more smoothly
    if (this.patternTimer > this.patternDuration) {
      this.patternTimer = 0;
      this.transitionProgress = 0;
      const patterns: Array<'flow' | 'spiral' | 'wave' | 'orbit'> = ['flow', 'spiral', 'wave', 'orbit'];
      const oldPattern = this.currentPattern;
      this.currentPattern = patterns[Math.floor(this.rng() * patterns.length)];
      
      // Smooth transition between patterns
      if (this.currentPattern !== oldPattern) {
        this.lastPatternPosition = { ...this.lastPosition };
      }
      
      // Reset spiral parameters for new patterns
      if (this.currentPattern === 'spiral' || this.currentPattern === 'orbit') {
        this.spiralCenter.x = 0.35 + this.rng() * 0.3;
        this.spiralCenter.y = 0.35 + this.rng() * 0.3;
        this.spiralAngle = this.rng() * Math.PI * 2;
      }
    }

    // Update transition progress
    this.transitionProgress = Math.min(1, this.transitionProgress + 0.02);

    // Update flow based on current pattern with enhanced smoothing
    switch (this.currentPattern) {
      case 'flow':
        // Smoother directional flow with momentum
        if (this.rng() < this.flowChangeRate) {
          const angleChange = (this.rng() - 0.5) * 0.3;
          const currentAngle = Math.atan2(this.currentFlow.y, this.currentFlow.x);
          const newAngle = currentAngle + angleChange;
          const newFlowX = Math.cos(newAngle) * this.flowStrength;
          const newFlowY = Math.sin(newAngle) * this.flowStrength;
          
          // Apply momentum for smoother changes
          this.currentFlow.x = this.currentFlow.x * this.flowMomentum + newFlowX * (1 - this.flowMomentum);
          this.currentFlow.y = this.currentFlow.y * this.flowMomentum + newFlowY * (1 - this.flowMomentum);
        }
        break;
        
      case 'spiral':
        // Refined spiral pattern with better radius control
        this.spiralAngle += this.spiralSpeed * 0.08;
        this.spiralRadius = 0.18 + Math.sin(time * 0.0008) * 0.08;
        break;
        
      case 'wave':
        // Improved wave-like motion with better frequency
        const waveAngle = time * 0.0015;
        const waveFlowX = Math.sin(waveAngle) * this.flowStrength;
        const waveFlowY = Math.cos(waveAngle * 0.8) * this.flowStrength * 0.7;
        
        this.currentFlow.x = this.currentFlow.x * 0.7 + waveFlowX * 0.3;
        this.currentFlow.y = this.currentFlow.y * 0.7 + waveFlowY * 0.3;
        break;
        
      case 'orbit':
        // Enhanced orbital motion with variable radius
        this.spiralAngle += this.spiralSpeed * 0.06;
        this.spiralRadius = 0.16 + Math.sin(time * 0.001) * 0.06;
        break;
    }

    // Apply enhanced damping for smoother flow
    this.currentFlow.x *= this.flowDamping;
    this.currentFlow.y *= this.flowDamping;
  }

  /**
   * Enhanced position generation with better pattern transitions
   */
  private generatePatternPosition(time: number): { x: number; y: number } {
    const basePos = this.lastPatternPosition;
    
    switch (this.currentPattern) {
      case 'spiral':
        const spiralPos = {
          x: this.spiralCenter.x + Math.cos(this.spiralAngle) * this.spiralRadius,
          y: this.spiralCenter.y + Math.sin(this.spiralAngle) * this.spiralRadius
        };
        return this.blendPositions(basePos, spiralPos, this.transitionProgress);
        
      case 'orbit':
        const orbitPos = {
          x: this.spiralCenter.x + Math.cos(this.spiralAngle) * this.spiralRadius,
          y: this.spiralCenter.y + Math.sin(this.spiralAngle) * this.spiralRadius
        };
        return this.blendPositions(basePos, orbitPos, this.transitionProgress);
        
      case 'wave':
      case 'flow':
      default:
        // Enhanced flow-based positioning with better continuity
        const flowPos = {
          x: basePos.x + this.currentFlow.x,
          y: basePos.y + this.currentFlow.y
        };
        
        // Add subtle randomness while maintaining flow
        const randomOffset = 0.04;
        const finalPos = {
          x: flowPos.x + (this.rng() - 0.5) * randomOffset,
          y: flowPos.y + (this.rng() - 0.5) * randomOffset
        };
        
        return finalPos;
    }
  }

  /**
   * Smoothly blend between two positions for better transitions
   */
  private blendPositions(
    pos1: { x: number; y: number },
    pos2: { x: number; y: number },
    blend: number
  ): { x: number; y: number } {
    const t = this.smoothStep(blend);
    return {
      x: pos1.x * (1 - t) + pos2.x * t,
      y: pos1.y * (1 - t) + pos2.y * t
    };
  }

  /**
   * Smooth step interpolation for better transitions
   */
  private smoothStep(t: number): number {
    return t * t * (3 - 2 * t);
  }

  /**
   * Enhanced position finding with better fallback system
   */
  find(
    time: number,
    minDist: number,
    maxTries = this.DEFAULT_MAX_TRIES
  ): { x: number; y: number } {
    this.updateFlow(time);

    // Try pattern-based positioning first
    for (let i = 0; i < maxTries * 0.7; i++) {
      let pos = this.generatePatternPosition(time);
      
      // Ensure position is within bounds
      pos.x = Math.max(this.margin, Math.min(1 - this.margin, pos.x));
      pos.y = Math.max(this.margin, Math.min(1 - this.margin, pos.y));

      if (this.valid(pos.x, pos.y, time, minDist)) {
        return pos;
      }
    }

    // Enhanced fallback with multiple strategies
    return this.findSafePositionEnhanced(time, minDist);
  }

  /**
   * Enhanced safe position finding with multiple fallback strategies
   */
  private findSafePositionEnhanced(time: number, minDist: number): { x: number; y: number } {
    // Strategy 1: Try positions around the current flow direction
    const flowCenter = {
      x: this.lastPosition.x + this.currentFlow.x * 0.5,
      y: this.lastPosition.y + this.currentFlow.y * 0.5
    };
    
    const candidates = [
      flowCenter,
      { x: 0.5, y: 0.5 }, // Center
      { x: 0.3, y: 0.3 }, // Corners
      { x: 0.7, y: 0.3 },
      { x: 0.3, y: 0.7 },
      { x: 0.7, y: 0.7 },
      { x: 0.5, y: 0.3 }, // Edges
      { x: 0.5, y: 0.7 },
      { x: 0.3, y: 0.5 },
      { x: 0.7, y: 0.5 }
    ];

    // Try each candidate with slight variations
    for (const candidate of candidates) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const variation = attempt * 0.05;
        const angle = this.rng() * Math.PI * 2;
        const testPos = {
          x: Math.max(this.margin, Math.min(1 - this.margin, 
            candidate.x + Math.cos(angle) * variation)),
          y: Math.max(this.margin, Math.min(1 - this.margin, 
            candidate.y + Math.sin(angle) * variation))
        };
        
        if (this.valid(testPos.x, testPos.y, time, minDist)) {
          return testPos;
        }
      }
    }

    // Final fallback
    return this.DEFAULT_POSITION;
  }

  /**
   * Calcula o menor espaçamento entre a posição proposta e as posições recentes.
   */
  private calculateMinSpacing(x: number, y: number, time: number): number {
    if (this.positions.length === 0) return Infinity;
    return Math.min(
      ...this.positions.map((p) => {
        const timeDiff = Math.abs(time - p.time);
        if (timeDiff >= this.TIME_WINDOW) return Infinity;
        return Math.hypot(x - p.x, y - p.y);
      })
    );
  }
}
