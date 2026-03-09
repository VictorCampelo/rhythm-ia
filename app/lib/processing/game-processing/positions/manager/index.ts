import { GenerationSettings, NoteType } from '@/lib/types/game-canvas-types';
import { findGroupCenter } from './center';
import { generatePatternPositions } from './pattern-layout';
import { selectPatternForGroup } from './patterns';
import { isPositionValid } from './validation';

// === CONSTANTES DE POSICIONAMENTO ===

/** Margem mínima para posições em dispositivos desktop (5% da tela) */
const DESKTOP_MIN_BOUND = 0.05;

/** Margem máxima para posições em dispositivos desktop (95% da tela) */
const DESKTOP_MAX_BOUND = 0.95;

/** Variação máxima para notas únicas - mantém próximo ao centro do grupo */
const SINGLE_NOTE_VARIATION = 0.02;

/** Número máximo de posições usadas mantidas no histórico para validação */
const MAX_USED_POSITIONS_HISTORY = 20;

/** Fator pequeno de ajuste (30% do maxAdjust) - primeira tentativa de correção */
const SMALL_ADJUSTMENT_FACTOR = 0.3;

/** Fator médio de ajuste (20% do maxAdjust) - ajustes diagonais */
const MEDIUM_ADJUSTMENT_FACTOR = 0.2;

/** Fator grande de ajuste (60% do maxAdjust) - última tentativa antes de desistir */
const LARGE_ADJUSTMENT_FACTOR = 0.6;

/**
 * Ajustes pequenos ao redor da posição original.
 * Inclui movimentos cardinais (cima, baixo, esquerda, direita)
 * e diagonais para encontrar posição válida próxima.
 */
const SMALL_ADJUSTMENTS = [
  { x: SMALL_ADJUSTMENT_FACTOR, y: 0 }, // direita
  { x: -SMALL_ADJUSTMENT_FACTOR, y: 0 }, // esquerda
  { x: 0, y: SMALL_ADJUSTMENT_FACTOR }, // baixo
  { x: 0, y: -SMALL_ADJUSTMENT_FACTOR }, // cima
  { x: MEDIUM_ADJUSTMENT_FACTOR, y: MEDIUM_ADJUSTMENT_FACTOR }, // diagonal inferior direita
  { x: -MEDIUM_ADJUSTMENT_FACTOR, y: MEDIUM_ADJUSTMENT_FACTOR }, // diagonal inferior esquerda
  { x: MEDIUM_ADJUSTMENT_FACTOR, y: -MEDIUM_ADJUSTMENT_FACTOR }, // diagonal superior direita
  { x: -MEDIUM_ADJUSTMENT_FACTOR, y: -MEDIUM_ADJUSTMENT_FACTOR }, // diagonal superior esquerda
];

/**
 * Ajustes grandes como última tentativa.
 * Apenas movimentos cardinais com maior distância.
 */
const LARGE_ADJUSTMENTS = [
  { x: LARGE_ADJUSTMENT_FACTOR, y: 0 }, // direita distante
  { x: -LARGE_ADJUSTMENT_FACTOR, y: 0 }, // esquerda distante
  { x: 0, y: LARGE_ADJUSTMENT_FACTOR }, // baixo distante
  { x: 0, y: -LARGE_ADJUSTMENT_FACTOR }, // cima distante
];

export class SimplePositionManager {
  private readonly usedPositions: {
    x: number;
    y: number;
    groupId: number;
    time: number;
  }[] = [];
  private readonly groupPositionsCache = new Map<
    number,
    { x: number; y: number }[]
  >();
  private readonly margin: number;
  private readonly isMobile: boolean;
  private readonly rng: () => number;
  private readonly settings: GenerationSettings;
  private currentSector = 0;

  constructor(
    margin: number,
    isMobile: boolean,
    rng: () => number,
    settings: GenerationSettings
  ) {
    this.margin = margin;
    this.isMobile = isMobile;
    this.rng = rng;
    this.settings = settings;
  }

  private getMinBound(): number {
    return this.isMobile ? this.margin : DESKTOP_MIN_BOUND;
  }

  private getMaxBound(): number {
    return this.isMobile ? 1 - this.margin : DESKTOP_MAX_BOUND;
  }

  private clampPosition(value: number): number {
    return Math.max(this.getMinBound(), Math.min(this.getMaxBound(), value));
  }

  findGroupCenter(
    groupId: number,
    groupSize: number,
    dominantType: NoteType,
    _time: number
  ): { x: number; y: number } {
    const result = findGroupCenter({
      groupId,
      groupSize,
      dominantType,
      currentSector: this.currentSector,
      usedPositions: this.usedPositions,
      rng: this.rng,
      settings: this.settings,
    });
    this.currentSector = result.nextSector;
    return result.center;
  }

  generateGroupPositions(
    centerX: number,
    centerY: number,
    radius: number,
    totalNotes: number,
    groupId: number
  ): { x: number; y: number }[] {
    if (this.groupPositionsCache.has(groupId)) {
      return this.groupPositionsCache.get(groupId)!;
    }

    if (totalNotes === 1) {
      const angle = this.rng() * Math.PI * 2;
      const distance = this.rng() * SINGLE_NOTE_VARIATION;
      const positions = [
        {
          x: this.clampPosition(centerX + Math.cos(angle) * distance),
          y: this.clampPosition(centerY + Math.sin(angle) * distance),
        },
      ];
      this.groupPositionsCache.set(groupId, positions);
      return positions;
    }

    const pattern = selectPatternForGroup(totalNotes, this.rng);
    const positions = generatePatternPositions(
      pattern,
      centerX,
      centerY,
      radius,
      totalNotes,
      this.rng,
      this.settings
    );

    // Clamp all positions to valid bounds
    const clampedPositions = positions.map(pos => ({
      x: this.clampPosition(pos.x),
      y: this.clampPosition(pos.y),
    }));

    this.groupPositionsCache.set(groupId, clampedPositions);
    return clampedPositions;
  }

  findNotePosition(
    centerX: number,
    centerY: number,
    radius: number,
    noteIndex: number,
    totalNotes: number,
    _time: number,
    groupId: number
  ): { x: number; y: number } {
    const positions = this.generateGroupPositions(
      centerX,
      centerY,
      radius,
      totalNotes,
      groupId
    );

    return positions[noteIndex] || { x: centerX, y: centerY };
  }

  registerPosition(x: number, y: number, time: number, groupId: number): void {
    this.usedPositions.push({ x, y, groupId, time });

    if (this.usedPositions.length > MAX_USED_POSITIONS_HISTORY) {
      this.usedPositions.shift();
    }
  }

  isPositionValid(
    x: number,
    y: number,
    _time: number,
    groupId: number
  ): boolean {
    return isPositionValid(
      x,
      y,
      groupId,
      this.usedPositions,
      this.settings.groupSpacing,
      this.settings.minSpacing
    );
  }

  /**
   * Ajusta uma posição para evitar sobreposição com outras notas.
   *
   * Estratégia de ajuste em 3 fases:
   * 1. Verifica se posição original já é válida
   * 2. Tenta pequenos ajustes (30% e 20% do maxAdjust)
   * 3. Tenta ajustes grandes (60% do maxAdjust)
   * 4. Se nada funcionar, retorna posição original (melhor overlap leve que padrão quebrado)
   */
  adjustForOverlap(
    originalX: number,
    originalY: number,
    groupId: number,
    time: number,
    maxAdjust: number = 0.08
  ): { x: number; y: number } {
    // Fase 1: Verifica se posição original já é válida
    if (this.isPositionValid(originalX, originalY, time, groupId)) {
      return { x: originalX, y: originalY };
    }

    // Fase 2: Tenta pequenos ajustes ao redor da posição original
    for (const adjustment of SMALL_ADJUSTMENTS) {
      const x = this.clampPosition(originalX + adjustment.x * maxAdjust);
      const y = this.clampPosition(originalY + adjustment.y * maxAdjust);

      if (this.isPositionValid(x, y, time, groupId)) {
        return { x, y };
      }
    }

    // Fase 3: Tenta ajustes maiores em direções cardinais
    for (const adjustment of LARGE_ADJUSTMENTS) {
      const x = this.clampPosition(originalX + adjustment.x * maxAdjust);
      const y = this.clampPosition(originalY + adjustment.y * maxAdjust);

      if (this.isPositionValid(x, y, time, groupId)) {
        return { x, y };
      }
    }

    // Fase 4: Retorna posição original (melhor ter leve overlap que padrão quebrado)
    return { x: originalX, y: originalY };
  }
}
