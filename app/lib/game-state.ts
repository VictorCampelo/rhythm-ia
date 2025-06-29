import seedrandom from "seedrandom";
import { ClickablePoint, ClickResult, OnsetData } from "./shared/types";
import { createGroups } from "./game/create-groups";
import { GlobalPositionManager } from "./game/position-manager";
import { generatePositions } from "./game/positions";
import { groupColor } from "./game/colors";

const AUDIO_SYNC_OFFSET_MS = 40;

export class GameState {
  private points: ClickablePoint[] = [];
  private groups: ClickablePoint[][] = [];
  private currentGroupIndex = 0;
  private score = 0;
  private combo = 0;
  private totalHits = 0;
  private totalAttempts = 0;
  private isPaused = false;
  private hitStats = {
    perfect: 0,
    good: 0,
    ok: 0,
    early: 0,
    miss: 0,
  };
  private rng: () => number;
  private isMobile: boolean;
  private musicIntensity: number = 0.5;
  private lastGroupTime: number = 0;
  public readonly PERFECT_WINDOW: number;
  public readonly GOOD_WINDOW: number;
  public readonly OK_WINDOW: number;
  public readonly APPEAR_WINDOW: number;
  private patternLayouts: Map<string, { x: number; y: number }[]> = new Map();

  public onScoreUpdate?: (
    score: number,
    combo: number,
    accuracy: number
  ) => void;

  constructor(data: OnsetData[] | ClickablePoint[], isMobile = false) {
    this.rng = seedrandom("rhythm-game-seed");
    this.isMobile = isMobile;

    if (isMobile) {
      this.PERFECT_WINDOW = 100;
      this.GOOD_WINDOW = 200;
      this.OK_WINDOW = 400;
      this.APPEAR_WINDOW = 1200;
    } else {
      this.PERFECT_WINDOW = 70;
      this.GOOD_WINDOW = 160;
      this.OK_WINDOW = 380;
      this.APPEAR_WINDOW = 1500;
    }

    if (data.length > 0 && "noteType" in data[0]) {
      this.points = data as ClickablePoint[];
      // Re-create groups from points if necessary (simple grouping by groupId)
      const groupsMap = new Map<string, ClickablePoint[]>();
      this.points.forEach((p) => {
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
    this.patternLayouts.clear();
    this.rng = seedrandom("rhythm-game-position-seed");

    const margin = this.isMobile ? 0.12 : 0.1;
    const soundGroups = createGroups(onsetData, this.isMobile);
    const globalPositionManager = new GlobalPositionManager(
      margin,
      this.isMobile,
      this.rng
    );

    let globalIndex = 0;
    this.groups = [];

    soundGroups.forEach((groupOnsets, groupIndex) => {
      this.rng = seedrandom(`rhythm-game-seed-group-${groupIndex}`);

      const groupPositions = generatePositions(
        groupOnsets,
        margin,
        globalPositionManager,
        this.isMobile,
        this.rng
      );
      const groupCurrentColor = groupColor(groupIndex);

      const groupPoints = groupOnsets.map((onset, localIndex) => {
        const position = groupPositions[localIndex];
        const isStream = onset.noteStyle === "stream";

        return {
          id: `point-${globalIndex++}`,
          time: onset.time * 1000 - AUDIO_SYNC_OFFSET_MS,
          x: position.x,
          y: position.y,
          isActive: false,
          wasClicked: false,
          number: localIndex + 1,
          groupNumber: groupIndex + 1,
          groupId: `group-${groupIndex}`,
          type: "circle" as const,
          noteType: onset.type,
          noteStyle: onset.noteStyle || "single",
          requiredHits: isStream ? onset.subOnsets?.length : undefined,
          hits: isStream ? 0 : undefined,
          color: groupCurrentColor,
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

  update(currentTime: number) {
    if (this.isPaused) return;

    const nextInSequence = this.getNextInSequence();
    this.points.forEach((point) => {
      const timeDiff = point.time - currentTime;
      // A bolha é considerada 'clicável' se está na janela de tempo e ainda não foi clicada.
      const isPotentiallyActive =
        timeDiff <= this.APPEAR_WINDOW && timeDiff >= -this.OK_WINDOW;
      point.isClickable = isPotentiallyActive && !point.wasClicked;
      point.isNextInSequence = point === nextInSequence && point.isClickable;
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
        this.hitStats.miss++;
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

    // Filtra apenas por pontos que são logicamente clicáveis (na janela de tempo)
    const clickablePoints = this.points.filter((p) => p.isClickable);

    let closestPoint: ClickablePoint | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const point of clickablePoints) {
      const distance = Math.sqrt(
        (normX - point.x) ** 2 + (normY - point.y) ** 2
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPoint = point;
      }
    }

    // O raio de clique também precisa ser normalizado
    const baseRadius =
      (this.isMobile ? 45 : 50) / Math.min(canvasWidth, canvasHeight);
    const hitRadius = baseRadius * 2.0;

    if (!closestPoint || closestDistance > hitRadius) {
      this.combo = 0;
      this.totalAttempts++;
      this.hitStats.miss++;
      this.updateScore();
      return {
        accuracy: "miss",
        points: 0,
        combo: false,
        noteType: "miss",
        position: { x, y },
      };
    }

    // Stream note logic
    if (closestPoint.noteStyle === "stream") {
      closestPoint.hits = (closestPoint.hits ?? 0) + 1;

      // TODO: Add scoring for each hit on the stream

      if (closestPoint.hits >= (closestPoint.requiredHits ?? 0)) {
        closestPoint.wasClicked = true;
        closestPoint.isClickable = false;
      }

      // For now, let's just return a basic successful hit
      return {
        accuracy: "perfect",
        points: 100, // Placeholder
        combo: true,
        noteType: "stream_hit",
        position: {
          x: closestPoint.x * canvasWidth,
          y: closestPoint.y * canvasHeight,
        },
      };
    }

    const timeDiff = closestPoint.time - currentTime;
    const nextInSequence = this.getNextInSequence();
    const isOutOfSequence = closestPoint !== nextInSequence;

    if (isOutOfSequence) {
      this.hitStats.early++;
    }

    closestPoint.wasClicked = true;
    closestPoint.clickTime = currentTime;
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

    const typeMultiplier: Record<"bass" | "mid" | "treble" | "full", number> = {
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

    if (accuracy !== "early") {
      this.hitStats[accuracy]++;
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
    const missFadeDuration = 1000; // Duração do fade de erro no canvas

    return this.points.filter((point) => {
      const timeDiff = point.time - currentTime;
      // A janela de tempo negativa inclui a janela de acerto e a animação de fade-out da falha.
      return (
        timeDiff <= this.APPEAR_WINDOW &&
        timeDiff >= -(this.OK_WINDOW + missFadeDuration)
      );
    });
  }

  getNextPoint(): ClickablePoint | null {
    return this.points.find((point) => !point.wasClicked) || null;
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
    this.hitStats = {
      perfect: 0,
      good: 0,
      ok: 0,
      early: 0,
      miss: 0,
    };

    this.points.forEach((point) => {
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

  getHitStats() {
    return this.hitStats;
  }
}
