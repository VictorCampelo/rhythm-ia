"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.improvePointPositions = improvePointPositions;
function improvePointPositions(groups, canvasWidth = 1, canvasHeight = 1, minDistance = 0.08) {
    const allPoints = [];
    groups.forEach((group, groupIndex) => {
        group.forEach((point, pointIndex) => {
            allPoints.push({ ...point, groupIndex, pointIndex });
        });
    });
    allPoints.sort((a, b) => a.time - b.time);
    const margin = 0.1;
    const usableWidth = canvasWidth - 2 * margin;
    const usableHeight = canvasHeight - 2 * margin;
    const occupiedPositions = [];
    for (const point of allPoints) {
        let newPosition = findBestPosition({ x: point.x, y: point.y }, occupiedPositions, minDistance, margin, usableWidth, usableHeight);
        point.x = newPosition.x;
        point.y = newPosition.y;
        occupiedPositions.push(newPosition);
    }
    const improvedGroups = groups.map(() => []);
    for (const point of allPoints) {
        const { groupIndex, pointIndex, ...cleanPoint } = point;
        improvedGroups[groupIndex][pointIndex] = cleanPoint;
    }
    return improvedGroups.filter(group => group.length > 0);
}
function findBestPosition(preferredPos, occupiedPositions, minDistance, margin, usableWidth, usableHeight) {
    if (isPositionValid(preferredPos, occupiedPositions, minDistance, margin, usableWidth, usableHeight)) {
        return preferredPos;
    }
    const searchRadius = minDistance;
    const maxSearchRadius = Math.min(usableWidth, usableHeight) * 0.3;
    const angleStep = Math.PI / 8; // 16 directions
    for (let radius = searchRadius; radius <= maxSearchRadius; radius += minDistance * 0.5) {
        for (let angle = 0; angle < Math.PI * 2; angle += angleStep) {
            const candidate = {
                x: preferredPos.x + Math.cos(angle) * radius,
                y: preferredPos.y + Math.sin(angle) * radius
            };
            if (isPositionValid(candidate, occupiedPositions, minDistance, margin, usableWidth, usableHeight)) {
                return candidate;
            }
        }
    }
    return findRandomValidPosition(occupiedPositions, minDistance, margin, usableWidth, usableHeight);
}
function isPositionValid(pos, occupiedPositions, minDistance, margin, usableWidth, usableHeight) {
    if (pos.x < margin || pos.x > margin + usableWidth ||
        pos.y < margin || pos.y > margin + usableHeight) {
        return false;
    }
    for (const occupied of occupiedPositions) {
        const distance = Math.sqrt((pos.x - occupied.x) ** 2 + (pos.y - occupied.y) ** 2);
        if (distance < minDistance) {
            return false;
        }
    }
    return true;
}
function findRandomValidPosition(occupiedPositions, minDistance, margin, usableWidth, usableHeight, maxAttempts = 100) {
    for (let i = 0; i < maxAttempts; i++) {
        const candidate = {
            x: margin + Math.random() * usableWidth,
            y: margin + Math.random() * usableHeight
        };
        if (isPositionValid(candidate, occupiedPositions, minDistance, margin, usableWidth, usableHeight)) {
            return candidate;
        }
    }
    return {
        x: margin + Math.random() * usableWidth,
        y: margin + Math.random() * usableHeight
    };
}
