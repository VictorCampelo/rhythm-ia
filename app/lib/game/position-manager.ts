/**
 * Gerenciador global de posições para notas do jogo de ritmo.
 * Garante que as posições geradas estejam dentro dos limites seguros,
 * não fiquem muito distantes ou "malucas", e respeitem espaçamento mínimo.
 * Usa histórico recente para evitar sobreposição e gerar padrões jogáveis.
 */
export class GlobalPositionManager {
  private positions: { x: number; y: number; time: number }[] = [];
  private readonly TIME_WINDOW = 4000;
  private readonly DEFAULT_POSITION = { x: 0.5, y: 0.5 };
  private readonly DISTANCE_DECAY = 1.8;
  private readonly MIN_SPACING = 0.15;
  private readonly GROUP_SPACING = 0.35;
  private readonly MAX_POSITIONS_CACHE = 50;
  private readonly MARGIN_MULTIPLIER = 1.1;
  private readonly DEFAULT_MAX_TRIES = 200;
  private readonly MARGIN_DOUBLE = 2;
  private lastGroupTime = 0;

  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number
  ) {}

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
   * Encontra uma posição válida para o tempo e espaçamento desejados.
   * Evita gerar posições muito distantes do último ponto e sempre dentro da área jogável.
   * Se não encontrar, retorna o oposto do último ponto (espelhado).
   */
  find(
    time: number,
    minDist: number,
    maxTries = this.DEFAULT_MAX_TRIES
  ): { x: number; y: number } {
    const width = 1 - this.MARGIN_DOUBLE * this.margin;
    const height = 1 - this.MARGIN_DOUBLE * this.margin;
    let bestPosition = this.DEFAULT_POSITION;
    let maxSpacing = 0;

    const lastPosition =
      this.positions.length > 0
        ? this.positions[this.positions.length - 1]
        : null;

    for (let attempt = 0; attempt < maxTries; attempt++) {
      let position;
      if (lastPosition && attempt < maxTries * 0.8) {
        // Gera ao redor do último ponto, mas limita o raio para não ficar longe
        const angle = this.rng() * Math.PI * 2;
        // Raio máximo limitado para não gerar posições distantes
        const maxRadius = Math.min(this.GROUP_SPACING, 0.4);
        const minRadius = 0.15;
        const radius = minRadius + this.rng() * (maxRadius - minRadius);
        position = {
          x: lastPosition.x + Math.cos(angle) * radius,
          y: lastPosition.y + Math.sin(angle) * radius,
        };
        // Se sair dos limites, ajusta para dentro
        position.x = Math.max(this.margin, Math.min(1 - this.margin, position.x));
        position.y = Math.max(this.margin, Math.min(1 - this.margin, position.y));
      } else {
        // Gera aleatório dentro da área jogável
        position = {
          x: this.margin + this.rng() * width,
          y: this.margin + this.rng() * height,
        };
      }

      if (this.valid(position.x, position.y, time, minDist)) {
        const minSpacing = this.calculateMinSpacing(
          position.x,
          position.y,
          time
        );
        if (minSpacing > maxSpacing) {
          maxSpacing = minSpacing;
          bestPosition = position;
        }
      }
    }

    if (maxSpacing === 0 && lastPosition) {
      // Espelha o último ponto, mas garante que não fique fora dos limites
      const mirrored = {
        x: Math.max(this.margin, Math.min(1 - this.margin, 1 - lastPosition.x)),
        y: Math.max(this.margin, Math.min(1 - this.margin, 1 - lastPosition.y)),
      };
      return mirrored;
    }

    return bestPosition;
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
