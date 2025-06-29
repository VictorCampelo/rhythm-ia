import seedrandom from "seedrandom"

export interface OnsetData {
  time: number;
  frequency: {
    bass: number;
    mid: number;
    treble: number;
    energy: number;
  };
  strength: number;
  type: "bass" | "mid" | "treble" | "full";
  patternId?: string;
}

class GlobalPositionManager {
  private occupiedPositions: Array<{ x: number; y: number; time: number }> = []
  private canvasWidth: number = 1.0
  private canvasHeight: number = 1.0
  private margin: number
  private isMobile: boolean
  private rng: () => number

  constructor(
    margin: number,
    isMobile: boolean = false,
    rng: () => number
  ) {
    this.margin = margin
    this.isMobile = isMobile
    this.rng = rng
  }

  registerPosition(x: number, y: number, time: number) {
    this.occupiedPositions.push({ x, y, time })
  }

  isPositionValid(x: number, y: number, time: number, minDistance: number): boolean {
    const timeWindow = 4000 // Aumenta para 4s a janela de verificação

    if (x < this.margin || x > 1.0 - this.margin || y < this.margin || y > 1.0 - this.margin) {
      return false
    }

    for (const pos of this.occupiedPositions) {
      const timeDiff = Math.abs(time - pos.time)
      if (timeDiff < timeWindow) {
        const dist = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2)
        // A distância requerida agora diminui linearmente com o tempo
        const requiredDistance = minDistance * (1 - timeDiff / timeWindow)
        if (dist < requiredDistance) {
          return false
        }
      }
    }
    return true
  }

  findValidPosition(
    time: number,
    minDistance: number,
    maxAttempts: number = 200,
    xRange?: { min: number; max: number }
  ): { x: number; y: number } {
    const usableWidth = xRange ? xRange.max - xRange.min : 1.0 - 2 * this.margin
    const usableHeight = 1.0 - 2 * this.margin
    let bestPos = { x: 0.5, y: 0.5 } // Fallback position

    for (let i = 0; i < maxAttempts; i++) {
      const x = xRange ? xRange.min + Math.random() * usableWidth : this.margin + Math.random() * usableWidth
      const y = this.margin + Math.random() * usableHeight
      if (this.isPositionValid(x, y, time, minDistance)) {
        return { x, y }
      }
    }
    // Se falhar, retorna o centro (é melhor sobrepor do que quebrar)
    return bestPos
  }
}

export interface ClickablePoint {
  id: string
  time: number
  x: number
  y: number
  isActive: boolean
  wasClicked: boolean
  number: number
  groupNumber: number
  groupId: string
  type: "circle"
  noteType: "bass" | "mid" | "treble" | "full"
  color: string
  intensity: number
  spawnTime: number
  isGroupComplete: boolean
  clickTime?: number
  isClickable: boolean
  isNextInSequence: boolean
}

export interface ClickResult {
  accuracy: "perfect" | "good" | "ok" | "early" | "miss"
  points: number
  combo: boolean
  noteType: string
  position: { x: number; y: number }
  isGroupComplete?: boolean
  wasOutOfSequence?: boolean
  skippedNotes?: number
}

export class GameState {
  private points: ClickablePoint[] = []
  private groups: ClickablePoint[][] = []
  private currentGroupIndex = 0
  private score = 0
  private combo = 0
  private totalHits = 0
  private totalAttempts = 0
  private isPaused = false
  private hitStats = {
    perfect: 0,
    good: 0,
    ok: 0,
    early: 0,
    miss: 0,
  }
  private rng: () => number
  private isMobile: boolean
  private musicIntensity: number = 0.5
  private lastGroupTime: number = 0
  public readonly PERFECT_WINDOW: number
  public readonly GOOD_WINDOW: number
  public readonly OK_WINDOW: number
  public readonly APPEAR_WINDOW: number
  private patternLayouts: Map<string, { x: number; y: number }[]> = new Map()

  public onScoreUpdate?: (score: number, combo: number, accuracy: number) => void

  constructor(data: OnsetData[] | ClickablePoint[], isMobile = false) {
    this.rng = seedrandom("rhythm-game-seed")
    this.isMobile = isMobile

    // Janelas de tempo mais generosas para mobile
    if (isMobile) {
      this.PERFECT_WINDOW = 80 // ±80ms
      this.GOOD_WINDOW = 180 // ±180ms
      this.OK_WINDOW = 360 // ±360ms
      this.APPEAR_WINDOW = 1400 // ms de tempo de aparição
    } else {
      this.PERFECT_WINDOW = 50 // ±50ms
      this.GOOD_WINDOW = 120 // ±120ms
      this.OK_WINDOW = 350 // ±350ms
      this.APPEAR_WINDOW = 1800 // ms de tempo de aparição
    }

    // Type guard to check if data is pre-processed points or raw onsets
    if (data.length > 0 && "noteType" in data[0]) {
      this.points = data as ClickablePoint[]
      // Re-create groups from points if necessary (simple grouping by groupId)
      const groupsMap = new Map<string, ClickablePoint[]>()
      this.points.forEach(p => {
        if (!groupsMap.has(p.groupId)) {
          groupsMap.set(p.groupId, [])
        }
        groupsMap.get(p.groupId)?.push(p)
      })
      this.groups = Array.from(groupsMap.values())
    } else {
      this.generatePoints(data as OnsetData[])
    }
  }

  public getPoints(): ClickablePoint[] {
    return this.points
  }

  private generatePoints(onsetData: OnsetData[]) {
    this.patternLayouts.clear()
    this.rng = seedrandom("rhythm-game-position-seed")

    const margin = this.isMobile ? 0.12 : 0.1

    const soundGroups = this.createSoundGroups(onsetData)
    const globalPositionManager = new GlobalPositionManager(
      margin,
      this.isMobile,
      this.rng
    )

    let globalIndex = 0
    this.groups = []

    soundGroups.forEach((groupOnsets, groupIndex) => {
      this.rng = seedrandom(`rhythm-game-seed-group-${groupIndex}`)

      const avgIntensity = groupOnsets.reduce((sum, onset) => sum + onset.strength, 0) / groupOnsets.length
      const avgEnergy = groupOnsets.reduce((sum, onset) => sum + onset.frequency.energy, 0) / groupOnsets.length

      const intensityFactor = Math.min(1, avgIntensity * 2)
      const energyFactor = Math.min(1, avgEnergy * 3)

      const groupPatternId = groupOnsets.find((o) => o.patternId)?.patternId

      const groupPositions = this.generateMusicResponsivePositions(
        groupOnsets,
        margin,
        globalPositionManager
      )

      const groupColor = this.getUniqueGroupColor(groupIndex)

      const groupPoints = groupOnsets.map((onset, localIndex) => {
        const position = groupPositions[localIndex]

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
        }
      })

      groupPoints.sort((a, b) => a.time - b.time)
      this.groups.push(groupPoints)
      this.points.push(...groupPoints)
    })

    this.points.sort((a, b) => a.time - b.time)
  }

  private createSoundGroups(onsets: OnsetData[]): OnsetData[][] {
    const groups: OnsetData[][] = []
    if (!onsets.length) {
      return groups
    }

    const minGroupSize = 3
    const maxGroupSize = this.isMobile ? 5 : 6

    let currentGroup: OnsetData[] = []
    let lastOnset: OnsetData | null = null

    for (const onset of onsets) {
      if (currentGroup.length === 0) {
        currentGroup.push(onset)
        lastOnset = onset
        continue
      }

      const timeDiff = (onset.time - lastOnset!.time) * 1000
      const groupAvgStrength =
        currentGroup.reduce((sum, o) => sum + o.strength, 0) /
        currentGroup.length
      const strengthRatio = onset.strength / groupAvgStrength

      let shouldBreak = false

      if (currentGroup.length >= maxGroupSize) {
        shouldBreak = true
      } else if (timeDiff > 1200) {
        shouldBreak = true
      } else if (timeDiff > 800 && currentGroup.length >= 4) {
        shouldBreak = true
      } else if (
        currentGroup.length >= minGroupSize &&
        onset.patternId &&
        lastOnset!.patternId &&
        onset.patternId !== lastOnset!.patternId
      ) {
        shouldBreak = true
      } else if (
        currentGroup.length >= minGroupSize &&
        (strengthRatio > 1.8 || strengthRatio < 0.5)
      ) {
        shouldBreak = true
      }

      if (shouldBreak) {
        if (currentGroup.length >= minGroupSize) {
          groups.push([...currentGroup])
        }
        currentGroup = [onset]
      } else {
        currentGroup.push(onset)
      }
      lastOnset = onset
    }

    if (currentGroup.length >= minGroupSize) {
      groups.push(currentGroup)
    } else if (groups.length > 0) {
      const lastGroup = groups[groups.length - 1]
      if (lastGroup.length + currentGroup.length <= maxGroupSize) {
        lastGroup.push(...currentGroup)
      }
    }

    return groups
  }

  private getAngleCosine(p1: {x:number, y:number}, p2: {x:number, y:number}, p3: {x:number, y:number}): number {
    // Calculates cosine of the angle at p2
    const v1 = { x: p1.x - p2.x, y: p1.y - p2.y };
    const v2 = { x: p3.x - p2.x, y: p3.y - p2.y };

    const dotProduct = v1.x * v2.x + v1.y * v2.y;
    const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
    const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);

    if (mag1 === 0 || mag2 === 0) {
      return 1; // Cosine of 0 degrees, angle is invalid
    }
    const cosAngle = dotProduct / (mag1 * mag2);
    // Clamp the value to avoid floating point inaccuracies leading to values outside [-1, 1]
    return Math.max(-1, Math.min(1, cosAngle));
}

private hasValidTriangleAngles(p1: {x:number, y:number}, p2: {x:number, y:number}, p3: {x:number, y:number}, minAngleDeg: number): boolean {
    const cosMinAngle = Math.cos(minAngleDeg * Math.PI / 180);

    // Check angle at p1, p2, and p3
    if (this.getAngleCosine(p2, p1, p3) > cosMinAngle) return false; // Angle at p1 is too small
    if (this.getAngleCosine(p1, p2, p3) > cosMinAngle) return false; // Angle at p2 is too small
    if (this.getAngleCosine(p1, p3, p2) > cosMinAngle) return false; // Angle at p3 is too small

    return true;
}

  private generateMusicResponsivePositions(
    groupOnsets: OnsetData[],
    margin: number,
    globalPositionManager: GlobalPositionManager
  ): { x: number; y: number }[] {
    const positions: { x: number; y: number }[] = []
    const groupSize = groupOnsets.length
    if (groupSize === 0) return []

    const minDistance = this.isMobile ? 0.25 : 0.2
    // Distância mínima entre pontos

    for (let i = 0; i < groupSize; i++) {
      const time = groupOnsets[i].time * 1000
      let candidatePosition: { x: number; y: number } | null = null
      let positionIsValid = false
      let attempts = 0
      const maxAttempts = 200

      while (!positionIsValid && attempts < maxAttempts) {
        attempts++

        if (i > 0) {
          // A partir da segunda bolha, tenta gerar perto da anterior
          const prevPos = positions[i - 1]
          const searchRadius = this.isMobile ? 0.45 : 0.4
          const angle = this.rng() * Math.PI * 2
          const radius = this.rng() * searchRadius

          const candidateX = prevPos.x + Math.cos(angle) * radius
          const candidateY = prevPos.y + Math.sin(angle) * radius

          candidatePosition = { x: candidateX, y: candidateY }

        } else {
          // Para a primeira bolha, usa a busca global
          candidatePosition = globalPositionManager.findValidPosition(time, minDistance)
        }

        // A verificação de ângulo só se aplica a partir do terceiro ponto
        if (i < 2) {
          positionIsValid = globalPositionManager.isPositionValid(candidatePosition.x, candidatePosition.y, time, minDistance)
        } else {
          positionIsValid = globalPositionManager.isPositionValid(candidatePosition.x, candidatePosition.y, time, minDistance) &&
                            this.hasValidTriangleAngles(positions[i - 2], positions[i - 1], candidatePosition, 20)
        }

        // Fallback: se a busca ponderada falhar muitas vezes, tenta a busca global
        if (attempts > maxAttempts / 2 && !positionIsValid) {
          candidatePosition = globalPositionManager.findValidPosition(time, minDistance)
          // Revalida a posição encontrada pelo método global
           if (i < 2) {
             positionIsValid = true // findValidPosition já valida
           } else {
             positionIsValid = this.hasValidTriangleAngles(positions[i - 2], positions[i - 1], candidatePosition, 20)
           }
        }
      }

      // Adiciona a posição encontrada (ou o fallback do findValidPosition)
      const finalPosition = candidatePosition || globalPositionManager.findValidPosition(time, minDistance)
      positions.push(finalPosition)
      globalPositionManager.registerPosition(finalPosition.x, finalPosition.y, time)
    }
    return positions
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
    ]

    return groupColors[groupIndex % groupColors.length]
  }

  update(currentTime: number) {
    if (this.isPaused) return

    const nextInSequence = this.getNextInSequence()
    this.points.forEach((point) => {
      const timeDiff = point.time - currentTime
      // A bolha é considerada 'clicável' se está na janela de tempo e ainda não foi clicada.
      const isPotentiallyActive = timeDiff <= this.APPEAR_WINDOW && timeDiff >= -this.OK_WINDOW
      point.isClickable = isPotentiallyActive && !point.wasClicked
      point.isNextInSequence = point === nextInSequence && point.isClickable
    })

    this.groups.forEach((group) => {
      const allClicked = group.every((point) => point.wasClicked)
      if (allClicked) {
        group.forEach((point) => {
          point.isGroupComplete = true
        })
      }
    })

    this.points.forEach((point) => {
      // Uma bolha é considerada 'perdida' se o tempo atual passou da janela 'OK'
      if (!point.wasClicked && currentTime > point.time + this.OK_WINDOW) {
        point.wasClicked = true // Marca como 'clicada' para acionar o estado de 'perdida'
        this.combo = 0
        this.totalAttempts++
        this.hitStats.miss++
        this.updateScore()
      }
    })
  }

  private getNextInSequence(): ClickablePoint | null {
    return this.points.find((point) => !point.wasClicked) || null
  }

  handleClick(
    x: number,
    y: number,
    currentTime: number,
    canvasWidth: number,
    canvasHeight: number
  ): ClickResult | null {
    if (this.isPaused) return null

    // Normaliza as coordenadas do clique para comparar com as posições normalizadas das bolhas
    const normX = x / canvasWidth
    const normY = y / canvasHeight

    // Filtra apenas por pontos que são logicamente clicáveis (na janela de tempo)
    const clickablePoints = this.points.filter((p) => p.isClickable)

    if (clickablePoints.length === 0) {
      this.combo = 0
      this.totalAttempts++
      this.hitStats.miss++
      this.updateScore()

      return {
        accuracy: "miss",
        points: 0,
        combo: false,
        noteType: "miss",
        position: { x, y }, // Retorna posição em pixels para o feedback visual
      }
    }

    let closestPoint: ClickablePoint | null = null
    let closestDistance = Number.POSITIVE_INFINITY

    for (const point of clickablePoints) {
      // Calcula a distância no espaço normalizado
      const distance = Math.sqrt(
        (normX - point.x) ** 2 + (normY - point.y) ** 2
      )
      if (distance < closestDistance) {
        closestDistance = distance
        closestPoint = point
      }
    }

    if (!closestPoint) return null

    // O raio de clique também precisa ser normalizado
    // Usa a menor dimensão do canvas para calcular um raio normalizado consistente
    const baseRadius =
      (this.isMobile ? 45 : 50) / Math.min(canvasWidth, canvasHeight)
    const hitRadius = baseRadius * 2.0 // Aumenta a área de clique

    const timeDiff = closestPoint.time - currentTime

    if (closestDistance > hitRadius) {
      this.combo = 0
      this.totalAttempts++
      this.hitStats.miss++
      this.updateScore()

      return {
        accuracy: "miss",
        points: 0,
        combo: false,
        noteType: "miss",
        position: { x, y },
      }
    }

    const nextInSequence = this.getNextInSequence()
    const isOutOfSequence = closestPoint !== nextInSequence

    if (isOutOfSequence) {
        this.hitStats.early++
    }

    closestPoint.wasClicked = true
    closestPoint.clickTime = currentTime
    closestPoint.isClickable = false

    const group = this.groups.find((g) =>
      g.some((p) => p.id === closestPoint.id)
    )
    const isGroupComplete = group ? group.every((p) => p.wasClicked) : false

    let accuracy: "perfect" | "good" | "ok" | "early" | "miss"
    let basePoints: number

    const absTimeDiff = Math.abs(timeDiff)

    if (absTimeDiff <= this.PERFECT_WINDOW) {
      accuracy = "perfect"
      basePoints = 1000
    } else if (absTimeDiff <= this.GOOD_WINDOW) {
      accuracy = "good"
      basePoints = 600
    } else if (absTimeDiff <= this.OK_WINDOW) {
      accuracy = "ok"
      basePoints = 300
    } else {
      accuracy = "early"
      basePoints = 150
    }

    if (isOutOfSequence) {
      basePoints = Math.floor(basePoints * 0.4)
      accuracy = "early"
      this.combo = Math.floor(this.combo * 0.7)
    }

    const typeMultiplier = {
      bass: 1.0,
      mid: 1.1,
      treble: 1.2,
      full: 1.3,
    }

    let finalPoints = Math.floor(
      basePoints * typeMultiplier[closestPoint.noteType]
    )

    if (
      accuracy === "perfect" ||
      accuracy === "good" ||
      accuracy === "ok" ||
      accuracy === "early"
    ) {
      if (!isOutOfSequence) {
        this.combo++
      }
      this.totalHits++

      const comboMultiplier = 1 + Math.floor(this.combo / 3) * 0.2
      finalPoints = Math.floor(finalPoints * comboMultiplier)

      if (isGroupComplete) {
        finalPoints = Math.floor(finalPoints * 1.5)
      }
    } else {
      this.combo = 0
    }

    if (accuracy !== 'early') {
      this.hitStats[accuracy]++
    }

    this.score += finalPoints
    this.totalAttempts++
    this.updateScore()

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
    }
  }

  private updateScore() {
    const accuracy =
      this.totalAttempts > 0
        ? (this.totalHits / this.totalAttempts) * 100
        : 100
    this.onScoreUpdate?.(this.score, this.combo, accuracy)
  }

  getActivePoints(currentTime: number): ClickablePoint[] {
    const missFadeDuration = 800 // Duração do fade de erro no canvas

    return this.points.filter(point => {
      const timeDiff = point.time - currentTime
      // A janela de tempo negativa inclui a janela de acerto e a animação de fade-out da falha.
      // O canvas se encarrega de como renderizar cada estado (aparecendo, clicado, perdido).
      return timeDiff <= this.APPEAR_WINDOW && timeDiff >= -(this.OK_WINDOW + missFadeDuration)
    })
  }

  getNextPoint(): ClickablePoint | null {
    return this.points.find(point => !point.wasClicked) || null
  }

  pause() {
    this.isPaused = true
  }

  resume() {
    this.isPaused = false
  }

  reset() {
    this.score = 0
    this.combo = 0
    this.totalHits = 0
    this.totalAttempts = 0
    this.isPaused = false
    this.currentGroupIndex = 0
    this.hitStats = {
      perfect: 0,
      good: 0,
      ok: 0,
      early: 0,
      miss: 0,
    }

    this.points.forEach((point) => {
      point.wasClicked = false
      point.isGroupComplete = false
      point.clickTime = undefined
      point.isClickable = false
      point.isNextInSequence = false
    })

    this.updateScore()
  }

  getScore() {
    return this.score
  }

  getCombo() {
    return this.combo
  }

  getAccuracy() {
    return this.totalAttempts > 0
      ? (this.totalHits / this.totalAttempts) * 100
      : 100
  }

  getHitStats() {
    return this.hitStats
  }
}
