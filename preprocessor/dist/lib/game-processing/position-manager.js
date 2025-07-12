"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalPositionManager = void 0;
/**
 * Enhanced Global Position Manager for rhythm game notes.
 * Creates smooth, playable patterns with better flow and reduced erratic movement.
 * Uses improved flow-based positioning with better spacing and continuity.
 * Distances are now calculated based on normalized music time and beat differences.
 */
class GlobalPositionManager {
    constructor(margin, isMobile, rng, settings) {
        this.margin = margin;
        this.isMobile = isMobile;
        this.rng = rng;
        this.positions = [];
        this.TIME_WINDOW = 3500;
        this.DEFAULT_POSITION = { x: 0.5, y: 0.5 };
        this.DISTANCE_DECAY = 1.5;
        this.MAX_POSITIONS_CACHE = 60;
        this.MARGIN_MULTIPLIER = 1.0;
        this.DEFAULT_MAX_TRIES = 100;
        this.MARGIN_DOUBLE = 2;
        this.TIME_DISTANCE_RATIO = 0.0002;
        this.MIN_DISTANCE_MULTIPLIER = 2;
        this.BASE_MIN_DISTANCE = 0.08;
        this.TIME_NORMALIZATION_FACTOR = 1000;
        this.BEAT_DISTANCE_WEIGHT = 0.6;
        this.TIME_DISTANCE_WEIGHT = 0.4;
        this.lastGroupTime = 0;
        this.anchorCooldown = 0;
        this.lastGroupShape = null;
        this.currentFlow = { x: 0, y: 0 };
        this.flowChangeRate = 0.12;
        this.flowMomentum = 0.95;
        this.spiralAngle = 0;
        this.spiralRadius = 0.22;
        this.spiralSpeed = 0.6;
        this.currentPattern = 'flow';
        this.patternTimer = 0;
        this.patternDuration = 10000;
        this.transitionProgress = 0;
        this.lastPatternPosition = { x: 0.5, y: 0.5 };
        this.totalMusicTime = 0;
        this.musicStartTime = 0;
        this.beatInterval = 500;
        this.t = 0;
        this.MIN_SPACING = settings.minSpacing;
        this.GROUP_SPACING = settings.groupSpacing;
        this.flowStrength = settings.flowStrength;
        this.flowDamping = settings.flowDamping;
        this.anchorPoint = { ...this.DEFAULT_POSITION };
        this.lastPosition = { ...this.DEFAULT_POSITION };
        this.spiralCenter = { x: 0.5, y: 0.5 };
        // Ajustar constantes baseado na dificuldade
        const difficultyMultiplier = settings.minSpacing / 0.1; // 0.1 é o valor base (medium)
        this.x_freq = 0.5 + this.rng() * 2;
        this.y_freq = 0.5 + this.rng() * 2;
        this.x_phase = this.rng() * Math.PI * 2;
        this.y_phase = this.rng() * Math.PI * 2;
        this.x_amp = (0.3 + this.rng() * 0.15) * difficultyMultiplier;
        this.y_amp = (0.3 + this.rng() * 0.15) * difficultyMultiplier;
        this.t_step = (0.1 + this.rng() * 0.2) * difficultyMultiplier;
        const angle = this.rng() * Math.PI * 2;
        this.currentFlow.x = Math.cos(angle) * this.flowStrength;
        this.currentFlow.y = Math.sin(angle) * this.flowStrength;
    }
    setMusicDuration(duration) {
        this.totalMusicTime = duration;
    }
    setMusicStartTime(startTime) {
        this.musicStartTime = startTime;
    }
    setBeatInterval(interval) {
        this.beatInterval = interval;
    }
    normalizeTime(time) {
        if (this.totalMusicTime <= 0)
            return 0;
        return (time - this.musicStartTime) / this.totalMusicTime;
    }
    calculateTimeBasedDistance(time1, time2) {
        const normalizedTime1 = this.normalizeTime(time1);
        const normalizedTime2 = this.normalizeTime(time2);
        const timeDiff = Math.abs(normalizedTime1 - normalizedTime2);
        // Melhorar cálculo de distância baseado em beats
        const beatDiff = Math.abs(time1 - time2) / this.beatInterval;
        const totalBeats = this.totalMusicTime > 0 ? this.totalMusicTime / this.beatInterval : 100;
        const normalizedBeatDiff = beatDiff / totalBeats;
        // Combinar distâncias com pesos adaptativos
        const timeWeight = 0.7; // Maior peso para tempo normalizado
        const beatWeight = 0.3;
        const combinedDistance = (timeDiff * timeWeight + normalizedBeatDiff * beatWeight);
        // Aplicar escala adaptativa baseada na duração da música
        const adaptiveScale = this.totalMusicTime > 0
            ? Math.min(1.5, Math.max(0.3, this.totalMusicTime / 240000)) // 4 minutos como referência
            : 1.0;
        const scaledDistance = Math.max(combinedDistance, this.MIN_DISTANCE_MULTIPLIER * 0.1) * adaptiveScale;
        return scaledDistance * this.TIME_DISTANCE_RATIO * 100; // Multiplicar por 100 para manter escala adequada
    }
    calculateNormalizedMinDistance(time1, time2) {
        const timeDiffMs = Math.abs(time1 - time2);
        // Normalizar pela duração total da música (0-100%)
        const musicProgressDiff = this.totalMusicTime > 0
            ? timeDiffMs / this.totalMusicTime
            : timeDiffMs / this.TIME_NORMALIZATION_FACTOR;
        // Calcular diferença em beats normalizados
        const beatDiff = timeDiffMs / this.beatInterval;
        const totalBeats = this.totalMusicTime / this.beatInterval;
        const normalizedBeatDiff = totalBeats > 0 ? beatDiff / totalBeats : beatDiff / 100;
        // Componente baseado no progresso da música (0-100%)
        const progressComponent = musicProgressDiff * this.TIME_DISTANCE_WEIGHT;
        const beatComponent = Math.min(normalizedBeatDiff, 0.2) * this.BEAT_DISTANCE_WEIGHT;
        // Fator combinado proporcional ao tempo total
        const combinedFactor = progressComponent + beatComponent;
        // Escala de distância adaptativa baseada na duração da música
        const adaptiveScale = this.totalMusicTime > 0
            ? Math.min(2.0, Math.max(0.5, this.totalMusicTime / 180000)) // 3 minutos como referência
            : 1.0;
        const scaledDistance = this.BASE_MIN_DISTANCE * adaptiveScale * (1 + combinedFactor * 2);
        return Math.max(scaledDistance, this.MIN_SPACING);
    }
    register(x, y, time) {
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
    setLastGroupShape(shape) {
        this.lastGroupShape = shape;
    }
    getLastGroupShape() {
        return this.lastGroupShape;
    }
    valid(x, y, time, minDist) {
        if (!this.isWithinBounds(x, y))
            return false;
        return !this.hasCollision(x, y, time, minDist);
    }
    isWithinBounds(x, y) {
        const safeMargin = this.margin * this.MARGIN_MULTIPLIER;
        return (x >= safeMargin &&
            x <= 1 - safeMargin &&
            y >= safeMargin &&
            y <= 1 - safeMargin);
    }
    hasCollision(x, y, time, minDist) {
        const isNewGroup = Math.abs(time - this.lastGroupTime) > this.TIME_WINDOW;
        if (isNewGroup) {
            this.lastGroupTime = time;
        }
        return this.positions.some((p) => {
            const timeDiff = Math.abs(time - p.time);
            if (timeDiff >= this.TIME_WINDOW)
                return false;
            const distance = Math.hypot(x - p.x, y - p.y);
            const normalizedMinDistance = this.calculateNormalizedMinDistance(time, p.time);
            const timeRatio = 1 - timeDiff / this.TIME_WINDOW;
            const requiredDistance = isNewGroup
                ? this.GROUP_SPACING
                : Math.max(normalizedMinDistance * Math.pow(timeRatio, this.DISTANCE_DECAY), this.MIN_SPACING);
            return distance < requiredDistance;
        });
    }
    updateFlow(time) {
        this.patternTimer += 16;
        if (this.patternTimer > this.patternDuration) {
            this.patternTimer = 0;
            this.transitionProgress = 0;
            const patterns = ['flow', 'spiral', 'wave', 'orbit'];
            const oldPattern = this.currentPattern;
            this.currentPattern = patterns[Math.floor(this.rng() * patterns.length)];
            if (this.currentPattern !== oldPattern) {
                this.lastPatternPosition = { ...this.lastPosition };
            }
            if (this.currentPattern === 'spiral' || this.currentPattern === 'orbit') {
                this.spiralCenter.x = 0.35 + this.rng() * 0.3;
                this.spiralCenter.y = 0.35 + this.rng() * 0.3;
                this.spiralAngle = this.rng() * Math.PI * 2;
            }
        }
        this.transitionProgress = Math.min(1, this.transitionProgress + 0.02);
        switch (this.currentPattern) {
            case 'flow':
                if (this.rng() < this.flowChangeRate) {
                    const angleChange = (this.rng() - 0.5) * 0.3;
                    const currentAngle = Math.atan2(this.currentFlow.y, this.currentFlow.x);
                    const newAngle = currentAngle + angleChange;
                    const newFlowX = Math.cos(newAngle) * this.flowStrength;
                    const newFlowY = Math.sin(newAngle) * this.flowStrength;
                    this.currentFlow.x = this.currentFlow.x * this.flowMomentum + newFlowX * (1 - this.flowMomentum);
                    this.currentFlow.y = this.currentFlow.y * this.flowMomentum + newFlowY * (1 - this.flowMomentum);
                }
                break;
            case 'spiral':
                this.spiralAngle += this.spiralSpeed * 0.08;
                this.spiralRadius = 0.18 + Math.sin(time * 0.0008) * 0.08;
                break;
            case 'wave':
                const waveAngle = time * 0.0015;
                const waveFlowX = Math.sin(waveAngle) * this.flowStrength;
                const waveFlowY = Math.cos(waveAngle * 0.8) * this.flowStrength * 0.7;
                this.currentFlow.x = this.currentFlow.x * 0.7 + waveFlowX * 0.3;
                this.currentFlow.y = this.currentFlow.y * 0.7 + waveFlowY * 0.3;
                break;
            case 'orbit':
                this.spiralAngle += this.spiralSpeed * 0.06;
                this.spiralRadius = 0.16 + Math.sin(time * 0.001) * 0.06;
                break;
        }
        this.currentFlow.x *= this.flowDamping;
        this.currentFlow.y *= this.flowDamping;
    }
    generatePatternPosition(time) {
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
                const flowPos = {
                    x: basePos.x + this.currentFlow.x,
                    y: basePos.y + this.currentFlow.y
                };
                const randomOffset = 0.04;
                const finalPos = {
                    x: flowPos.x + (this.rng() - 0.5) * randomOffset,
                    y: flowPos.y + (this.rng() - 0.5) * randomOffset
                };
                return finalPos;
        }
    }
    blendPositions(pos1, pos2, blend) {
        const t = this.smoothStep(blend);
        return {
            x: pos1.x * (1 - t) + pos2.x * t,
            y: pos1.y * (1 - t) + pos2.y * t
        };
    }
    smoothStep(t) {
        return t * t * (3 - 2 * t);
    }
    find(time, minDist, maxTries = this.DEFAULT_MAX_TRIES) {
        this.t += this.t_step;
        for (let i = 0; i < maxTries; i++) {
            const x = 0.5 + this.x_amp * Math.sin(this.x_freq * this.t + this.x_phase);
            const y = 0.5 + this.y_amp * Math.sin(this.y_freq * this.t + this.y_phase);
            const pos = { x, y };
            if (this.valid(pos.x, pos.y, time, minDist)) {
                return pos;
            }
            this.t += 0.05;
        }
        return this.DEFAULT_POSITION;
    }
    calculateMinSpacing(x, y, time) {
        if (this.positions.length === 0)
            return Infinity;
        return Math.min(...this.positions.map((p) => {
            const timeDiff = Math.abs(time - p.time);
            if (timeDiff >= this.TIME_WINDOW)
                return Infinity;
            return Math.hypot(x - p.x, y - p.y);
        }));
    }
}
exports.GlobalPositionManager = GlobalPositionManager;
