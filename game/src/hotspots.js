// hotspots.js — 12 clickable places in the one room, in 1280x720 room coordinates.
// Three of them are the locks; the rest feed the clue chain or set the scene.
export const HOTSPOTS = [
  { id: 'menu', label: 'Menu board — clue in plain sight', x: 44, y: 118, w: 196, h: 196 },
  { id: 'clock', label: 'Stopped clock 23:47', x: 268, y: 104, w: 104, h: 104 },
  { id: 'window', label: 'Window — night rushing past', x: 396, y: 108, w: 168, h: 190 },
  { id: 'pantry', label: 'LOCK 1 · Pantry dial safe', x: 44, y: 336, w: 196, h: 196 },
  { id: 'drawer', label: 'Counter drawer', x: 268, y: 430, w: 150, h: 74 },
  { id: 'stove', label: 'Stove — one cold burner', x: 446, y: 336, w: 190, h: 196 },
  { id: 'pans', label: 'Hanging pans', x: 446, y: 108, w: 190, h: 86 },
  { id: 'cabinet', label: 'LOCK 2 · Chained cutlery cabinet', x: 664, y: 336, w: 196, h: 196 },
  { id: 'table', label: 'Set table for nobody', x: 664, y: 118, w: 196, h: 150 },
  { id: 'dynamo', label: 'Dynamo crank socket', x: 1012, y: 430, w: 104, h: 92 },
  { id: 'keypad', label: 'LOCK 3 · Door keypad (dead)', x: 1012, y: 300, w: 104, h: 118 },
  { id: 'door', label: 'Exit door — Carriage No.9', x: 1136, y: 118, w: 108, h: 414 },
];
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
export const LOCK_TAGS = [
  { id: 'pantry', text: 'LOCK 1 · DIAL', x: 142, y: 330 },
  { id: 'cabinet', text: 'LOCK 2 · CHAIN', x: 762, y: 330 },
  { id: 'keypad', text: 'LOCK 3 · KEYPAD', x: 1064, y: 292 },
];
