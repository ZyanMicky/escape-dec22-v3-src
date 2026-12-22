# CARRIAGE No.9 — 3 Locks, 7 Tools, 1 Keypad, 12 Hotspots, 9 Minutes to the Border

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ZyanMicky/escape-dec22-v3-src/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ZyanMicky/escape-dec22-v3-src/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An original point-and-click escape room in one midnight dining car. You are locked in
Carriage No.9 with **9 minutes to the border** and three chained locks in a single frame:

1. **LOCK 1 · Pantry dial safe** — the menu board is the clue in plain sight:
   *4 soup, 7 roast, 2 pudding — serve in order.*
2. **LOCK 2 · Chained cutlery cabinet** — the brass key is frozen in an ice block;
   light the stove with the drawer matches and melt it free.
3. **LOCK 3 · Door keypad** — dead until you wind the dynamo with the crank from the
   cabinet; the conductor's note points at the stopped clock: *23:47, minutes reversed.*

7 tools (matches, ticket, ice tongs, ice + key, brass key, crank, conductor's note),
12 hotspots, a hint button (−20s), WebAudio foley, and a dawn win state.

## Play

Static files, no build step, no network: serve `game/` with any static server
(`node serve.ts`, then open http://localhost:8080) or open `game/index.html` in Chrome.
Click gold-spark hotspots; click a tool in the inventory, then where to use it.
Keys: `H` hint, `R` restart, `Esc` step back, digits + Enter on the keypad.

## Structure

- `game/src/state.js` — puzzle chain, inventory, objectives, hints, screenshot states
- `game/src/room.js` — the whole dining car in one frame, HUD timer, inventory bar
- `game/src/panels.js` — dial / keypad / paper close-ups, win & lose overlays
- `game/src/hotspots.js` — the 12 clickable places and lock tags
- `game/src/audio.js` — tiny WebAudio foley, no assets
- `game/src/main.js` — input, actions, timer, deterministic `?selftest=1` full-chain test
- `main.ts` — hands `game/` + `screenshots/` in and writes `dossier.json`

<sub>Entered on [make.fun](https://make.fun/?ref=3p4skphc&utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
