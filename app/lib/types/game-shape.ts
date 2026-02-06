export type ShapeType =
  | 'circle'
  | 'diamond'
  | 'hexagon'
  | 'heart'
  | 'star'
  | 'gem'
  | 'note';

export interface NoteShapes {
  circle: ShapeType;
  triangle: ShapeType;
  hexagon: ShapeType;
}

export interface NoteShapeTheme {
  id: string;
  name: string;
  description: string;
  requiredFeatureId: string | null;
  shapes: NoteShapes;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}
