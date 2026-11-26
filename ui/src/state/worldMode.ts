export type WorldMode = 'lite' | '3d';
export const modeKey = 'fairy-world-mode';
/** Presentation preference only; defaults to the light 2D world. */
export function readWorldMode(): WorldMode {
  try { return localStorage.getItem(modeKey) === '3d' ? '3d' : 'lite'; } catch { return 'lite'; }
}
export function saveWorldMode(mode: WorldMode) {
  try { localStorage.setItem(modeKey, mode); } catch { /* Private storage may be unavailable. */ }
}
