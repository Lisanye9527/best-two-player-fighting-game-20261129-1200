// main.js — boot and frame loop for Twin Fist Arena.
// Wires the canvas, keyboard/mouse input, synthesized sounds and the
// match state machine together, then runs at a fixed 60 ticks per second
// so the fighting physics feel the same on every machine. The page also
// announces the match state to screen readers through #status, and a
// `?shot=` URL parameter stages a fixed tableau for screenshots.

import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Game } from './game.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');

const input = new Input();
const sounds = new SoundBank();
const game = new Game(canvas, input, sounds);

function describeState() {
  if (game.screen === 'title') return 'Twin Fist Arena title screen. Choose 2P versus or practice against the computer.';
  if (game.screen === 'select') {
    return game.selectPhase === 0
      ? 'Player 1, choose your fighter.'
      : game.selectPhase === 1
        ? 'Player 2, choose your fighter.'
        : 'Fighters chosen. Press Enter to fight.';
  }
  if (game.screen === 'fight') {
    return `${game.p1.def.name} ${game.p1.hp} health, ${game.p1.rounds} rounds. ` +
      `${game.p2.def.name} ${game.p2.hp} health, ${game.p2.rounds} rounds. ` +
      `Round ${game.round}, ${Math.ceil(game.timer)} seconds left.`;
  }
  const winner = game.p1.rounds >= 2 ? game.p1 : game.p2;
  return `${winner.def.name} wins the match. Press R for a rematch.`;
}

let lastStatus = '';
function announce() {
  const text = describeState();
  if (text !== lastStatus) {
    lastStatus = text;
    statusEl.textContent = text;
  }
}

// Fixed-step loop: accumulate real time, tick the game at 60 Hz.
let last = performance.now();
let acc = 0;
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  acc += dt;
  while (acc >= 1000 / 60) {
    game.update();
    input.endFrame();
    acc -= 1000 / 60;
  }
  game.draw();
  announce();
  requestAnimationFrame(frame);
}

// First interaction unlocks sound (browsers require a gesture).
window.addEventListener('keydown', () => sounds.ensure(), { once: true });
window.addEventListener('mousedown', () => sounds.ensure(), { once: true });

requestAnimationFrame(frame);
