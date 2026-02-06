import { ShapeType } from '../../../../../lib/types/game-shape';

/**
 * Encapsulates all calculated visual properties needed to render a single note.
 * Separating calculation from rendering allows for better testing and reuse.
 */
export interface DrawState {
  // Coordinates in CSS pixels (DPI-aware)
  x: number;
  y: number;

  // Visual transforms
  opacity: number;
  scale: number;
  approachScale: number;
  pulse: number;

  // Derived dimensions
  hitRadius: number;
  approachRadius: number;

  // Styles & States
  shapeType: ShapeType;
  adjustedColor: string;
  themeColor: string;
  belongsToNextGroup: boolean;
  isNextInSequence: boolean;
  isInactiveGroup: boolean;
  wasClicked: boolean;
  hitAnimationProgress: number; // -1 to 1.0

  // Metadata for rendering (text, logic)
  number: number;
  groupNumber: number;
  isMobile: boolean;
  performanceMode: boolean;
  responsiveScale: number;
  isEditing: boolean;
}

/**
 * Contextual data for state calculation
 */
export interface DrawParams {
  currentTime: number;
  appearTime: number;
  hitWindow: number;
  nextGroupId: string | undefined;
  isMobile: boolean;
  performanceMode: boolean;
  theme: any;
  shapeTheme?: any;
  isEditing?: boolean;
  isSpecialModeActive?: boolean;
}
