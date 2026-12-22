// main.js — input and the puzzle chain: every hotspot answers at once, tools can be
// selected then used, and the 9-minute border timer only runs once you start.
import { freshState, stageShot, has, give, take, say, progress, hintFor, DIAL_CODE, KEYPAD_CODE } from './state.js';
import { drawRoom, HUD_BUTTONS, W, H } from './room.js';
import { drawPanel } from './panels.js';
import { hotspotAt } from './hotspots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let s = freshState();
if (shot) stageShot(s, shot);
let panelButtons = [];
let scale = 1, ox = 0, oy = 0;

function resize() {
  canvas.width = innerWidth * devicePixelRatio;
  canvas.height = innerHeight * devicePixelRatio;
  scale = Math.min(canvas.width / W, canvas.height / H);
  ox = (canvas.width - W * scale) / 2;
  oy = (canvas.height - H * scale) / 2;
}
addEventListener('resize', resize); resize();

function toRoom(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) * devicePixelRatio - ox) / scale,
    y: ((e.clientY - r.top) * devicePixelRatio - oy) / scale,
  };
}
function announce() { statusEl.textContent = s.message; }
function burst(x, y, n = 10) {
  for (let i = 0; i < n; i++) s.steam.push({ x: x + (Math.random() - 0.5) * 60, y, r: 6 + Math.random() * 12, a: 0.5, vy: -30 - Math.random() * 40 });
}
function restart() { s = freshState(); s.started = true; say(s, 'Locked in Carriage No.9. The border is 9 minutes away — find a way out.'); announce(); }

function actHotspot(id) {
  s.started = true;
  if (id === 'menu') {
    s.menuRead = true; s.panel = 'menu'; progress(s); sfx.click();
    say(s, 'Menu: 4 soup, 7 roast, 2 pudding — “serve in order”.');
  } else if (id === 'clock') {
    s.clockRead = true; progress(s); sfx.tick();
    say(s, 'The clock stopped at 23:47 and never restarted. Remember that minute.');
  } else if (id === 'window') {
    sfx.click(); say(s, 'Night, telegraph poles, no station. The border signs are getting closer.');
  } else if (id === 'pans') {
    sfx.chain(); say(s, 'Copper pans sway with the rails. Nothing hidden but dinner smells.');
  } else if (id === 'table') {
    sfx.click(); say(s, 'Three plates, three glasses, nobody coming. The roast never arrived.');
  } else if (id === 'drawer') {
    if (!s.drawer) {
      s.drawer = true; give(s, 'matches'); give(s, 'ticket'); s.selected = 'ticket'; progress(s); sfx.pickup();
      say(s, 'Drawer: a box of matches and your ticket stub — Carriage No.9, departed 23:47.');
    } else { s.panel = 'ticket'; sfx.click(); say(s, 'Your ticket stub: departed 23:47, seat 9.'); }
  } else if (id === 'pantry') {
    if (s.pantryOpen) { sfx.click(); say(s, has(s, 'ice') ? 'Pantry shelves: jars, tins, and cold air.' : 'The pantry is open. Cold air spills out.'); }
    else { s.panel = 'dial'; sfx.click(); say(s, 'A 3-dial safe in the pantry door. The menu must mean something.'); }
  } else if (id === 'stove') {
    if (!s.stoveLit) {
      if (has(s, 'matches')) {
        s.stoveLit = true; progress(s); sfx.match(); burst(541, 400, 6);
        say(s, 'The match flares — the burner catches with a soft blue ring.');
      } else { s.shake = 1; sfx.beep(false); say(s, 'A cold burner. You need a light — check the drawer.'); }
    } else if (has(s, 'ice') && !s.melted) {
      s.melted = true; take(s, 'ice'); give(s, 'brassKey'); s.selected = 'brassKey'; progress(s); sfx.hiss(); burst(541, 390, 22);
      say(s, 'Ice slumps, hisses, and gives up a brass key. Warm to the touch.');
    } else if (s.melted) { sfx.click(); say(s, 'The pan steams gently. The brass key is already free.'); }
    else { sfx.click(); say(s, 'Burner lit. Something frozen would melt nicely here.'); }
  } else if (id === 'cabinet') {
    if (s.cabinetOpen) { s.panel = 'note'; sfx.click(); say(s, "Cutlery, and the conductor's note you already took."); }
    else if (has(s, 'brassKey')) {
      s.cabinetOpen = true; give(s, 'crank'); give(s, 'note'); s.selected = 'note'; progress(s); sfx.chain(); s.flash = 1;
      say(s, 'Brass key turns — chain slithers off. Inside: a crank handle and a note.');
      s.panel = 'note';
    } else {
      s.shake = 1; sfx.chain();
      say(s, has(s, 'ice') ? 'Chained shut. The key is right there — frozen in your ice block.' : 'Chained shut with a brass padlock. It wants a brass key.');
    }
  } else if (id === 'dynamo') {
    if (s.dynamo) { sfx.crank(); say(s, 'The dynamo hums. The keypad has power.'); }
    else if (has(s, 'crank')) {
      s.dynamo = true; progress(s); sfx.crank(); s.flash = 1;
      say(s, 'Crank fitted — wind, wind, wind. Across the room, the keypad wakes green.');
    } else { s.shake = 1; sfx.beep(false); say(s, 'An empty crank socket. The handle must be locked away somewhere.'); }
  } else if (id === 'keypad') {
    s.panel = 'keypad'; sfx.click();
    say(s, s.dynamo ? 'Keypad live. Four digits: the stopped clock, minutes reversed.' : 'The keypad is dead — no power. Something must feed it.');
  } else if (id === 'door') {
    if (s.doorOpen) { sfx.win(); say(s, 'Dawn air. You are out.'); }
    else { s.shake = 1; sfx.clunk(); say(s, s.dynamo ? 'Locked by the keypad. Enter the code beside the door.' : 'Solid. No handle on this side — only a dead keypad.'); }
  }
  announce();
}
function actPanel(id) {
  if (id === 'close') { s.panel = null; sfx.click(); }
  else if (id === 'restart') restart();
  else if (id.startsWith('dial-')) {
    if (id === 'dial-open') {
      if (s.dial.every((d, i) => d === DIAL_CODE[i])) {
        s.pantryOpen = true; give(s, 'tongs'); give(s, 'ice'); s.selected = 'ice'; s.panel = null; progress(s); sfx.clunk(); s.flash = 1;
        say(s, '4-7-2. The pantry sighs open: ice tongs, and a brass key frozen in ice.');
      } else { s.shake = 1; sfx.beep(false); say(s, 'The handle refuses. Courses, in order — check the menu.'); }
    } else {
      const i = Number(id.split('-')[1]);
      s.dial[i] = (s.dial[i] + (id.endsWith('up') ? 1 : 9)) % 10; sfx.tick();
    }
  } else if (id.startsWith('key-')) {
    const k = id.slice(4);
    if (!s.dynamo) { s.shake = 1; sfx.beep(false); say(s, 'Dead keys. Wind the dynamo first.'); }
    else if (k === 'C') { s.keypad = ''; sfx.tick(); }
    else if (k === '⏎') {
      if (s.keypad === KEYPAD_CODE) {
        s.doorOpen = true; s.won = true; s.panel = null; progress(s); sfx.win(); s.flash = 1;
        say(s, '2-3-7-4. The door sighs open onto cold dawn air. Out — before the border.');
      } else { s.shake = 1; s.keypad = ''; sfx.beep(false); say(s, 'Wrong code. Stopped clock 23:47, minutes reversed…'); }
    } else if (s.keypad.length < 4) { s.keypad += k; sfx.beep(true); }
  }
  announce();
}
function handleClick(x, y) {
  s.clicks++;
  if (s.won || s.lost || s.panel) {
    const b = panelButtons.find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h);
    if (b) actPanel(b.id);
    return;
  }
  const hb = HUD_BUTTONS.find((p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h);
  if (hb) {
    if (hb.id === 'restart') restart();
    else { s.hints++; s.timeLeft = Math.max(1, s.timeLeft - 20); say(s, `${hintFor(s)} (−20s)`); sfx.click(); announce(); }
    return;
  }
  // inventory slots
  if (y >= 616 && y <= 708 && x >= 190) {
    const i = Math.floor((x - 190) / 156);
    const ids = ['matches', 'ticket', 'tongs', 'ice', 'brassKey', 'crank', 'note'];
    if (i >= 0 && i < ids.length && has(s, ids[i])) {
      const id = ids[i];
      if (id === 'ticket') { s.panel = 'ticket'; }
      else if (id === 'note') { s.panel = 'note'; }
      else s.selected = s.selected === id ? null : id;
      sfx.click(); announce();
    }
    return;
  }
  const h = hotspotAt(x, y);
  if (h) actHotspot(h.id);
}
canvas.addEventListener('pointerdown', (e) => { sfx.unlock(); const p = toRoom(e); handleClick(p.x, p.y); });
canvas.addEventListener('pointermove', (e) => {
  const p = toRoom(e);
  const h = s.panel ? null : hotspotAt(p.x, p.y);
  s.hover = h ? h.id : null;
  canvas.style.cursor = h || s.panel ? 'pointer' : 'default';
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { s.panel = null; }
  else if (e.key.toLowerCase() === 'h') { s.hints++; say(s, hintFor(s)); announce(); }
  else if (e.key.toLowerCase() === 'r') restart();
  else if (s.panel === 'keypad' && /^[0-9]$/.test(e.key)) actPanel(`key-${e.key}`);
  else if (s.panel === 'keypad' && e.key === 'Enter') actPanel('key-⏎');
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  s.t += dt;
  if (s.started && !s.won && !s.lost && !shot) {
    s.timeLeft -= dt;
    if (s.timeLeft <= 0) { s.timeLeft = 0; s.lost = true; s.panel = null; sfx.lose(); say(s, 'The border. Papers, please.'); announce(); }
  }
  if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 2.4);
  if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 1.6);
  if (s.stoveLit && Math.random() < 0.25) burst(541, 396, 1);
  s.steam = s.steam.filter((p) => (p.y += p.vy * dt, p.a -= dt * 0.5, p.a > 0));
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#0b1417'; g.fillRect(0, 0, canvas.width, canvas.height);
  g.setTransform(scale, 0, 0, scale, ox, oy);
  drawRoom(g, s);
  panelButtons = drawPanel(g, s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();

// Deterministic self-test (?selftest=1): plays the full chain through handleClick.
if (params.get('selftest')) {
  const click = (x, y) => { drawRoom(g, s); panelButtons = drawPanel(g, s); handleClick(x, y); };
  const log = [];
  const check = (name, cond) => log.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  click(343, 467); check('drawer gives matches+ticket', has(s, 'matches') && has(s, 'ticket'));
  click(142, 216); check('menu panel', s.panel === 'menu');
  click(640, 488); check('menu closes', s.panel === null);
  click(142, 434); check('dial panel', s.panel === 'dial');
  for (let i = 0; i < 4; i++) click(500, 219);
  for (let i = 0; i < 7; i++) click(640, 219);
  for (let i = 0; i < 2; i++) click(780, 219);
  check('dial set 4-7-2', s.dial.join('') === '472');
  click(640, 505); check('pantry open + ice + tongs', s.pantryOpen && has(s, 'ice') && has(s, 'tongs'));
  click(541, 434); check('stove lit', s.stoveLit);
  click(541, 434); check('ice melted to brass key', s.melted && has(s, 'brassKey'));
  click(762, 434); check('cabinet open + crank + note', s.cabinetOpen && has(s, 'crank') && has(s, 'note'));
  click(640, 488); check('note closes', s.panel === null);
  click(1064, 476); check('dynamo wound', s.dynamo);
  click(1064, 359); check('keypad panel', s.panel === 'keypad');
  // keys: 2=(604,313) 3=(696,313) 7=(512,445) 4=(512,379) enter=(696,445)
  click(642, 313); click(734, 313); click(550, 445); click(550, 379);
  check('keypad 2374', s.keypad === '2374');
  click(734, 511); check('door open + won', s.doorOpen && s.won);
  const fails = log.filter((l) => l.startsWith('FAIL')).length;
  window.__SELFTEST = { fails, log, won: s.won, clicks: s.clicks };
  document.title = `SELFTEST ${fails === 0 ? 'PASS' : 'FAIL'} ${log.length - fails}/${log.length}`;
  statusEl.textContent = document.title + ' | ' + log.join(' | ');
}
window.__game = { get state() { return s; }, click: handleClick };
