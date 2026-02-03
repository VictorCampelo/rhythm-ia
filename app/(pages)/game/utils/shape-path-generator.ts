import { ShapeType } from '@/lib/types/game-shape';

const PI2 = Math.PI * 2;

export function generateShapePath(
  shapeType: ShapeType,
  radius: number
): Path2D {
  const path = new Path2D();
  const x = 0;
  const y = 0;

  switch (shapeType) {
    case 'circle':
      path.arc(x, y, radius, 0, PI2);
      break;

    case 'diamond':
      path.moveTo(x, y - radius);
      path.lineTo(x + radius, y);
      path.lineTo(x, y + radius);
      path.lineTo(x - radius, y);
      path.closePath();
      break;

    case 'hexagon': {
      const angleStep = Math.PI / 3;
      path.moveTo(x + radius, y);
      for (let i = 1; i < 6; i++) {
        const angle = i * angleStep;
        const pointX = x + Math.cos(angle) * radius;
        const pointY = y + Math.sin(angle) * radius;
        path.lineTo(pointX, pointY);
      }
      path.closePath();
      break;
    }

    case 'heart': {
      // Scale up to fill the radius better and center vertically
      const scale = 1.4;
      const r = radius * scale;
      const verticalOffset = 0.27;
      const startOffset = 0.1;
      const topOffset = 0.5;
      const midOffset = 0.5;
      const bottomMidOffset = 0.75;
      const bottomOffset = 1.0;
      const sideMultiplier = 0.8;

      const yOffset = -r * verticalOffset;
      const startY = y + yOffset + r * startOffset;
      const topY = y + yOffset - r * topOffset;
      const midY = y + yOffset + r * midOffset;
      const bottomMidY = y + yOffset + r * bottomMidOffset;
      const bottomY = y + yOffset + r * bottomOffset;
      const sideX = r * sideMultiplier;

      path.moveTo(x, startY);
      path.bezierCurveTo(x, topY, x - sideX, topY, x - sideX, startY);
      path.bezierCurveTo(x - sideX, midY, x, bottomMidY, x, bottomY);
      path.bezierCurveTo(x, bottomMidY, x + sideX, midY, x + sideX, startY);
      path.bezierCurveTo(x + sideX, topY, x, topY, x, startY);
      path.closePath();
      break;
    }

    case 'star': {
      const SPIKES = 5;
      const OUTER_RADIUS = radius;
      const INNER_RADIUS = radius * 0.47;
      const ANGLE_STEP = Math.PI / SPIKES;
      const START_ANGLE = -Math.PI / 2;

      path.moveTo(x, y - OUTER_RADIUS);

      for (let i = 1; i <= SPIKES * 2; i++) {
        const isOuter = i % 2 === 0;
        const r = isOuter ? OUTER_RADIUS : INNER_RADIUS;
        const angle = i * ANGLE_STEP + START_ANGLE;

        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;

        path.lineTo(px, py);
      }

      path.closePath();
      break;
    }

    case 'gem': {
      const topWidth = radius * 0.6;
      const bottomWidth = radius * 0.3;
      const topHeight = radius * 0.4;
      const bottomHeight = radius * 0.6;

      path.moveTo(x, y - radius);
      path.lineTo(x + topWidth, y - topHeight);
      path.lineTo(x + bottomWidth, y + bottomHeight);
      path.lineTo(x, y + radius);
      path.lineTo(x - bottomWidth, y + bottomHeight);
      path.lineTo(x - topWidth, y - topHeight);
      path.closePath();
      break;
    }

    case 'note': {
      const stemHeight = radius * 1.2;
      const stemWidth = radius * 0.15;
      const headRadius = radius * 0.5;

      path.arc(x, y + radius * 0.3, headRadius, 0, PI2);
      path.rect(
        x + headRadius * 0.7,
        y + radius * 0.3 - stemHeight,
        stemWidth,
        stemHeight
      );
      break;
    }

    default:
      path.arc(x, y, radius, 0, PI2);
  }

  return path;
}
