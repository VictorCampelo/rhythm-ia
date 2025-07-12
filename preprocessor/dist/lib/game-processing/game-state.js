"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameState = exports.defaultSettings = void 0;
const seedrandom_1 = __importDefault(require("seedrandom"));
const colors_1 = require("./colors");
const position_manager_1 = require("./position-manager");
const create_groups_1 = require("./create-groups");
const positions_1 = require("./positions");
const AUDIO_SYNC_OFFSET_MS = 0;
exports.defaultSettings = {
    minGroupSize: 3,
    maxGroupSize: 8,
    maxTimeGapMs: 500,
    minSpacing: 0.1,
    groupSpacing: 0.35,
    minDist: 0.22,
    radius: 0.35,
    angleMinDegrees: 40,
    flowStrength: 0.25,
    flowDamping: 0.88,
    groupAngleCosineThreshold: -0.4,
};
const difficultyMultipliers = {
    easy: {
        minGroupSize: 0.8,
        maxGroupSize: 0.8,
        maxTimeGapMs: 1.3,
        minSpacing: 1.2,
        groupSpacing: 1.1,
        minDist: 1.1,
        angleMinDegrees: 1.3,
        flowStrength: 0.8,
    },
    medium: {},
    hard: {
        minGroupSize: 1.1,
        maxGroupSize: 1.3,
        maxTimeGapMs: 0.8,
        minSpacing: 0.9,
        groupSpacing: 0.9,
        minDist: 0.9,
        angleMinDegrees: 0.9,
        flowStrength: 1.2,
    },
};
// Multiplicadores para janelas de timing baseados na dificuldade
const timingMultipliers = {
    easy: { perfect: 1.3, good: 1.2, ok: 1.1, appear: 1.1 },
    medium: { perfect: 1.0, good: 1.0, ok: 1.0, appear: 1.0 },
    hard: { perfect: 0.8, good: 0.85, ok: 0.9, appear: 0.95 },
};
class GameState {
    constructor(data, isMobile = false, difficulty = "medium") {
        this.points = [];
        this.groups = [];
        this.currentGroupIndex = 0;
        this.score = 0;
        this.combo = 0;
        this.totalHits = 0;
        this.totalAttempts = 0;
        this.isPaused = false;
        this.hitStats = {
            perfect: 0,
            good: 0,
            ok: 0,
            early: 0,
            miss: 0,
        };
        this.musicIntensity = 0.5;
        this.lastGroupTime = 0;
        this.patternLayouts = new Map();
        this.rng = (0, seedrandom_1.default)("rhythm-game-seed");
        this.isMobile = isMobile;
        this.settings = this.getSettingsForDifficulty(difficulty);
        // Aplicar multiplicadores de timing baseado na dificuldade
        const timing = timingMultipliers[difficulty];
        if (isMobile) {
            this.PERFECT_WINDOW = Math.round(150 * timing.perfect);
            this.GOOD_WINDOW = Math.round(300 * timing.good);
            this.OK_WINDOW = Math.round(600 * timing.ok);
            this.APPEAR_WINDOW = Math.round(1200 * timing.appear);
        }
        else {
            this.PERFECT_WINDOW = Math.round(400 * timing.perfect);
            this.GOOD_WINDOW = Math.round(700 * timing.good);
            this.OK_WINDOW = Math.round(900 * timing.ok);
            this.APPEAR_WINDOW = Math.round(1200 * timing.appear);
        }
        if (data.length > 0 && "x" in data[0] && "y" in data[0]) {
            this.points = data;
            const groupsMap = new Map();
            for (const point of this.points) {
                if (!point.groupId)
                    continue;
                if (!groupsMap.has(point.groupId)) {
                    groupsMap.set(point.groupId, []);
                }
                groupsMap.get(point.groupId).push(point);
            }
            this.groups = Array.from(groupsMap.values()).map((group) => group.sort((a, b) => a.number - b.number));
            this.groups.sort((groupA, groupB) => {
                const timeA = groupA[0]?.time ?? Infinity;
                const timeB = groupB[0]?.time ?? Infinity;
                return timeA - timeB;
            });
            this.points.sort((a, b) => a.time - b.time);
        }
        else {
            this.generatePoints(data);
        }
    }
    getSettingsForDifficulty(difficulty) {
        const multipliers = difficultyMultipliers[difficulty] || {};
        const settings = { ...exports.defaultSettings };
        for (const key in multipliers) {
            if (key in settings) {
                const settingKey = key;
                const multiplier = multipliers[settingKey];
                settings[settingKey] = settings[settingKey] * multiplier;
            }
        }
        settings.minGroupSize = Math.round(settings.minGroupSize);
        settings.maxGroupSize = Math.round(settings.maxGroupSize);
        return settings;
    }
    generatePoints(onsetData) {
        this.patternLayouts.clear();
        this.rng = (0, seedrandom_1.default)("rhythm-game-position-seed");
        const margin = this.isMobile ? 0.12 : 0.1;
        const soundGroups = (0, create_groups_1.createGroups)(onsetData, this.isMobile, this.settings);
        const globalPositionManager = new position_manager_1.GlobalPositionManager(margin, this.isMobile, this.rng, this.settings);
        let globalIndex = 0;
        this.groups = [];
        soundGroups.forEach((groupOnsets, groupIndex) => {
            this.rng = (0, seedrandom_1.default)(`rhythm-game-seed-group-${groupIndex}`);
            const groupPositions = (0, positions_1.generatePositions)(groupOnsets, margin, globalPositionManager, this.isMobile, this.rng, this.settings);
            const groupCurrentColor = (0, colors_1.groupColor)(groupIndex);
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
                    type: "circle",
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
    update(currentTime) {
        if (this.isPaused)
            return;
        const nextInSequence = this.getNextInSequence();
        this.points.forEach((point) => {
            const timeDiff = point.time - currentTime;
            const isPotentiallyActive = timeDiff <= this.APPEAR_WINDOW && timeDiff >= -this.OK_WINDOW;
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
            if (!point.wasClicked && currentTime > point.time + this.OK_WINDOW) {
                point.wasClicked = true;
                this.combo = 0;
                this.totalAttempts++;
                this.hitStats.miss++;
                this.updateScore();
            }
        });
    }
    getNextInSequence() {
        return this.points.find((point) => !point.wasClicked) || null;
    }
    handleClick(x, y, currentTime, canvasWidth, canvasHeight) {
        if (this.isPaused)
            return null;
        const normX = x / canvasWidth;
        const normY = y / canvasHeight;
        const clickablePoints = this.points.filter((p) => p.isClickable);
        let closestPoint = null;
        let closestDistance = Number.POSITIVE_INFINITY;
        for (const point of clickablePoints) {
            const distance = Math.sqrt((normX - point.x) ** 2 + (normY - point.y) ** 2);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestPoint = point;
            }
        }
        const baseRadius = (this.isMobile ? 60 : 70) / Math.min(canvasWidth, canvasHeight);
        const hitRadius = baseRadius * 1.2;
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
        if (closestPoint.wasClicked) {
            return null;
        }
        if (closestPoint.noteStyle === "stream") {
            closestPoint.hits = (closestPoint.hits ?? 0) + 1;
            if (closestPoint.hits >= (closestPoint.requiredHits ?? 0)) {
                closestPoint.wasClicked = true;
                closestPoint.isClickable = false;
            }
            return {
                accuracy: "perfect",
                points: 100,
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
        const group = this.groups.find((g) => g.some((p) => p.id === closestPoint.id));
        const isGroupComplete = group ? group.every((p) => p.wasClicked) : false;
        let accuracy;
        let basePoints;
        const absTimeDiff = Math.abs(timeDiff);
        if (absTimeDiff <= this.PERFECT_WINDOW) {
            accuracy = "perfect";
            basePoints = 1000;
        }
        else if (absTimeDiff <= this.GOOD_WINDOW) {
            accuracy = "good";
            basePoints = 600;
        }
        else if (absTimeDiff <= this.OK_WINDOW) {
            accuracy = "ok";
            basePoints = 300;
        }
        else {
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
        let finalPoints = Math.floor(basePoints * typeMultiplier[closestPoint.noteType]);
        if (accuracy === "perfect" ||
            accuracy === "good" ||
            accuracy === "ok" ||
            accuracy === "early") {
            if (!isOutOfSequence) {
                this.combo++;
            }
            this.totalHits++;
            const comboMultiplier = 1 + Math.floor(this.combo / 3) * 0.2;
            finalPoints = Math.floor(finalPoints * comboMultiplier);
            if (isGroupComplete) {
                finalPoints = Math.floor(finalPoints * 1.5);
            }
        }
        else {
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
            position: {
                x: closestPoint.x * canvasWidth,
                y: closestPoint.y * canvasHeight,
            },
            isGroupComplete,
            wasOutOfSequence: isOutOfSequence,
            skippedNotes: 0,
        };
    }
    updateScore() {
        const accuracy = this.totalAttempts > 0
            ? (this.totalHits / this.totalAttempts) * 100
            : 100;
        this.onScoreUpdate?.(this.score, this.combo, accuracy);
    }
    getActivePoints(currentTime) {
        const missFadeDuration = 1000;
        return this.points.filter((point) => {
            const timeDiff = point.time - currentTime;
            return (timeDiff <= this.APPEAR_WINDOW &&
                timeDiff >= -(this.OK_WINDOW + missFadeDuration));
        });
    }
    getNextPoint() {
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
    getFinalStats() {
        return {
            score: this.getScore(),
            accuracy: this.getAccuracy(),
            maxCombo: this.getCombo(),
        };
    }
    getTotalNotes() {
        return this.points.length;
    }
    getPoints() {
        return this.points;
    }
    getGroups() {
        return this.groups;
    }
    getSettings() {
        return this.settings;
    }
    updatePointPosition(id, x, y) {
        const point = this.points.find((p) => p.id === id);
        if (point) {
            point.x = x;
            point.y = y;
        }
    }
}
exports.GameState = GameState;
