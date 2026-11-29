# Twin Fist Arena — a two-player fighting game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) [![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Lisanye9527/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) [![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Lisanye9527/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Two fighters, one screen, no mercy. **Twin Fist Arena** is a complete
two-player fighting game that runs from plain static files — open
`game/index.html` in desktop Chrome and play. No network requests, no
build step, no libraries: just canvas, keyboard, and synthesized sound.

## How to play

Pick a mode on the title screen, then pick a fighter each:

| | Move | Jump | Block | Light | Heavy | Special |
| --- | --- | --- | --- | --- | --- | --- |
| **Player 1** | A / D | W | S | F | G | H (needs full meter) |
| **Player 2** | ← / → | ↑ | ↓ | K | L | P (needs full meter) |

Mouse works on every menu button too. First to win 2 rounds takes the
match. Press **R** after a match to fight again, **Esc** to go back to
the title screen.

## The fighters

Four original fighters, each with their own speed, reach, damage and
super move:

- **Kira "Ember"** — a fast striker with quick jabs and a blazing dash punch.
- **Rook "Boulder"** — a slow heavyweight whose hammer fists hit like a truck.
- **Zara "Volt"** — a long-legged kicker with the longest reach in the arena.
- **Mira "Moon"** — a balanced blade dancer with a sweeping crescent slash.

## Modes

- **2P Versus** — two players on one keyboard, best of 3 rounds, 60-second timer.
- **Practice vs AI** — one player against a computer opponent that blocks,
  jumps in, and punishes whiffs, to learn the match-up.

Hits land with hitstop, knockback, sparks, screen shake and a synthesized
thud; blocking chips nothing but eats a little guard stamina; landing hits
builds the super meter for a special move. Health bars, super meters, round
pips and the timer are always on screen.

## Build the entry

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the output directory and writes `dossier.json` with
the vendored `vendor/makefun-game.ts` library. Run it twice — the output
is byte-identical every time.

## Layout

- `game/index.html` — the page; loads the modules below, nothing else.
- `game/src/main.js` — boot and the frame loop.
- `game/src/characters.js` — the four fighters' stats and looks.
- `game/src/fighter.js` — fighter physics, attacks, hitboxes, hit reactions.
- `game/src/input.js` — keyboard and mouse state.
- `game/src/audio.js` — WebAudio-synthesized sound effects.
- `game/src/ai.js` — the practice-mode opponent brain.
- `game/src/render.js` — canvas drawing: stage, fighters, particles, HUD.
- `game/src/game.js` — screens and match state: title, select, fight, KO.
- `screenshots/` — real renders of the game running in Chrome.

All art is drawn in code and all sound is synthesized in code. Every
character, name and stage is original.
