// panels.js — close-ups over the room: pantry dial, door keypad, and readable
// paper (menu / ticket / conductor's note), plus win and lose overlays.
import { rr, txt, W, H } from './room.js';
import { KEYPAD_CODE } from './state.js';

const BRASS = '#d9a441', CREAM = '#f4e7c8', INK = '#18211f', BURG = '#6e2434';
function dim(g) { g.fillStyle = 'rgba(5,12,14,0.62)'; g.fillRect(0, 0, W, H); }
function card(g, x, y, w, h, title) {
  rr(g, x, y, w, h, 16); g.fillStyle = '#17302c'; g.fill();
  g.strokeStyle = BRASS; g.lineWidth = 3; g.stroke();
  txt(g, title, x + w / 2, y + 34, 25, '#f2c96b', 'center', '800', 'Georgia, serif');
}
function button(g, buttons, id, label, x, y, w, h, fill = '#274b4a', size = 18) {
  rr(g, x, y, w, h, 10); g.fillStyle = fill; g.fill();
  g.strokeStyle = BRASS; g.lineWidth = 2; g.stroke();
  txt(g, label, x + w / 2, y + h / 2 + 1, size, CREAM, 'center', '800', 'Arial, sans-serif');
  buttons.push({ id, x, y, w, h });
}
export function drawPanel(g, s) {
  const buttons = [];
  if (s.won || s.lost) {
    dim(g);
    card(g, 340, 150, 600, 380, s.won ? 'OUT — BEFORE THE BORDER' : 'THE BORDER. PAPERS, PLEASE.');
    const mm = String(Math.floor(Math.max(0, s.timeLeft) / 60)).padStart(2, '0');
    const ss = String(Math.floor(Math.max(0, s.timeLeft) % 60)).padStart(2, '0');
    if (s.won) {
      txt(g, 'The keypad chirps. Cold dawn air, wet grass,', 640, 232, 21, CREAM);
      txt(g, 'and a dining car shrinking behind you.', 640, 264, 21, CREAM);
      txt(g, `Time to spare ${mm}:${ss} · clicks ${s.clicks} · hints ${s.hints}`, 640, 322, 20, '#f2c96b', 'center', '800', 'Arial, sans-serif');
      txt(g, 'Menu → dial → melted key → chain → crank → code.', 640, 362, 17, '#b9d2c8');
    } else {
      txt(g, 'Brakes sigh. Boots on the gravel. The conductor', 640, 232, 21, CREAM);
      txt(g, 'smiles at the locked door of Carriage No.9.', 640, 264, 21, CREAM);
      txt(g, 'The chain was: menu, dial, stove, key, crank, code.', 640, 322, 18, '#f2c96b');
    }
    button(g, buttons, 'restart', 'PLAY AGAIN', 520, 420, 240, 56, '#6e2434', 20);
    return buttons;
  }
  if (!s.panel) return buttons;
  dim(g);
  if (s.panel === 'dial') {
    card(g, 390, 130, 500, 430, 'LOCK 1 · PANTRY DIAL SAFE');
    txt(g, s.menuRead ? 'Menu: 4 SOUP · 7 ROAST · 2 PUDDING — serve in order' : 'Three brass dials. Somewhere, a clue in plain sight…', 640, 188, 16, CREAM);
    for (let i = 0; i < 3; i++) {
      const x = 500 + i * 140, y = 310;
      g.fillStyle = '#0e2321'; g.beginPath(); g.arc(x, y, 56, 0, 7); g.fill();
      g.strokeStyle = BRASS; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 56, 0, 7); g.stroke();
      for (let n = 0; n < 10; n++) {
        const a = n / 10 * Math.PI * 2 - Math.PI / 2;
        txt(g, String(n), x + Math.cos(a) * 42, y + Math.sin(a) * 42, 14, '#8fb3a6', 'center', '800', 'Arial, sans-serif');
      }
      txt(g, String(s.dial[i]), x, y + 2, 46, CREAM, 'center', '800', 'Arial, sans-serif');
      const a = s.dial[i] / 10 * Math.PI * 2 - Math.PI / 2;
      g.strokeStyle = '#e4573d'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 48, y + Math.sin(a) * 48); g.stroke();
      button(g, buttons, `dial-${i}-up`, '▲', x - 30, y - 104, 60, 40);
      button(g, buttons, `dial-${i}-down`, '▼', x - 30, y + 70, 60, 42);
    }
    button(g, buttons, 'dial-open', 'TRY THE HANDLE', 500, 478, 280, 54, '#6e2434', 19);
    button(g, buttons, 'close', 'STEP BACK', 800, 478, 150, 54);
  } else if (s.panel === 'keypad') {
    card(g, 440, 110, 400, 500, 'LOCK 3 · DOOR KEYPAD');
    rr(g, 500, 168, 280, 62, 10); g.fillStyle = s.dynamo ? '#12351f' : '#0c0f12'; g.fill();
    g.strokeStyle = s.dynamo ? '#57d977' : '#4a525c'; g.lineWidth = 3; g.stroke();
    txt(g, s.dynamo ? s.keypad.padEnd(4, '·') : 'NO POWER', 640, 200, 38, s.dynamo ? '#57d977' : '#5c6a74', 'center', '800', 'Courier New, monospace');
    txt(g, s.dynamo ? "Conductor's note: stopped clock, minutes reversed" : 'Dead. The dynamo socket below wants a crank.', 640, 256, 16, CREAM);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
    keys.forEach((k, i) => {
      const x = 512 + (i % 3) * 92, y = 286 + Math.floor(i / 3) * 66;
      button(g, buttons, `key-${k}`, k, x, y, 76, 54, k === '⏎' ? '#1d5c33' : '#274b4a', 24);
    });
    button(g, buttons, 'close', 'STEP BACK', 540, 560, 200, 44);
    if (s.keypad === KEYPAD_CODE) txt(g, '✓', 640, 200, 38, '#57d977');
  } else {
    const paper = {
      menu: ['THE MENU — CLUE IN PLAIN SIGHT', ['4   SOUP', '7   ROAST', '2   PUDDING', '', '“Serve in order.”', 'Someone underlined the numbers twice.']],
      ticket: ['TICKET STUB', ['CARRIAGE No.9 · SEAT 9', 'DEPARTED 23:47', '', 'The clock stopped at the same minute.', 'Coincidence is a kind of clue.']],
      note: ["CONDUCTOR'S NOTE", ['“Keypad sleeps without the dynamo.', 'Wind the crank, then: the stopped', 'clock, with its minutes reversed.”', '', '23:47  →  2 3 7 4']],
      help: ['HOW TO ESCAPE', ['Click hotspots (gold sparks).', 'Click a tool in the inventory,', 'then click where to use it —', 'or just click the place and the', 'right tool answers. HINT if stuck.']],
    }[s.panel];
    if (paper) {
      card(g, 390, 140, 500, 400, paper[0]);
      rr(g, 440, 196, 400, 240, 8); g.fillStyle = '#f7ecd0'; g.fill();
      paper[1].forEach((line, i) => txt(g, line, 640, 240 + i * 36, 21, i === 0 ? BURG : INK, 'center', '700', 'Georgia, serif'));
      button(g, buttons, 'close', 'PUT IT DOWN', 540, 462, 200, 52, '#6e2434');
    }
  }
  return buttons;
}
