import { DrawState } from '../types';

/**
 * Interface for adding or substituting UI elements on top of the base note drawing.
 */
export interface UIModification {
  /** Unique identifier for the modification */
  id: string;

  /**
   * Main drawing function for the modification.
   * Called after base primitives (body, border) are drawn.
   */
  draw(ctx: CanvasRenderingContext2D, state: DrawState): void;

  /**
   * Determines if this modification should be applied to the current note.
   */
  appliesTo(state: DrawState): boolean;
}
