import { taikoFaceModification } from './taiko-face';
import { UIModification } from './types';

/**
 * Registry of active UI modifications.
 */
const modifications: UIModification[] = [
  taikoFaceModification,
  // Add future modifications here
];

/**
 * Retrieves all UI modifications that apply to the current visual state.
 */
export function getActiveModifications(state: any): UIModification[] {
  return modifications.filter(mod => mod.appliesTo(state));
}

/**
 * Registers a new UI modification at runtime (useful for dynamic skins).
 */
export function registerUIModification(mod: UIModification): void {
  if (!modifications.find(m => m.id === mod.id)) {
    modifications.push(mod);
  }
}
