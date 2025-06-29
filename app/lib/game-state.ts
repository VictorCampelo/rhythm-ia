import seedrandom from "seedrandom";
import type { OnsetData } from "./audio-processor";

class GlobalPositionManager {
  private occupiedPositions: Array<{ x: number; y: number; time: number }> = [];
  private canvasWidth: number = 1.0;
  private canvasHeight: number = 1.0;
  private margin: number;
  private isMobile: boolean;

  constructor(margin: number, isMobile: boolean = false) {
    this.margin = margin;
    this.isMobile = isMobile;
  }

  registerPosition(x: number, y: number, time: number) {
    this.occupiedPositions.push({ x, y, time });
  }

  isPositionValid(
    x: number,
    y: number,
    time: number,
    minDistance: number
  ): boolean {
    const timeWindow = 4000; // Aumenta para 4s a janela de verificação

    if (
      x < this.margin ||
      x > 1.0 - this.margin ||
      y < this.margin ||
      y > 1.0 - this.margin
    ) {
      return false;
    }

    for (const pos of this.occupiedPositions) {
      const timeDiff = Math.abs(time - pos.time);
      if (timeDiff < timeWindow) {
        const dist = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
        // A distância requerida agora diminui linearmente com o tempo
        const requiredDistance = minDistance * (1 - timeDiff / timeWindow);
        if (dist < requiredDistance) {
          return false;
        }
      }
    }
    return true;
  }

  findValidPosition(
    time: number,
    minDistance: number,
    maxAttempts: number = 200
  ): { x: number; y: number } {
    const usableWidth = 1.0 - 2 * this.margin;
    const usableHeight = 1.0 - 2 * this.margin;
    let bestPos = { x: 0.5, y: 0.5 }; // Fallback position

    for (let i = 0; i < maxAttempts; i++) {
      const x = this.margin + Math.random() * usableWidth;
      const y = this.margin + Math.random() * usableHeight;
      if (this.isPositionValid(x, y, time, minDistance)) {
        return { x, y };
      }
    }
    // Se falhar, retorna o centro (é melhor sobrepor do que quebrar)
    return bestPos;
  }
}

export interface ClickablePoint {
  id: string;
  time: number;
  x: number;
  y: number;
  isActive: boolean;
  wasClicked: boolean;
  number: number;
  groupNumber: number;
  groupId: string;
  type: "circle";
  noteType: "bass" | "mid" | "treble" | "full";
  color: string;
  intensity: number;
  spawnTime: number;
  isGroupComplete: boolean;
  clickTime?: number;
  isClickable: boolean;
  isNextInSequence: boolean;
}

export interface ClickResult {
  accuracy: "perfect" | "good" | "ok" | "early" | "miss";
  points: number;
  combo: boolean;
  noteType: string;
  position: { x: number; y: number };
  isGroupComplete?: boolean;
  wasOutOfSequence?: boolean;
  skippedNotes?: number;
}

export class GameState {
  private points: ClickablePoint[] = [];
  private groups: ClickablePoint[][] = [];
  private currentGroupIndex = 0;
  private score = 0;
  private combo = 0;
  private totalHits = 0;
  private totalAttempts = 0;
  private isPaused = false;
  private rng: () => number;
  private isMobile: boolean;
  private musicIntensity: number = 0.5;
  private lastGroupTime: number = 0;
  private PERFECT_WINDOW: number;
  private GOOD_WINDOW: number;
  private OK_WINDOW: number;

  public onScoreUpdate?: (
    score: number,
    combo: number,
    accuracy: number
  ) => void;

  constructor(data: OnsetData[] | ClickablePoint[], isMobile = false) {
    this.rng = seedrandom("rhythm-game-seed");
    this.isMobile = isMobile;

    // Janelas de tempo mais generosas para mobile
    if (isMobile) {
      this.PERFECT_WINDOW = 80;  // ±80ms
      this.GOOD_WINDOW = 180; // ±180ms
      this.OK_WINDOW = 360;   // ±360ms
    } else {
      this.PERFECT_WINDOW = 50;  // ±50ms
      this.GOOD_WINDOW = 120; // ±120ms
      this.OK_WINDOW = 350;   // ±350ms
    }

    // Type guard to check if data is pre-processed points or raw onsets
    if (data.length > 0 && "noteType" in data[0]) {
      this.points = data as ClickablePoint[];
      // Re-create groups from points if necessary (simple grouping by groupId)
      const groupsMap = new Map<string, ClickablePoint[]>();
      this.points.forEach(p => {
        if (!groupsMap.has(p.groupId)) {
          groupsMap.set(p.groupId, []);
        }
        groupsMap.get(p.groupId)?.push(p);
      });
      this.groups = Array.from(groupsMap.values());
    } else {
      this.generatePoints(data as OnsetData[]);
    }
  }

  private generatePoints(onsetData: OnsetData[]) {
    // Reduzindo a margem no mobile para permitir posições menos centralizadas.
    const margin = this.isMobile ? 0.12 : 0.1;

    const soundGroups = this.createSoundGroups(onsetData);
    const globalPositionManager = new GlobalPositionManager(
      margin,
      this.isMobile
    );

    let globalIndex = 0;
    this.groups = [];

    soundGroups.forEach((groupOnsets, groupIndex) => {
      // Reinicia o gerador de números aleatórios para cada grupo com uma seed única.
      // Isso garante que cada grupo tenha um layout diferente, mas consistente entre as jogadas.
      this.rng = seedrandom(`rhythm-game-seed-group-${groupIndex}`);

      // Calcula intensidade média do grupo
      const avgIntensity =
        groupOnsets.reduce((sum, onset) => sum + onset.strength, 0) /
        groupOnsets.length;
      const avgEnergy =
        groupOnsets.reduce((sum, onset) => sum + onset.frequency.energy, 0) /
        groupOnsets.length;

      // Ajusta posicionamento baseado na intensidade da música
      const intensityFactor = Math.min(1, avgIntensity * 2);
      const energyFactor = Math.min(1, avgEnergy * 3);

      const groupPositions = this.generateMusicResponsivePositions(
        groupOnsets,
        margin,
        globalPositionManager,
        intensityFactor,
        energyFactor
      );

      const groupColor = this.getUniqueGroupColor(groupIndex);

      const groupPoints = groupOnsets.map((onset, localIndex) => {
        const position = groupPositions[localIndex];

        return {
          id: `point-${globalIndex++}`,
          time: onset.time * 1000,
          x: position.x,
          y: position.y,
          isActive: false,
          wasClicked: false,
          number: localIndex + 1,
          groupNumber: groupIndex + 1,
          groupId: `group-${groupIndex}`,
          type: "circle" as const,
          noteType: onset.type,
          color: groupColor,
          intensity: Math.min(1, onset.strength * 2),
          spawnTime: performance.now(),
          isGroupComplete: false,
          isClickable: false,
          isNextInSequence: false,
        };
      });

      groupPoints.sort((a, b) => a.time - b.time);
      this.groups.push(groupPoints);
      this.points.push(...groupPoints);
    });

    this.points.sort((a, b) => a.time - b.time);
  }

  private createSoundGroups(onsets: OnsetData[]): OnsetData[][] {
    const groups: OnsetData[][] = [];

    // Intervalo dinâmico baseado na intensidade da música
    const baseInterval = 1200;
    const minGroupSize = 2;
    const maxGroupSize = this.isMobile ? 3 : 4; // Menor no mobile

    let currentGroup: OnsetData[] = [];
    let lastTime = 0;
    let avgIntensity = 0.3;

    for (let i = 0; i < onsets.length; i++) {
      const onset = onsets[i];
      const currentTime = onset.time * 1000;

      // Atualiza intensidade média
      avgIntensity = avgIntensity * 0.9 + onset.strength * 0.1;

      // Intervalo adaptativo baseado na intensidade
      const dynamicInterval = baseInterval * (1.5 - avgIntensity);
      const timeDiff = currentTime - lastTime;

      const shouldStartNewGroup =
        currentGroup.length === 0 ||
        timeDiff > dynamicInterval ||
        currentGroup.length >= maxGroupSize ||
        (currentGroup.length >= minGroupSize &&
          timeDiff > dynamicInterval * 0.7);

      if (shouldStartNewGroup && currentGroup.length > 0) {
        groups.push([...currentGroup]);
        currentGroup = [];
      }

      currentGroup.push(onset);
      lastTime = currentTime;
    }

    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }

    return groups;
  }

  private isAngleOpen(p1: {x:number, y:number}, p2: {x:number, y:number}, p3: {x:number, y:number}): boolean {
    const v1 = { x: p2.x - p1.x, y: p2.y - p1.y };
    const v2 = { x: p3.x - p2.x, y: p3.y - p2.y };

    const dotProduct = v1.x * v2.x + v1.y * v2.y;

    // Para normalizar, precisamos das magnitudes
    const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
    const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);

    if (mag1 === 0 || mag2 === 0) {
      return true; // Não é possível calcular, permite a posição
    }

    const normalizedDotProduct = dotProduct / (mag1 * mag2);

    // Permite angulos maiores que 120 graus (dot product < -0.5)
    // -1 = 180 graus (reto), 0 = 90 graus, 1 = 0 graus (retorno)
    return normalizedDotProduct < -0.5;
  }

  private generateMusicResponsivePositions(
    groupOnsets: OnsetData[],
    margin: number,
    globalPositionManager: GlobalPositionManager,
    intensityFactor: number,
    energyFactor: number
  ): { x: number; y: number }[] {
    const positions: { x: number; y: number }[] = [];
    const groupSize = groupOnsets.length;
    if (groupSize === 0) return [];

    const minDistance = this.isMobile ? 0.25 : 0.2; // Distância mínima entre pontos

    for (let i = 0; i < groupSize; i++) {
      const time = groupOnsets[i].time * 1000;
      let candidatePosition: { x: number; y: number };
      let positionIsValid = false;
      let attempts = 0;

      while (!positionIsValid && attempts < 200) {
        attempts++;
        candidatePosition = globalPositionManager.findValidPosition(time, minDistance);

        // A verificação de ângulo só se aplica a partir do terceiro ponto
        if (i < 2) {
          positionIsValid = true;
        } else {
          positionIsValid = this.isAngleOpen(positions[i - 2], positions[i - 1], candidatePosition);
        }

        if (positionIsValid) {
          positions.push(candidatePosition);
          globalPositionManager.registerPosition(candidatePosition.x, candidatePosition.y, time);
        }
      }

      // Se após muitas tentativas não encontrar uma posição válida (raro), adiciona no centro
      if (!positionIsValid) {
          const fallbackPosition = { x: 0.5, y: 0.5 };
          positions.push(fallbackPosition);
          globalPositionManager.registerPosition(fallbackPosition.x, fallbackPosition.y, time);
      }
    }
    return positions;
  }

  private getUniqueGroupColor(groupIndex: number): string {
    const groupColors = [
      "#e74c3c",
      "#3498db",
      "#2ecc71",
      "#f39c12",
      "#9b59b6",
      "#1abc9c",
      "#e67e22",
      "#34495e",
      "#f1c40f",
      "#e91e63",
      "#00bcd4",
      "#4caf50",
      "#ff5722",
      "#673ab7",
      "#795548",
      "#607d8b",
      "#ff9800",
      "#8bc34a",
      "#ffeb3b",
      "#03a9f4",
    ];

    return groupColors[groupIndex % groupColors.length];
  }

  update(currentTime: number) {
    if (this.isPaused) return;

    // Calcula intensidade musical atual baseado nos pontos próximos
    const upcomingPoints = this.points.filter((point) => {
      const timeDiff = point.time - currentTime;
      return timeDiff > 0 && timeDiff <= 3000 && !point.wasClicked;
    });

    const currentMusicIntensity =
      upcomingPoints.length > 0
        ? upcomingPoints.reduce((sum, point) => sum + point.intensity, 0) /
          upcomingPoints.length
        : 0.3;

    // Sistema responsivo à música
    const baseAppearTime = this.isMobile ? 1600 : 2000;
    const hitWindow = this.isMobile ? 450 : 400;

    // Ajusta tempo baseado na intensidade musical
    let musicAdjustment = 1.0;
    if (currentMusicIntensity > 0.7) {
      musicAdjustment = 0.8; // Música intensa = aparece mais tarde
    } else if (currentMusicIntensity > 0.5) {
      musicAdjustment = 0.9; // Música moderada = aparece um pouco mais tarde
    } else if (currentMusicIntensity < 0.3) {
      musicAdjustment = 1.2; // Música calma = aparece mais cedo
    }

    // Calcula quantas bolhas estão ativas atualmente
    const currentActiveCount = this.points.filter((point) => {
      const timeDiff = point.time - currentTime;
      return (
        timeDiff <= baseAppearTime &&
        timeDiff >= -hitWindow &&
        !point.wasClicked
      );
    }).length;

    // Ajusta o tempo de aparição baseado na densidade atual E intensidade musical
    let dynamicAppearTime = baseAppearTime * musicAdjustment;

    if (currentActiveCount > 8) {
      dynamicAppearTime = dynamicAppearTime * 0.7;
    } else if (currentActiveCount > 5) {
      dynamicAppearTime = dynamicAppearTime * 0.85;
    } else if (currentActiveCount < 2) {
      dynamicAppearTime = dynamicAppearTime * 1.1;
    }

    this.points.forEach((point) => {
      const timeDiff = point.time - currentTime;
      point.isActive =
        timeDiff <= dynamicAppearTime &&
        timeDiff >= -hitWindow &&
        !point.wasClicked;
    });

    const nextInSequence = this.getNextInSequence();
    this.points.forEach((point) => {
      point.isNextInSequence = point === nextInSequence && point.isActive;
      point.isClickable = point.isActive;
    });

    this.groups.forEach((group) => {
      const allClicked = group.every((point) => point.wasClicked);
      if (allClicked) {
        group.forEach((point) => {
          point.isGroupComplete = true;
        });
      }
    });

    this.points.forEach((point) => {
      // Uma bolha é considerada 'perdida' se o tempo atual passou da janela 'OK'
      if (!point.wasClicked && currentTime > point.time + this.OK_WINDOW) {
        point.wasClicked = true; // Marca como 'clicada' para acionar o estado de 'perdida'
        this.combo = 0;
        this.totalAttempts++;
        this.updateScore();
      }
    });
  }

  private getNextInSequence(): ClickablePoint | null {
    return this.points.find((point) => !point.wasClicked) || null;
  }

  handleClick(
    x: number,
    y: number,
    currentTime: number,
    canvasWidth: number,
    canvasHeight: number
  ): ClickResult | null {
    if (this.isPaused) return null;

    // Normaliza as coordenadas do clique para comparar com as posições normalizadas das bolhas
    const normX = x / canvasWidth;
    const normY = y / canvasHeight;

    const clickablePoints = this.points.filter((point) => point.isClickable);

    if (clickablePoints.length === 0) {
      this.combo = 0;
      this.totalAttempts++;
      this.updateScore();

      return {
        accuracy: "miss",
        points: 0,
        combo: false,
        noteType: "miss",
        position: { x, y }, // Retorna posição em pixels para o feedback visual
      };
    }

    let closestPoint: ClickablePoint | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const point of clickablePoints) {
      // Calcula a distância no espaço normalizado
      const distance = Math.sqrt(
        (normX - point.x) ** 2 + (normY - point.y) ** 2
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPoint = point;
      }
    }

    if (!closestPoint) return null;

    // O raio de clique também precisa ser normalizado
    // Usa a menor dimensão do canvas para calcular um raio normalizado consistente
    const baseRadius =
      (this.isMobile ? 45 : 50) / Math.min(canvasWidth, canvasHeight);
    const hitRadius = baseRadius * 2.0; // Aumenta a área de clique

    const timeDiff = closestPoint.time - currentTime;

    if (closestDistance > hitRadius) {
      this.combo = 0;
      this.totalAttempts++;
      this.updateScore();

      return {
        accuracy: "miss",
        points: 0,
        combo: false,
        noteType: "miss",
        position: { x, y },
      };
    }

    const nextInSequence = this.getNextInSequence();
    const isOutOfSequence = closestPoint !== nextInSequence;

    closestPoint.wasClicked = true;
    closestPoint.clickTime = currentTime;
    closestPoint.isActive = false;
    closestPoint.isClickable = false;

    const group = this.groups.find((g) =>
      g.some((p) => p.id === closestPoint.id)
    );
    const isGroupComplete = group ? group.every((p) => p.wasClicked) : false;

    let accuracy: "perfect" | "good" | "ok" | "early" | "miss";
    let basePoints: number;

    const absTimeDiff = Math.abs(timeDiff);

    if (absTimeDiff <= this.PERFECT_WINDOW) {
      accuracy = "perfect";
      basePoints = 1000;
    } else if (absTimeDiff <= this.GOOD_WINDOW) {
      accuracy = "good";
      basePoints = 600;
    } else if (absTimeDiff <= this.OK_WINDOW) {
      accuracy = "ok";
      basePoints = 300;
    } else {
      accuracy = "early";
      basePoints = 150;
    }

    if (isOutOfSequence) {
      basePoints = Math.floor(basePoints * 0.4);
      accuracy = "early";
      this.combo = Math.floor(this.combo * 0.7);
    }

    const typeMultiplier = {
      bass: 1.0,
      mid: 1.1,
      treble: 1.2,
      full: 1.3,
    };

    let finalPoints = Math.floor(
      basePoints * typeMultiplier[closestPoint.noteType]
    );

    if (
      accuracy === "perfect" ||
      accuracy === "good" ||
      accuracy === "ok" ||
      accuracy === "early"
    ) {
      if (!isOutOfSequence) {
        this.combo++;
      }
      this.totalHits++;

      const comboMultiplier = 1 + Math.floor(this.combo / 3) * 0.2;
      finalPoints = Math.floor(finalPoints * comboMultiplier);

      if (isGroupComplete) {
        finalPoints = Math.floor(finalPoints * 1.5);
      }
    } else {
      this.combo = 0;
    }

    this.score += finalPoints;
    this.totalAttempts++;
    this.updateScore();

    return {
      accuracy,
      points: finalPoints,
      combo: this.combo > 0,
      noteType: `${closestPoint.noteType} G${closestPoint.groupNumber}`,
      // Converte a posição normalizada de volta para pixels para o feedback
      position: {
        x: closestPoint.x * canvasWidth,
        y: closestPoint.y * canvasHeight,
      },
      isGroupComplete,
      wasOutOfSequence: isOutOfSequence,
      skippedNotes: 0,
    };
  }

  private updateScore() {
    const accuracy =
      this.totalAttempts > 0
        ? (this.totalHits / this.totalAttempts) * 100
        : 100;
    this.onScoreUpdate?.(this.score, this.combo, accuracy);
  }

  getActivePoints(currentTime: number): ClickablePoint[] {
    const baseViewWindow = this.isMobile ? 1600 : 2000;
    const missFadeDuration = 800; // Deve corresponder à duração do fade no canvas

    // Conta bolhas que deveriam estar visíveis, sem filtrar por 'wasClicked'
    const potentiallyVisibleCount = this.points.filter(point => {
        const timeDiff = point.time - currentTime;
        return timeDiff <= baseViewWindow && timeDiff >= -this.OK_WINDOW;
    }).length;

    // Ajuste simples baseado na densidade
    let dynamicViewWindow = baseViewWindow;
    if (potentiallyVisibleCount > 8) {
      dynamicViewWindow = baseViewWindow * 0.8;
    } else if (potentiallyVisibleCount < 3) {
      dynamicViewWindow = baseViewWindow * 1.2;
    }

    return this.points.filter(point => {
      const timeDiff = point.time - currentTime;
      // O canvas agora decide como renderizar.
      // A janela de tempo negativa inclui a janela de acerto e a animação de fade-out da falha.
      return timeDiff <= dynamicViewWindow && timeDiff >= -(this.OK_WINDOW + missFadeDuration);
    });
  }

  getNextPoint(): ClickablePoint | null {
    return this.points.find(point => !point.wasClicked) || null;
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
  }

  reset() {
    this.score = 0;
    this.combo = 0;
    this.totalHits = 0;
    this.totalAttempts = 0;
    this.isPaused = false;
    this.currentGroupIndex = 0;

    this.points.forEach((point) => {
      point.isActive = false;
      point.wasClicked = false;
      point.isGroupComplete = false;
      point.clickTime = undefined;
      point.isClickable = false;
      point.isNextInSequence = false;
    });

    this.updateScore();
  }

  getScore() {
    return this.score;
  }

  getCombo() {
    return this.combo;
  }

  getAccuracy() {
    return this.totalAttempts > 0
      ? (this.totalHits / this.totalAttempts) * 100
      : 100;
  }
}
