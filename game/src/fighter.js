// fighter.js — one fighter's body, physics and attacks.
// A fighter stands on the arena floor, walks, jumps, blocks and throws
// three attacks (light, heavy, special). Attacks have startup, active and
// recovery frames, like a real fighting game: the hitbox only exists on
// the active frames, and a hit lands once per swing. Hitstop, knockback,
// hitstun and meter gain all live here; the match code in game.js only
// asks "did this swing connect?" and draws the result.

export const GROUND_Y = 620;
export const ARENA_LEFT = 60;
export const ARENA_RIGHT = 1220;

const GRAVITY = 0.9;

export class Fighter {
  constructor(def, x, facing, isP1) {
    this.def = def;
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 faces right, -1 faces left
    this.isP1 = isP1;
    this.hp = def.hp;
    this.maxHp = def.hp;
    this.meter = 0; // 0..100; a special costs 100
    this.rounds = 0;
    this.state = 'idle'; // idle | walk | jump | block | attack | hit | blockstun | ko
    this.stateT = 0;
    this.attack = null; // { move, phase, t, hitDone }
    this.flash = 0; // frames of white hit-flash left
    this.walkCycle = 0;
    this.onGround = true;
  }

  get width() {
    return this.def.width;
  }

  get height() {
    return this.def.height;
  }

  // The body box, used for getting hit.
  bodyBox() {
    const crouch = this.state === 'block' ? 0.82 : 1;
    return {
      x: this.x - this.width / 2,
      y: this.y - this.height * crouch,
      w: this.width,
      h: this.height * crouch,
    };
  }

  get blocking() {
    return this.state === 'block';
  }

  get busy() {
    return (
      this.state === 'attack' ||
      this.state === 'hit' ||
      this.state === 'blockstun' ||
      this.state === 'ko'
    );
  }

  resetRound(x, facing) {
    this.x = x;
    this.y = GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = this.maxHp;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.flash = 0;
  }

  startAttack(kind) {
    const move = this.def[kind];
    if (!move) return false;
    if (kind === 'special' && this.meter < 100) return false;
    if (kind === 'special') this.meter = 0;
    this.state = 'attack';
    this.stateT = 0;
    this.attack = { move, kind, phase: 'startup', t: 0, hitDone: false };
    this.vx = 0;
    return true;
  }

  // The attack's reach box while its active frames are running.
  attackBox() {
    if (!this.attack || this.attack.phase !== 'active') return null;
    const m = this.attack.move;
    const reach = m.range;
    return {
      x: this.facing === 1 ? this.x + this.width / 2 - 6 : this.x - this.width / 2 + 6 - reach,
      y: this.y - this.height * 0.78,
      w: reach,
      h: 52,
    };
  }

  takeHit(move, attacker, events) {
    if (this.state === 'ko') return;
    if (this.blocking && this.onGround) {
      this.state = 'blockstun';
      this.stateT = 0;
      this.vx = this.facing * -2.5;
      this.meter = Math.min(100, this.meter + 4);
      events.push({ type: 'block', x: this.x + this.facing * this.width * 0.7, y: this.y - this.height * 0.6 });
      return;
    }
    this.hp = Math.max(0, this.hp - move.damage);
    this.state = 'hit';
    this.stateT = 0;
    this.attack = null;
    this.flash = 6;
    this.vx = this.facing * -move.knock;
    this.vy = move.knock > 8 ? -4 : 0;
    if (this.vy !== 0) this.onGround = false;
    this.meter = Math.min(100, this.meter + 6);
    attacker.meter = Math.min(100, attacker.meter + 10);
    events.push({
      type: 'hit',
      x: this.x + this.facing * this.width * 0.6,
      y: this.y - this.height * 0.6,
      heavy: move.damage >= 12,
    });
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateT = 0;
      this.vy = -7;
      this.onGround = false;
      events.push({ type: 'ko', x: this.x, y: this.y - this.height / 2 });
    }
  }

  update(input, opponent) {
    this.stateT++;
    if (this.flash > 0) this.flash--;
    // Face the opponent while free to act.
    if (!this.busy) this.facing = opponent.x >= this.x ? 1 : -1;

    if (this.state === 'ko') {
      this.applyPhysics();
      return;
    }
    if (this.state === 'hit' || this.state === 'blockstun') {
      const stun = this.state === 'hit' ? 16 : 9;
      if (this.stateT >= stun) {
        this.state = 'idle';
        this.stateT = 0;
        this.vx = 0;
      }
      this.applyPhysics();
      return;
    }
    if (this.state === 'attack') {
      const a = this.attack;
      a.t++;
      if (a.phase === 'startup' && a.t >= a.move.startup) {
        a.phase = 'active';
        a.t = 0;
      } else if (a.phase === 'active' && a.t >= a.move.active) {
        a.phase = 'recovery';
        a.t = 0;
      } else if (a.phase === 'recovery' && a.t >= a.move.recovery) {
        this.attack = null;
        this.state = 'idle';
        this.stateT = 0;
      }
      // A special lunges forward during its active frames.
      if (a.kind === 'special' && a.phase === 'active') this.vx = this.facing * 7;
      else this.vx = 0;
      this.applyPhysics();
      return;
    }

    // Free to act: walk, jump, block, or start an attack.
    if (input.block && this.onGround) {
      this.state = 'block';
      this.vx = 0;
    } else if (input.jump && this.onGround) {
      this.vy = -this.def.jump;
      this.onGround = false;
      this.state = 'jump';
    } else if (input.left || input.right) {
      const dir = input.left ? -1 : 1;
      // No walking backwards through the opponent: bodies push apart.
      this.vx = dir * this.def.walk;
      this.state = this.onGround ? 'walk' : 'jump';
      if (this.onGround) this.walkCycle += 0.25;
    } else {
      this.vx = 0;
      this.state = this.onGround ? 'idle' : 'jump';
    }
    if (!this.onGround) this.state = 'jump';
    if (input.light) this.startAttack('light');
    else if (input.heavy) this.startAttack('heavy');
    else if (input.special) this.startAttack('special');
    this.applyPhysics();
  }

  applyPhysics() {
    this.x += this.vx;
    this.y += this.vy;
    if (!this.onGround) this.vy += GRAVITY;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    }
    if (this.x < ARENA_LEFT + this.width / 2) this.x = ARENA_LEFT + this.width / 2;
    if (this.x > ARENA_RIGHT - this.width / 2) this.x = ARENA_RIGHT - this.width / 2;
  }

  // Keep two bodies from overlapping: push the pair apart.
  static separate(a, b) {
    const overlap = a.width / 2 + b.width / 2 - Math.abs(a.x - b.x);
    if (overlap > 0 && Math.abs(a.y - b.y) < 80) {
      const push = overlap / 2;
      const dir = a.x < b.x ? -1 : 1;
      a.x = Math.max(ARENA_LEFT + a.width / 2, a.x + dir * push);
      b.x = Math.min(ARENA_RIGHT - b.width / 2, b.x - dir * push);
    }
  }

  // Test one attacker's active hitbox against the defender's body.
  static tryHit(attacker, defender, events) {
    const box = attacker.attackBox();
    if (!box || !attacker.attack || attacker.attack.hitDone) return false;
    const body = defender.bodyBox();
    const hit =
      box.x < body.x + body.w && box.x + box.w > body.x &&
      box.y < body.y + body.h && box.y + box.h > body.y;
    if (!hit) return false;
    attacker.attack.hitDone = true;
    defender.takeHit(attacker.attack.move, attacker, events);
    return true;
  }
}
