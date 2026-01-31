export function generatePatternPositions(
  pattern: string,
  centerX: number,
  centerY: number,
  radius: number,
  totalNotes: number,
  rng: () => number,
  minDist: number = 0.08
): { x: number; y: number }[] {
  const positions: { x: number; y: number }[] = [];

  let baseRadius = Math.min(radius * 1.0, 0.22);
  if (totalNotes > 4) baseRadius = Math.min(radius * 1.2, 0.25);

  switch (pattern) {
    case 'circle':
      for (let i = 0; i < totalNotes; i++) {
        const angle = (i / totalNotes) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'line':
      const spacing = 0.35;
      const angle = rng() * Math.PI * 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const totalLength = (totalNotes - 1) * spacing;
      const halfLength = totalLength / 2;
      const startX = centerX - dx * halfLength;
      const startY = centerY - dy * halfLength;

      for (let i = 0; i < totalNotes; i++) {
        const x = startX + i * spacing * dx;
        const y = startY + i * spacing * dy;
        positions.push({
          x: Math.max(0.1, Math.min(0.9, x)),
          y: Math.max(0.1, Math.min(0.9, y)),
        });
      }
      fixOverlaps(positions, minDist);
      break;

    case 'triangle':
      const triRadius = baseRadius;
      positions.push(
        { x: centerX, y: centerY - triRadius },
        { x: centerX - triRadius * 0.866, y: centerY + triRadius * 0.5 },
        { x: centerX + triRadius * 0.866, y: centerY + triRadius * 0.5 }
      );
      break;

    case 'square':
      const sqSize = baseRadius * 0.85;
      const isDiamond = rng() > 0.5;
      if (isDiamond) {
        positions.push(
          { x: centerX, y: centerY - sqSize },
          { x: centerX + sqSize, y: centerY },
          { x: centerX, y: centerY + sqSize },
          { x: centerX - sqSize, y: centerY }
        );
      } else {
        positions.push(
          { x: centerX + sqSize, y: centerY - sqSize },
          { x: centerX + sqSize, y: centerY + sqSize },
          { x: centerX - sqSize, y: centerY + sqSize },
          { x: centerX - sqSize, y: centerY - sqSize }
        );
      }
      break;

    case 'pentagon':
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'hexagon':
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'heptagon':
      for (let i = 0; i < 7; i++) {
        const angle = (i / 7) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'octagon':
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
        positions.push({
          x: centerX + Math.cos(angle) * baseRadius,
          y: centerY + Math.sin(angle) * baseRadius,
        });
      }
      break;

    case 'double-circle':
      const innerRadius = baseRadius * 0.6;
      const outerRadius = baseRadius;
      const innerCount = Math.floor(totalNotes * 0.4);
      const outerCount = totalNotes - innerCount;

      for (let i = 0; i < innerCount; i++) {
        const angle = (i / innerCount) * Math.PI * 2;
        positions.push({
          x: centerX + Math.cos(angle) * innerRadius,
          y: centerY + Math.sin(angle) * innerRadius,
        });
      }

      for (let i = 0; i < outerCount; i++) {
        const angle = (i / outerCount) * Math.PI * 2;
        positions.push({
          x: centerX + Math.cos(angle) * outerRadius,
          y: centerY + Math.sin(angle) * outerRadius,
        });
      }
      break;

    default:
      positions.push({ x: centerX, y: centerY });
  }

  return positions.map(pos => {
    const x = isFinite(pos.x) ? pos.x : 0.5;
    const y = isFinite(pos.y) ? pos.y : 0.5;

    return {
      x: Math.max(0.08, Math.min(0.92, x)),
      y: Math.max(0.08, Math.min(0.92, y)),
    };
  });
}

function fixOverlaps(
  positions: { x: number; y: number }[],
  minDist: number = 0.08
): void {
  const minDistance = minDist * 3.75; // Scale to match previous 0.3 default when minDist=0.08

  for (let i = 0; i < positions.length; i++) {
    if (!isFinite(positions[i].x) || !isFinite(positions[i].y)) {
      positions[i].x = 0.5;
      positions[i].y = 0.5;
      continue;
    }

    for (let j = i + 1; j < positions.length; j++) {
      if (!isFinite(positions[j].x) || !isFinite(positions[j].y)) {
        positions[j].x = 0.5;
        positions[j].y = 0.5;
        continue;
      }

      const dx = positions[i].x - positions[j].x;
      const dy = positions[i].y - positions[j].y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < minDistance && distance > 0) {
        const pushDistance = (minDistance - distance) / 2;
        const pushX = (dx / distance) * pushDistance;
        const pushY = (dy / distance) * pushDistance;

        positions[i].x += pushX;
        positions[i].y += pushY;
        positions[j].x -= pushX;
        positions[j].y -= pushY;

        positions[i].x = Math.max(0.05, Math.min(0.95, positions[i].x));
        positions[i].y = Math.max(0.05, Math.min(0.95, positions[i].y));
        positions[j].x = Math.max(0.05, Math.min(0.95, positions[j].x));
        positions[j].y = Math.max(0.05, Math.min(0.95, positions[j].y));
      }
    }
  }
}
