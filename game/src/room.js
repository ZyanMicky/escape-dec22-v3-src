// room.js — draws the whole dining car in one frame: menu clue, stopped clock, night
// window, pantry dial (LOCK 1), stove, chained cabinet (LOCK 2), dead keypad +
// dynamo (LOCK 3), exit door, HUD timer, objective chain and the 7-slot inventory.
import { TOOL_DEFS, OBJECTIVES, objectiveIndex, has } from './state.js';
import { HOTSPOTS, LOCK_TAGS } from './hotspots.js';

export const W = 1280, H = 720;
export const HUD_BUTTONS = [
  { id: 'hint', label: 'HINT', x: 1086, y: 14, w: 82, h: 36 },
  { id: 'restart', label: 'RESTART', x: 1178, y: 14, w: 88, h: 36 },
];
const C = {
  wall: '#173f3a', wall2: '#0f2e2b', brass: '#d9a441', brass2: '#f2c96b', cream: '#f4e7c8',
  burg: '#6e2434', burg2: '#8c3049', wood: '#5a3a22', wood2: '#7a4e2c', ink: '#18211f',
  night: '#10233f', teal: '#2a6f63', red: '#e4573d', green: '#57d977', amber: '#ffb347',
};
export function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function txt(g, s, x, y, size, color, align = 'center', weight = '700', font = 'Georgia, serif') {
  g.fillStyle = color; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y);
}
function lamp(g, x, y, t) {
  const flick = 0.92 + 0.08 * Math.sin(t * 7 + x);
  const grad = g.createRadialGradient(x, y, 4, x, y, 150);
  grad.addColorStop(0, `rgba(255,190,90,${0.34 * flick})`); grad.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = grad; g.beginPath(); g.arc(x, y, 150, 0, 7); g.fill();
  g.strokeStyle = C.brass; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 64); g.lineTo(x, y - 18); g.stroke();
  g.fillStyle = C.burg2; g.beginPath(); g.moveTo(x - 34, y + 8); g.lineTo(x + 34, y + 8); g.lineTo(x + 16, y - 20); g.lineTo(x - 16, y - 20); g.closePath(); g.fill();
  g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x, y + 12, 9, 0, 7); g.fill();
}
function drawMenu(g, s) {
  rr(g, 44, 118, 196, 196, 8); g.fillStyle = '#2b1d12'; g.fill(); g.strokeStyle = C.brass; g.lineWidth = 3; g.stroke();
  rr(g, 56, 130, 172, 172, 5); g.fillStyle = C.cream; g.fill();
  txt(g, '— MENU —', 142, 150, 21, C.burg);
  txt(g, '4   SOUP', 142, 184, 25, C.ink);
  txt(g, '7   ROAST', 142, 220, 25, C.ink);
  txt(g, '2   PUDDING', 142, 256, 25, C.ink);
  g.strokeStyle = C.burg; g.lineWidth = 2; g.beginPath(); g.moveTo(76, 274); g.lineTo(208, 274); g.stroke();
  txt(g, 'serve in order', 142, 290, 15, C.burg, 'center', '700', 'Georgia, serif');
  if (s.menuRead) { g.fillStyle = C.green; g.beginPath(); g.arc(222, 136, 10, 0, 7); g.fill(); txt(g, '✓', 222, 137, 13, '#0c2a16'); }
}
function drawClock(g, s) {
  const x = 320, y = 156;
  g.fillStyle = C.wood; g.beginPath(); g.arc(x, y, 52, 0, 7); g.fill();
  g.fillStyle = C.cream; g.beginPath(); g.arc(x, y, 44, 0, 7); g.fill();
  g.strokeStyle = C.brass; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 48, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    g.strokeStyle = C.ink; g.lineWidth = i % 3 ? 2 : 4;
    g.beginPath(); g.moveTo(x + Math.sin(a) * 36, y - Math.cos(a) * 36); g.lineTo(x + Math.sin(a) * 42, y - Math.cos(a) * 42); g.stroke();
  }
  const ha = (11.78 / 12) * Math.PI * 2, ma = (47 / 60) * Math.PI * 2; // stopped at 23:47
  g.strokeStyle = C.ink; g.lineCap = 'round';
  g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ha) * 24, y - Math.cos(ha) * 24); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ma) * 36, y - Math.cos(ma) * 36); g.stroke();
  g.fillStyle = C.burg; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill();
  txt(g, 'STOPPED 23:47', x, y + 66, 14, C.brass2, 'center', '800', 'Arial, sans-serif');
}
function drawWindow(g, s) {
  rr(g, 400, 108, 150, 190, 60); g.fillStyle = C.night; g.fill(); g.strokeStyle = C.brass; g.lineWidth = 4; g.stroke();
  g.save(); rr(g, 400, 108, 150, 190, 60); g.clip();
  g.fillStyle = '#f7ecd0'; g.beginPath(); g.arc(508, 150, 20, 0, 7); g.fill();
  g.fillStyle = C.night; g.beginPath(); g.arc(518, 144, 17, 0, 7); g.fill();
  for (let i = 0; i < 26; i++) {
    const sx = 408 + ((i * 53) % 134), sy = 118 + ((i * 37) % 120);
    g.fillStyle = `rgba(255,255,255,${0.35 + 0.4 * Math.abs(Math.sin(s.t * 2 + i))})`;
    g.fillRect(sx, sy, 2, 2);
  }
  g.fillStyle = '#0a1830';
  g.beginPath(); g.moveTo(400, 298); g.lineTo(400, 252); g.lineTo(460, 228); g.lineTo(520, 250); g.lineTo(550, 238); g.lineTo(550, 298); g.closePath(); g.fill();
  const off = (s.t * 260) % 90; // telegraph poles rushing past
  g.strokeStyle = '#060f1e'; g.lineWidth = 5;
  for (let i = -1; i < 3; i++) { const px = 550 - off - i * 90; g.beginPath(); g.moveTo(px, 298); g.lineTo(px, 196); g.moveTo(px - 14, 210); g.lineTo(px + 14, 210); g.stroke(); }
  g.restore();
  g.strokeStyle = C.brass; g.lineWidth = 3; g.beginPath(); g.moveTo(475, 108); g.lineTo(475, 298); g.stroke();
  g.fillStyle = C.burg; g.fillRect(392, 108, 18, 190); g.fillRect(540, 108, 18, 190);
}
function drawPans(g, s) {
  g.strokeStyle = C.brass; g.lineWidth = 4; g.beginPath(); g.moveTo(566, 122); g.lineTo(872, 122); g.stroke();
  const pans = [[592, 30], [652, 38], [720, 30], [786, 40], [846, 28]];
  for (const [x, r] of pans) {
    const sway = Math.sin(s.t * 2.2 + x) * 3;
    g.strokeStyle = '#c8ccd2'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 122); g.lineTo(x + sway, 140); g.stroke();
    const grad = g.createRadialGradient(x + sway - r / 3, 140 + r - r / 3, 4, x + sway, 140 + r, r);
    grad.addColorStop(0, '#e8ecf2'); grad.addColorStop(1, '#7d8794');
    g.fillStyle = grad; g.beginPath(); g.arc(x + sway, 140 + r, r, 0, 7); g.fill();
    g.strokeStyle = '#59636f'; g.lineWidth = 2; g.beginPath(); g.arc(x + sway, 140 + r, r * 0.68, 0, 7); g.stroke();
  }
}
function drawTableSetting(g) {
  g.fillStyle = C.wood; g.fillRect(676, 252, 172, 8);
  for (let i = 0; i < 5; i++) {
    const x = 700 + i * 32;
    g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(x, 238, 13, 15, 0, 0, 7); g.fill();
    g.strokeStyle = C.brass; g.lineWidth = 2; g.beginPath(); g.ellipse(x, 238, 8, 10, 0, 0, 7); g.stroke();
  }
  g.fillStyle = C.cream; g.beginPath(); g.ellipse(762, 286, 88, 17, 0, 0, 7); g.fill();
  g.fillStyle = C.burg; g.beginPath(); g.ellipse(762, 289, 88, 15, 0, 0, Math.PI); g.fill();
  for (const dx of [-44, 0, 44]) {
    g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(762 + dx, 283, 19, 6.5, 0, 0, 7); g.fill();
    g.strokeStyle = C.brass; g.lineWidth = 2; g.beginPath(); g.ellipse(762 + dx, 283, 12, 4, 0, 0, 7); g.stroke();
  }
  g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(762, 272, 4, 0, 7); g.fill();
  g.fillStyle = C.brass; g.fillRect(760, 276, 4, 8);
}
function lockTag(g, s, tag) {
  const open = (tag.id === 'pantry' && s.pantryOpen) || (tag.id === 'cabinet' && s.cabinetOpen) || (tag.id === 'keypad' && s.doorOpen);
  const label = open ? tag.text.replace('LOCK', '✓ OPEN') : tag.text;
  g.font = '800 15px Arial, sans-serif';
  const w = g.measureText(label).width + 22;
  rr(g, tag.x - w / 2, tag.y - 14, w, 28, 14);
  g.fillStyle = open ? '#1d5c33' : '#7a1f1f'; g.fill();
  g.strokeStyle = C.brass2; g.lineWidth = 2; g.stroke();
  txt(g, label, tag.x, tag.y + 1, 15, '#fff3d6', 'center', '800', 'Arial, sans-serif');
}
function drawPantry(g, s) {
  rr(g, 44, 336, 196, 196, 10); g.fillStyle = '#274b4a'; g.fill(); g.strokeStyle = C.brass; g.lineWidth = 3; g.stroke();
  rr(g, 60, 352, 164, 164, 8); g.fillStyle = s.pantryOpen ? '#10201e' : '#1c3836'; g.fill(); g.strokeStyle = '#0c2422'; g.stroke();
  if (s.pantryOpen) {
    g.fillStyle = C.wood2; g.fillRect(66, 420, 152, 8); g.fillRect(66, 472, 152, 8);
    for (let i = 0; i < 3; i++) { const jx = 78 + i * 48; g.fillStyle = ['#c96f4a', '#7fb069', '#e0aa3e'][i]; rr(g, jx, 388, 34, 32, 4); g.fill(); g.fillStyle = '#3c2513'; g.fillRect(jx + 3, 382, 28, 7); g.fillStyle = C.cream; g.fillRect(jx + 7, 398, 20, 12); txt(g, ['JAM','PEA','HON'][i], jx + 17, 405, 8, C.ink, 'center', '800', 'Arial, sans-serif'); }
    txt(g, 'PANTRY OPEN', 142, 500, 16, C.green, 'center', '800', 'Arial, sans-serif');
    if (!has(s, 'ice') && !s.melted) txt(g, 'ice taken', 142, 452, 14, C.cream);
  } else {
    txt(g, 'PANTRY', 142, 378, 20, C.brass2, 'center', '800', 'Arial, sans-serif');
    for (let i = 0; i < 3; i++) {
      const x = 92 + i * 50, y = 436;
      g.fillStyle = '#0e2321'; g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill();
      g.strokeStyle = C.brass; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 23, 0, 7); g.stroke();
      txt(g, String(s.dial[i]), x, y + 1, 24, C.cream, 'center', '800', 'Arial, sans-serif');
      const a = s.dial[i] / 10 * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = C.red; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 18, y + Math.sin(a) * 18); g.stroke();
    }
    txt(g, '3-DIAL SAFE', 142, 492, 15, C.cream, 'center', '800', 'Arial, sans-serif');
  }
}
function drawDrawerCounter(g, s) {
  rr(g, 256, 336, 174, 196, 8); g.fillStyle = C.wood; g.fill(); g.strokeStyle = '#3c2513'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#e8dcc0'; g.fillRect(248, 328, 190, 16); // marble counter top
  for (let i = 0; i < 3; i++) { g.fillStyle = '#fff8e8'; g.beginPath(); g.ellipse(292 + i * 52, 322, 21, 7, 0, 0, 7); g.fill(); }
  const dy = s.drawer ? 452 : 430;
  rr(g, 268, dy, 150, 62, 6); g.fillStyle = s.drawer ? '#2a1a0e' : C.wood2; g.fill(); g.strokeStyle = C.brass; g.lineWidth = 2; g.stroke();
  g.fillStyle = C.brass; g.beginPath(); g.arc(343, dy + 31, 8, 0, 7); g.fill();
  txt(g, s.drawer ? 'DRAWER · EMPTY' : 'DRAWER', 343, 392, 16, C.cream, 'center', '800', 'Arial, sans-serif');
  if (s.drawer) { g.strokeStyle = '#8a97a3'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const ux = 292 + i * 34; g.beginPath(); g.moveTo(ux, dy + 14); g.lineTo(ux, dy + 44); g.stroke(); g.beginPath(); g.arc(ux, dy + 11, 5, 0, 7); g.stroke(); } }
  if (!s.drawer) txt(g, 'not locked…', 343, 414, 14, C.brass2);
  else txt(g, 'matches + ticket taken', 343, 414, 14, C.brass2);
  // coat + suitcase decor in the gap by the door
  g.strokeStyle = C.brass; g.lineWidth = 3; g.beginPath(); g.arc(932, 138, 8, Math.PI, 0); g.stroke();
  g.beginPath(); g.moveTo(932, 146); g.lineTo(902, 164); g.moveTo(932, 146); g.lineTo(962, 164); g.stroke();
  g.fillStyle = '#31456b'; rr(g, 898, 160, 68, 140, 16); g.fill();
  g.fillStyle = '#22334f'; g.beginPath(); g.moveTo(916, 160); g.lineTo(948, 160); g.lineTo(932, 206); g.closePath(); g.fill();
  g.fillStyle = C.cream; g.beginPath(); g.moveTo(924, 162); g.lineTo(940, 162); g.lineTo(932, 192); g.closePath(); g.fill();
  g.fillStyle = C.brass2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(932, 222 + i * 24, 4, 0, 7); g.fill(); }
  g.strokeStyle = '#22334f'; g.lineWidth = 2; g.strokeRect(906, 262, 20, 16); g.strokeRect(938, 262, 20, 16);
  txt(g, 'CONDUCTOR', 932, 292, 11, C.brass2, 'center', '800', 'Arial, sans-serif');
  rr(g, 884, 448, 104, 74, 8); g.fillStyle = '#8a5a2b'; g.fill(); g.strokeStyle = '#5a3a18'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#5a3a18'; g.fillRect(884, 478, 104, 8); g.fillRect(926, 448, 10, 74);
  txt(g, 'No.9', 936, 466, 17, C.cream, 'center', '800', 'Arial, sans-serif');
}
function drawStove(g, s) {
  rr(g, 446, 336, 190, 196, 10); g.fillStyle = '#23282e'; g.fill(); g.strokeStyle = '#4a525c'; g.lineWidth = 3; g.stroke();
  g.fillStyle = '#31373f'; g.fillRect(446, 336, 190, 34);
  txt(g, 'STOVE', 541, 353, 17, C.cream, 'center', '800', 'Arial, sans-serif');
  // burner + pan
  g.fillStyle = '#14181d'; g.beginPath(); g.ellipse(541, 420, 62, 16, 0, 0, 7); g.fill();
  g.fillStyle = '#59636f'; g.beginPath(); g.ellipse(541, 402, 58, 15, 0, 0, 7); g.fill();
  g.fillStyle = '#39414b'; g.beginPath(); g.ellipse(541, 398, 50, 12, 0, 0, 7); g.fill();
  g.strokeStyle = '#59636f'; g.lineWidth = 7; g.beginPath(); g.moveTo(596, 400); g.lineTo(628, 390); g.stroke();
  if (s.stoveLit) {
    for (let i = 0; i < 9; i++) {
      const fx = 498 + i * 11, fh = 30 + 12 * Math.sin(s.t * 11 + i * 1.7);
      g.fillStyle = i % 2 ? 'rgba(255,154,61,0.92)' : 'rgba(255,210,61,0.92)';
      g.beginPath(); g.moveTo(fx - 6, 416); g.quadraticCurveTo(fx, 416 - fh, fx + 6, 416); g.fill();
    }
  }
  if (has(s, 'ice') && !s.melted) { /* ice still in inventory */ }
  if (s.stoveLit && !s.melted) txt(g, 'burner lit — melt something', 541, 442, 14, C.amber);
  if (s.melted) txt(g, 'ice melted ✓ brass key free', 541, 442, 14, C.green);
  if (!s.stoveLit) txt(g, 'one cold burner', 541, 442, 14, '#9fb2bd');
  rr(g, 486, 462, 110, 52, 8); g.fillStyle = '#171c21'; g.fill(); g.strokeStyle = s.stoveLit ? C.amber : '#4a525c'; g.lineWidth = 2; g.stroke();
  txt(g, 'OVEN', 541, 488, 15, s.stoveLit ? C.amber : '#9fb2bd', 'center', '800', 'Arial, sans-serif');
  // kettle
  g.fillStyle = '#aeb8c2'; g.beginPath(); g.ellipse(474, 402, 15, 13, 0, 0, 7); g.fill();
  g.strokeStyle = '#aeb8c2'; g.lineWidth = 3; g.beginPath(); g.arc(474, 392, 10, Math.PI, 0); g.stroke();
}
function drawCabinet(g, s) {
  rr(g, 664, 336, 196, 196, 10); g.fillStyle = C.wood; g.fill(); g.strokeStyle = '#3c2513'; g.lineWidth = 3; g.stroke();
  rr(g, 680, 352, 164, 164, 6); g.fillStyle = s.cabinetOpen ? '#241708' : C.wood2; g.fill(); g.strokeStyle = '#3c2513'; g.stroke();
  if (s.cabinetOpen) {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
      g.strokeStyle = '#d7dde5'; g.lineWidth = 3;
      const x = 706 + i * 28, y = 386 + r * 62;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 38); g.stroke();
      g.beginPath(); g.arc(x, y - 6, 6, 0, 7); g.stroke();
    }
    txt(g, 'CABINET OPEN', 762, 500, 16, C.green, 'center', '800', 'Arial, sans-serif');
  } else {
    txt(g, 'CUTLERY', 762, 380, 19, C.cream, 'center', '800', 'Arial, sans-serif');
    // chain across the doors + padlock
    g.strokeStyle = '#c8ccd2'; g.lineWidth = 5; g.setLineDash([10, 6]);
    g.beginPath(); g.moveTo(672, 420); g.quadraticCurveTo(762, 452, 852, 420); g.stroke();
    g.beginPath(); g.moveTo(672, 472); g.quadraticCurveTo(762, 444, 852, 472); g.stroke();
    g.setLineDash([]);
    rr(g, 736, 432, 52, 44, 8); g.fillStyle = C.brass; g.fill(); g.strokeStyle = '#8a6414'; g.lineWidth = 3; g.stroke();
    g.strokeStyle = '#8a6414'; g.lineWidth = 6; g.beginPath(); g.arc(762, 432, 16, Math.PI, 0); g.stroke();
    g.fillStyle = C.ink; g.beginPath(); g.arc(762, 450, 6, 0, 7); g.fill(); g.fillRect(759, 450, 6, 12);
    txt(g, 'CHAINED SHUT', 762, 500, 15, C.cream, 'center', '800', 'Arial, sans-serif');
  }
}
function drawDoorKeypad(g, s) {
  // keypad panel
  rr(g, 1012, 300, 104, 118, 10); g.fillStyle = '#20262c'; g.fill(); g.strokeStyle = s.dynamo ? C.green : '#4a525c'; g.lineWidth = 3; g.stroke();
  rr(g, 1024, 312, 80, 30, 5); g.fillStyle = s.dynamo ? '#12351f' : '#0c0f12'; g.fill();
  txt(g, s.dynamo ? (s.keypad.padEnd(4, '·') || '····') : 'DEAD', 1064, 328, 20, s.dynamo ? C.green : '#5c6a74', 'center', '800', 'Courier New, monospace');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = 1032 + c * 32, y = 356 + r * 20;
    rr(g, x - 12, y - 8, 24, 16, 4); g.fillStyle = s.dynamo ? '#39434d' : '#272e35'; g.fill();
    txt(g, String(r * 3 + c + 1), x, y + 1, 12, s.dynamo ? C.cream : '#6b7884', 'center', '800', 'Arial, sans-serif');
  }
  // dynamo socket + crank
  rr(g, 1012, 430, 104, 92, 10); g.fillStyle = '#2c2417'; g.fill(); g.strokeStyle = C.brass; g.lineWidth = 2; g.stroke();
  txt(g, 'DYNAMO', 1064, 448, 14, C.brass2, 'center', '800', 'Arial, sans-serif');
  g.fillStyle = '#14100a'; g.beginPath(); g.arc(1064, 484, 17, 0, 7); g.fill();
  g.strokeStyle = C.brass; g.lineWidth = 3; g.beginPath(); g.arc(1064, 484, 17, 0, 7); g.stroke();
  if (s.dynamo) {
    const a = s.t * 2.4;
    g.strokeStyle = C.brass2; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(1064, 484); g.lineTo(1064 + Math.cos(a) * 30, 484 + Math.sin(a) * 30); g.stroke();
    g.fillStyle = C.burg2; g.beginPath(); g.arc(1064 + Math.cos(a) * 32, 484 + Math.sin(a) * 32, 8, 0, 7); g.fill();
    txt(g, 'POWER ✓', 1064, 514, 13, C.green, 'center', '800', 'Arial, sans-serif');
  } else txt(g, 'crank socket', 1064, 514, 13, '#cbb98a');
  // exit door
  const dx = 1136;
  rr(g, dx, 118, 108, 414, 10);
  if (s.doorOpen) {
    const grad = g.createLinearGradient(dx, 118, dx, 532);
    grad.addColorStop(0, '#ffd98a'); grad.addColorStop(0.55, '#ff9a6b'); grad.addColorStop(1, '#31456b');
    g.fillStyle = grad; g.fill();
    g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(dx + 54, 250, 30, 0, 7); g.fill();
    g.fillStyle = '#22334f'; g.beginPath(); g.moveTo(dx, 532); g.lineTo(dx + 40, 420); g.lineTo(dx + 72, 470); g.lineTo(dx + 108, 430); g.lineTo(dx + 108, 532); g.closePath(); g.fill();
    txt(g, 'DAWN', dx + 54, 160, 20, '#7a3b12', 'center', '800', 'Arial, sans-serif');
  } else {
    g.fillStyle = '#3d5a52'; g.fill(); g.strokeStyle = C.brass; g.lineWidth = 3; g.stroke();
    g.fillStyle = C.night; g.beginPath(); g.arc(dx + 54, 210, 34, 0, 7); g.fill();
    g.strokeStyle = C.brass; g.lineWidth = 4; g.beginPath(); g.arc(dx + 54, 210, 34, 0, 7); g.stroke();
    g.fillStyle = '#f7ecd0'; g.beginPath(); g.arc(dx + 66, 196, 9, 0, 7); g.fill();
    txt(g, 'EXIT', dx + 54, 292, 24, C.brass2, 'center', '800', 'Arial, sans-serif');
    txt(g, 'No.9', dx + 54, 322, 18, C.cream, 'center', '800', 'Arial, sans-serif');
    g.fillStyle = C.brass; g.beginPath(); g.arc(dx + 16, 360, 8, 0, 7); g.fill();
    g.fillStyle = s.dynamo ? C.green : C.red; g.beginPath(); g.arc(dx + 54, 148, 8, 0, 7); g.fill();
    txt(g, s.dynamo ? 'KEYPAD LIVE' : 'NO POWER', dx + 54, 470, 13, s.dynamo ? C.green : '#ff9a86', 'center', '800', 'Arial, sans-serif');
  }
  g.strokeStyle = C.brass; g.lineWidth = 3; rr(g, dx, 118, 108, 414, 10); g.stroke();
}
function drawToolIcon(g, icon, x, y, scale = 1) {
  g.save(); g.translate(x, y); g.scale(scale, scale); g.lineCap = 'round';
  if (icon === 'match') {
    g.strokeStyle = '#e8c98a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-14, 16); g.lineTo(10, -8); g.stroke();
    g.fillStyle = C.red; g.beginPath(); g.arc(13, -11, 7, 0, 7); g.fill();
    g.fillStyle = '#ffd23d'; g.beginPath(); g.arc(15, -14, 3.5, 0, 7); g.fill();
  } else if (icon === 'ticket') {
    rr(g, -24, -14, 48, 28, 4); g.fillStyle = C.cream; g.fill(); g.strokeStyle = C.burg; g.lineWidth = 2; g.stroke();
    txt(g, '23:47', 0, 1, 13, C.burg, 'center', '800', 'Arial, sans-serif');
  } else if (icon === 'tongs') {
    g.strokeStyle = '#d7dde5'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-6, -18); g.lineTo(-14, 18); g.moveTo(6, -18); g.lineTo(14, 18); g.stroke();
    g.fillStyle = C.brass; g.beginPath(); g.arc(0, -18, 6, 0, 7); g.fill();
  } else if (icon === 'ice') {
    rr(g, -20, -18, 40, 36, 7); g.fillStyle = 'rgba(168,216,240,0.9)'; g.fill(); g.strokeStyle = '#e8f6ff'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = C.brass; g.lineWidth = 4; g.beginPath(); g.arc(0, -2, 7, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(6, 3); g.lineTo(14, 12); g.moveTo(11, 8); g.lineTo(16, 6); g.stroke();
  } else if (icon === 'key') {
    g.strokeStyle = C.brass2; g.lineWidth = 6; g.beginPath(); g.arc(-10, -8, 10, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(-3, -1); g.lineTo(18, 16); g.moveTo(12, 10); g.lineTo(19, 6); g.moveTo(16, 14); g.lineTo(22, 11); g.stroke();
  } else if (icon === 'crank') {
    g.strokeStyle = '#d7dde5'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-16, 14); g.lineTo(2, -4); g.lineTo(16, -4); g.stroke();
    g.fillStyle = C.burg2; rr(g, 12, -16, 11, 24, 5); g.fill();
    g.fillStyle = C.brass; g.beginPath(); g.arc(-16, 14, 7, 0, 7); g.fill();
  } else if (icon === 'note') {
    rr(g, -17, -20, 34, 40, 3); g.fillStyle = '#fff6dd'; g.fill(); g.strokeStyle = C.burg; g.lineWidth = 2; g.stroke();
    g.strokeStyle = '#8a7a5a'; g.lineWidth = 2;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-11, -10 + i * 8); g.lineTo(11, -10 + i * 8); g.stroke(); }
  }
  g.restore();
}
function drawHud(g, s) {
  g.fillStyle = '#0c1f1d'; g.fillRect(0, 0, W, 64);
  g.fillStyle = C.brass; g.fillRect(0, 62, W, 2);
  txt(g, 'CARRIAGE No.9', 24, 24, 27, C.brass2, 'left', '800', 'Georgia, serif');
  txt(g, '3 LOCKS · 7 TOOLS · 1 KEYPAD · 12 HOTSPOTS', 24, 48, 13, '#b9d2c8', 'left', '800', 'Arial, sans-serif');
  const mm = String(Math.floor(Math.max(0, s.timeLeft) / 60)).padStart(2, '0');
  const ss = String(Math.floor(Math.max(0, s.timeLeft) % 60)).padStart(2, '0');
  const urgent = s.timeLeft < 120 && !s.won;
  rr(g, 560, 8, 240, 48, 10); g.fillStyle = urgent ? '#5c1710' : '#12332e'; g.fill();
  g.strokeStyle = urgent ? C.red : C.brass; g.lineWidth = 2; g.stroke();
  txt(g, `⏱ ${mm}:${ss}`, 680, 26, 30, urgent ? '#ffb3a3' : C.cream, 'center', '800', 'Courier New, monospace');
  txt(g, 'TO THE BORDER', 680, 48, 11, '#b9d2c8', 'center', '800', 'Arial, sans-serif');
  const locks = [s.pantryOpen, s.cabinetOpen, s.doorOpen];
  locks.forEach((open, i) => {
    const x = 838 + i * 76;
    rr(g, x, 12, 68, 40, 9); g.fillStyle = open ? '#1d5c33' : '#3a2028'; g.fill();
    g.strokeStyle = C.brass; g.lineWidth = 2; g.stroke();
    txt(g, open ? `✓ ${i + 1}` : `🔒 ${i + 1}`, x + 34, 33, 17, C.cream, 'center', '800', 'Arial, sans-serif');
  });
  for (const b of HUD_BUTTONS) {
    const stalled = b.id === 'hint' && s.started && !s.won && s.t - s.lastProgress > 45;
    rr(g, b.x, b.y, b.w, b.h, 9); g.fillStyle = stalled ? `rgba(122,31,31,${0.65 + 0.35 * Math.sin(s.t * 5)})` : '#274b4a'; g.fill(); g.strokeStyle = stalled ? '#ffb3a3' : C.brass; g.lineWidth = 2; g.stroke();
    txt(g, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 14, C.cream, 'center', '800', 'Arial, sans-serif');
  }
}
function drawBottom(g, s) {
  // objective + message strip
  g.fillStyle = '#0c1f1d'; g.fillRect(0, 548, W, 58);
  const oi = objectiveIndex(s);
  txt(g, OBJECTIVES[oi], 24, 566, 17, C.brass2, 'left', '800', 'Arial, sans-serif');
  txt(g, s.message, 24, 592, 16, C.cream, 'left', '600', 'Georgia, serif');
  txt(g, `clicks ${s.clicks} · hints ${s.hints}`, 1256, 566, 13, '#8fb3a6', 'right', '700', 'Arial, sans-serif');
  if (s.selected) { const held = TOOL_DEFS.find((x) => x.id === s.selected); if (held) txt(g, `holding: ${held.label}`, 1256, 592, 14, C.brass2, 'right', '800', 'Arial, sans-serif'); }
  // inventory bar: 7 tool slots
  g.fillStyle = '#122b28'; g.fillRect(0, 606, W, 114);
  g.fillStyle = C.brass; g.fillRect(0, 606, W, 2);
  txt(g, 'INVENTORY', 24, 628, 14, C.brass2, 'left', '800', 'Arial, sans-serif');
  txt(g, 'click a tool,', 24, 648, 13, '#8fb3a6', 'left', '600', 'Georgia, serif');
  txt(g, 'then its place', 24, 668, 13, '#8fb3a6', 'left', '600', 'Georgia, serif');
  const slotW = 150, x0 = 190;
  TOOL_DEFS.forEach((tool, i) => {
    const x = x0 + i * (slotW + 6), y = 616;
    const owned = has(s, tool.id), sel = s.selected === tool.id;
    rr(g, x, y, slotW, 92, 10);
    g.fillStyle = sel ? '#5c4512' : owned ? '#1d423d' : '#16211f'; g.fill();
    g.strokeStyle = sel ? C.brass2 : owned ? C.brass : '#33423e'; g.lineWidth = sel ? 3 : 2; g.stroke();
    if (owned) drawToolIcon(g, tool.icon, x + slotW / 2, y + 34, 1.05);
    else txt(g, '·', x + slotW / 2, y + 34, 28, '#3d4f4a');
    txt(g, tool.label, x + slotW / 2, y + 76, 12.5, owned ? C.cream : '#5d726a', 'center', '800', 'Arial, sans-serif');
  });
}
export function drawRoom(g, s) {
  const shakeX = (s.shake > 0 ? Math.sin(s.t * 70) * 5 * s.shake : 0) + Math.sin(s.t * 1.3) * 1.6;
  g.save(); g.translate(shakeX, 0);
  // walls, wainscot, floor
  const wall = g.createLinearGradient(0, 64, 0, 548);
  wall.addColorStop(0, C.wall); wall.addColorStop(0.72, C.wall2); wall.addColorStop(1, '#0a201d');
  g.fillStyle = wall; g.fillRect(-10, 64, W + 20, 484);
  g.fillStyle = 'rgba(244,231,200,0.06)';
  for (let x = 20; x < W; x += 64) g.fillRect(x, 64, 2, 484);
  g.fillStyle = C.burg; g.fillRect(-10, 300, W + 20, 14);
  g.fillStyle = C.brass; g.fillRect(-10, 314, W + 20, 3);
  const floor = g.createLinearGradient(0, 532, 0, 548);
  floor.addColorStop(0, '#4a2f1a'); floor.addColorStop(1, '#2c1a0e');
  g.fillStyle = floor; g.fillRect(-10, 532, W + 20, 16);
  txt(g, '✦  MIDNIGHT DINING CAR  ✦', 640, 88, 17, 'rgba(242,201,107,0.85)', 'center', '800', 'Arial, sans-serif');
  drawMenu(g, s); drawClock(g, s); drawWindow(g, s); drawPans(g, s); drawTableSetting(g);
  drawPantry(g, s); drawDrawerCounter(g, s); drawStove(g, s); drawCabinet(g, s); drawDoorKeypad(g, s);
  lamp(g, 320, 104, s.t); lamp(g, 762, 96, s.t + 2);
  // hotspot sparkles + hover
  for (const h of HOTSPOTS) {
    const done = (h.id === 'pantry' && s.pantryOpen) || (h.id === 'cabinet' && s.cabinetOpen) || (h.id === 'door' && s.doorOpen);
    if (!done && !s.panel) {
      const px = h.x + h.w - 14, py = h.y + 14, pulse = 0.55 + 0.45 * Math.sin(s.t * 4 + h.x);
      g.fillStyle = `rgba(255,217,138,${pulse})`;
      g.beginPath(); g.arc(px, py, 4.5, 0, 7); g.fill();
      g.strokeStyle = `rgba(255,217,138,${pulse * 0.7})`; g.lineWidth = 2;
      g.beginPath(); g.arc(px, py, 9 + 2 * Math.sin(s.t * 4 + h.x), 0, 7); g.stroke();
    }
    if (s.hover === h.id && !s.panel) {
      rr(g, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 12);
      g.strokeStyle = C.brass2; g.lineWidth = 3; g.stroke();
      g.font = '800 15px Arial, sans-serif';
      const w = g.measureText(h.label).width + 24;
      const lx = Math.min(Math.max(h.x + h.w / 2 - w / 2, 8), W - w - 8);
      rr(g, lx, 516, w, 28, 14); g.fillStyle = 'rgba(10,24,22,0.92)'; g.fill(); g.strokeStyle = C.brass; g.lineWidth = 2; g.stroke();
      txt(g, h.label, lx + w / 2, 531, 15, C.cream, 'center', '800', 'Arial, sans-serif');
    }
  }
  for (const tag of LOCK_TAGS) lockTag(g, s, tag);
  // steam particles over the stove
  for (const p of s.steam) {
    g.fillStyle = `rgba(240,248,255,${p.a})`;
    g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
  }
  g.restore();
  drawHud(g, s);
  drawBottom(g, s);
  if (s.flash > 0) { g.fillStyle = `rgba(255,240,200,${s.flash * 0.35})`; g.fillRect(0, 0, W, H); }
}
