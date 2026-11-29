// input.js — keyboard and mouse state for Twin Fist Arena.
// Two players share one keyboard. Player 1 uses WASD + F/G/H, Player 2
// uses the arrow keys + K/L/P. The page also listens for mouse clicks so
// every menu button is clickable. Keys are tracked by e.code so layouts
// do not matter, and the game prevents the browser from scrolling on
// arrows and space while it has focus.

export const P1_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  light: 'KeyF',
  heavy: 'KeyG',
  special: 'KeyH',
};

export const P2_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  light: 'KeyK',
  heavy: 'KeyL',
  special: 'KeyP',
};

const SCROLL_KEYS = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
]);

export class Input {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.mouse = { x: 0, y: 0 };
    window.addEventListener('keydown', (e) => {
      if (SCROLL_KEYS.has(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => {
      this.down.clear();
      this.pressed.clear();
    });
    const canvas = document.getElementById('game');
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 1280;
      const y = ((e.clientY - r.top) / r.height) * 720;
      this.mouse = { x, y };
      this.clicks.push({ x, y });
    });
  }

  held(code) {
    return this.down.has(code);
  }

  // True once, on the frame the key went down.
  tapped(code) {
    return this.pressed.has(code);
  }

  // Read one player's keys as a plain object the fighter logic consumes.
  player(map) {
    return {
      left: this.held(map.left),
      right: this.held(map.right),
      jump: this.tapped(map.jump),
      block: this.held(map.block),
      light: this.tapped(map.light),
      heavy: this.tapped(map.heavy),
      special: this.tapped(map.special),
    };
  }

  // Any key or click, for "press any key to continue" prompts.
  anyAction() {
    return this.pressed.size > 0 || this.clicks.length > 0;
  }

  takeClick() {
    return this.clicks.shift() ?? null;
  }

  endFrame() {
    this.pressed.clear();
    this.clicks.length = 0;
  }
}
