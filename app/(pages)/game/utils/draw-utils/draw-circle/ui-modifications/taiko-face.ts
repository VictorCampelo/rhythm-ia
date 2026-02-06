import * as Constants from '../constants';
import { DrawState } from '../types';
import { UIModification } from './types';

/**
 * Implementation of the "Taiko" animated face modification.
 * Features static white lines during approach and reactive "Wa" expression on hit.
 */
export const taikoFaceModification: UIModification = {
  id: 'taiko-face',

  appliesTo(state: DrawState): boolean {
    return state.shapeType === 'gem';
  },

  draw(ctx: CanvasRenderingContext2D, state: DrawState): void {
    const { x, y, hitRadius, opacity, wasClicked, hitAnimationProgress } =
      state;

    const eyeOffset = hitRadius * 0.35;
    const eyeWidth = hitRadius * 0.18;

    // Animate eye height only when clicked, otherwise static
    const eyeHeight = wasClicked
      ? Math.max(0.1, hitRadius * 0.22 * (1 + hitAnimationProgress * 0.5))
      : hitRadius * 0.22;

    const mouthY = y + hitRadius * 0.25;
    const mouthWidth = hitRadius * 0.4;
    const mouthHeight = hitRadius * 0.15;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = '#FFFFFF'; // White lines/features

    // Draw Eyes (Ovals)
    // Left Eye
    ctx.beginPath();
    ctx.ellipse(
      x - eyeOffset,
      y - hitRadius * 0.1,
      Math.max(0.1, eyeWidth),
      Math.max(0.1, eyeHeight),
      0,
      0,
      Constants.PI2
    );
    ctx.fill();

    // Right Eye
    ctx.beginPath();
    ctx.ellipse(
      x + eyeOffset,
      y - hitRadius * 0.1,
      Math.max(0.1, eyeWidth),
      Math.max(0.1, eyeHeight),
      0,
      0,
      Constants.PI2
    );
    ctx.fill();

    // Draw Mouth (Animated based on click)
    ctx.beginPath();
    ctx.lineWidth = hitRadius * 0.1;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#FFFFFF'; // White lines

    if (wasClicked) {
      // "Wa" expression - small circle or open mouth only on click
      const waRadius = Math.max(
        0.1,
        mouthHeight * (1 + hitAnimationProgress * 0.8)
      );
      ctx.arc(x, mouthY + mouthHeight * 0.5, waRadius, 0, Constants.PI2);
      ctx.stroke();
    } else {
      // Classic smile
      ctx.moveTo(x - mouthWidth * 0.5, mouthY);
      ctx.quadraticCurveTo(
        x,
        mouthY + mouthHeight * 2,
        x + mouthWidth * 0.5,
        mouthY
      );
      ctx.stroke();
    }

    ctx.restore();
  },
};
