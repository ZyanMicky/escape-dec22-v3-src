// state.js — the whole puzzle in one place: three chained locks in a midnight dining car.
// Chain: menu clue (4-7-2) -> pantry dial (LOCK 1) -> ice + tongs -> stove melts the
// frozen brass key -> chain padlock (LOCK 2) -> crank + conductor's note -> wind the
// dynamo so the dead keypad wakes -> stopped-clock code 2374 -> exit door (LOCK 3).
export const DIAL_CODE = [4, 7, 2];
export const KEYPAD_CODE = '2374';
export const TIME_LIMIT = 540; // 9 minutes to the border
export const TOOL_DEFS = [
  { id: 'matches', label: 'MATCHES', icon: 'match' },
  { id: 'ticket', label: 'TICKET 23:47', icon: 'ticket' },
  { id: 'tongs', label: 'ICE TONGS', icon: 'tongs' },
  { id: 'ice', label: 'ICE + KEY', icon: 'ice' },
  { id: 'brassKey', label: 'BRASS KEY', icon: 'key' },
  { id: 'crank', label: 'CRANK', icon: 'crank' },
  { id: 'note', label: "CONDUCTOR'S NOTE", icon: 'note' },
];
export function freshState() {
  return {
    t: 0, timeLeft: TIME_LIMIT, started: false, won: false, lost: false,
    panel: null, // 'dial' | 'keypad' | 'menu' | 'ticket' | 'note' | 'help'
    dial: [0, 0, 0], keypad: '', selected: null, hover: null,
    drawer: false, menuRead: false, clockRead: false,
    pantryOpen: false, stoveLit: false, melted: false,
    cabinetOpen: false, dynamo: false, doorOpen: false,
    inv: [], message: 'Locked in Carriage No.9. The border is 9 minutes away — find a way out.',
    msgT: 0, clicks: 0, hints: 0, lastProgress: 0, shake: 0, flash: 0,
    steam: [], sparks: [],
  };
}
export function has(s, id) { return s.inv.includes(id); }
export function give(s, id) { if (!has(s, id)) s.inv.push(id); }
export function take(s, id) { s.inv = s.inv.filter((x) => x !== id); if (s.selected === id) s.selected = null; }
export function say(s, text) { s.message = text; s.msgT = s.t; }
export function progress(s) { s.lastProgress = s.t; }
export function objectiveIndex(s) {
  if (s.doorOpen) return 3;
  if (s.cabinetOpen) return 2;
  if (s.pantryOpen) return 1;
  return 0;
}
export const OBJECTIVES = [
  '1 · READ THE MENU → OPEN THE PANTRY DIAL',
  '2 · MELT THE FROZEN KEY → UNCHAIN THE CABINET',
  '3 · WIND THE DYNAMO → KEYPAD CODE FROM THE STOPPED CLOCK',
  'OUT — BEFORE THE BORDER',
];
export function hintFor(s) {
  if (!s.drawer) return 'Hint: the little drawer under the counter is not locked. Start there.';
  if (!s.menuRead) return 'Hint: the menu board is a clue in plain sight — courses are served in order.';
  if (!s.pantryOpen) return 'Hint: pantry dial = soup, roast, pudding numbers from the menu: 4 · 7 · 2.';
  if (!s.stoveLit) return 'Hint: light the stove with the matches, then the ice has somewhere to go.';
  if (!s.melted) return 'Hint: put the ice block in the pan on the lit stove.';
  if (!s.cabinetOpen) return 'Hint: the brass key fits the chain padlock on the cutlery cabinet.';
  if (!s.dynamo) return 'Hint: fit the crank to the dynamo socket under the keypad and wind it.';
  if (!s.doorOpen) return "Hint: the note says reverse the stopped clock's minutes: 23:47 → 2 3 7 4.";
  return 'You are out.';
}
export function stageShot(s, name) {
  // Real game states for the maker's screenshots (?shot=cover|dial|keypad|win).
  s.started = true;
  if (name === 'cover' || name === 'dial' || name === 'keypad' || name === 'win') {
    s.drawer = true; s.menuRead = true; s.clockRead = true;
    give(s, 'matches'); give(s, 'ticket');
    s.timeLeft = 462; // 07:42 on the border clock
  }
  if (name === 'cover' || name === 'keypad' || name === 'win') {
    s.pantryOpen = true; s.dial = [...DIAL_CODE];
    give(s, 'tongs'); give(s, 'ice'); s.selected = 'ice';
    if (name === 'cover') s.stoveLit = true; // burner lit, ice in hand: the next step reads at a glance
    say(s, 'Pantry open: a brass key frozen in ice. The lit stove can fix that.');
  }
  if (name === 'dial') { s.dial = [4, 7, 0]; s.panel = 'dial'; say(s, 'Three brass dials. The menu said: serve in order.'); }
  if (name === 'keypad' || name === 'win') {
    s.stoveLit = true; s.melted = true; take(s, 'ice'); give(s, 'brassKey');
    s.cabinetOpen = true; give(s, 'crank'); give(s, 'note'); s.dynamo = true;
    s.timeLeft = 318; s.selected = 'note';
  }
  if (name === 'keypad') { s.keypad = '237'; s.panel = 'keypad'; say(s, 'Dynamo wound — the keypad wakes. Stopped clock, minutes reversed.'); }
  if (name === 'win') {
    s.keypad = KEYPAD_CODE; s.doorOpen = true; s.won = true; s.timeLeft = 264;
    say(s, 'The door sighs open onto cold dawn air. Out — before the border.');
  }
  return s;
}
