// ai.js — the practice-mode opponent brain.
// A simple state machine that reads the fight and picks inputs the same
// way a player would: walk into range, throw a move, block when the
// opponent winds up, jump in sometimes, and spend a full meter on a
// special. It reacts with a short delay so it feels beatable, not psychic.

export class PracticeAI {
  constructor() {
    this.thinkT = 0;
    this.plan = 'approach';
    this.planT = 0;
    this.reactDelay = 0;
  }

  reset() {
    this.thinkT = 0;
    this.plan = 'approach';
    this.planT = 0;
    this.reactDelay = 0;
  }

  // Returns the same input shape input.js produces for a human player.
  decide(me, foe) {
    const out = {
      left: false, right: false, jump: false, block: false,
      light: false, heavy: false, special: false,
    };
    this.thinkT++;
    this.planT++;
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 'right' : 'left';
    const away = foe.x > me.x ? 'left' : 'right';

    // Pick a fresh plan every so often, or when the old one is done.
    if (this.planT > 45 || this.thinkT % 30 === 0) {
      this.planT = 0;
      const roll = Math.random();
      if (foe.attack && foe.attack.phase === 'startup' && Math.random() < 0.65) {
        this.plan = 'block';
      } else if (dist < 90) {
        this.plan = roll < 0.55 ? 'attack' : roll < 0.8 ? 'retreat' : 'jumpIn';
      } else if (dist < 200) {
        this.plan = roll < 0.6 ? 'approach' : roll < 0.85 ? 'jumpIn' : 'wait';
      } else {
        this.plan = roll < 0.75 ? 'approach' : 'jumpIn';
      }
      this.reactDelay = 4 + Math.floor(Math.random() * 8);
    }

    if (this.thinkT < this.reactDelay) return out;
    switch (this.plan) {
      case 'approach':
        out[toward] = true;
        if (dist < 105 && Math.random() < 0.3) out.light = true;
        break;
      case 'attack':
        if (dist < me.def.light.range + 40) {
          out.light = Math.random() < 0.6;
          out.heavy = !out.light && Math.random() < 0.5;
        } else {
          out[toward] = true;
        }
        if (me.meter >= 100 && dist < me.def.special.range + 30) out.special = true;
        break;
      case 'retreat':
        out[away] = true;
        break;
      case 'block':
        out.block = true;
        if (this.planT > 25) this.plan = 'approach';
        break;
      case 'jumpIn':
        out.jump = this.planT < 3;
        out[toward] = true;
        if (dist < 120 && me.onGround === false) out.heavy = Math.random() < 0.4;
        break;
      case 'wait':
        if (dist < 130 && Math.random() < 0.25) out.heavy = true;
        break;
      default:
        out[toward] = true;
    }
    return out;
  }
}
