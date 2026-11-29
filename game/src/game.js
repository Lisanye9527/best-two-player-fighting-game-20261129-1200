// game.js — screens and match flow for Twin Fist Arena.
// Title → character select → fight (best of 3 rounds, 60-second timer)
// → match result. The fight itself lives in fighter.js; this file owns
// the round announcements, the timer, hitstop, KO slow-down and the
// menus' buttons and keys. A `?shot=` URL parameter stages a fixed
// tableau (select / fight / hit / ko) so screenshots show the real game
// in a chosen moment; `?demo=1` lets the computer play both sides.

import { ROSTER } from './characters.js';
import { Fighter, GROUND_Y } from './fighter.js';
import { Renderer } from './render.js';
import { PracticeAI } from './ai.js';
import { P1_KEYS, P2_KEYS } from './input.js';

const ROUND_TIME = 60;
const ROUNDS_TO_WIN = 2;

function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export class Game {
  constructor(canvas, input, sounds) {
    this.input = input;
    this.sounds = sounds;
    this.render = new Renderer(canvas);
    this.screen = 'title';
    this.titleHover = 0;
    this.mode = 'versus'; // versus | ai
    this.selectPhase = 0;
    this.p1Pick = 0;
    this.p2Pick = 1;
    this.p1 = null;
    this.p2 = null;
    this.round = 1;
    this.timer = ROUND_TIME;
    this.roundState = 'intro'; // intro | fight | over
    this.roundStateT = 0;
    this.banner = null;
    this.hitstop = 0;
    this.ai = new PracticeAI();
    this.ai2 = new PracticeAI();
    this.demo = false;
    this.time = 0;
    this.roundWinner = null;
    this.stageShot = null;
    this._readShotParams();
  }

  _readShotParams() {
    const q = new URLSearchParams(window.location.search);
    this.demo = q.get('demo') === '1';
    this.stageShot = q.get('shot');
    if (this.demo) {
      this.mode = 'versus';
      this.p1Pick = 0;
      this.p2Pick = 2;
      this.startFight();
      return;
    }
    if (this.stageShot === 'select') {
      this.screen = 'select';
      this.mode = 'versus';
      this.selectPhase = 1;
      this.p1Pick = 0;
      this.p2Pick = 2;
    } else if (this.stageShot === 'fight') {
      this.mode = 'versus';
      this.p1Pick = 0;
      this.p2Pick = 2;
      this.startFight();
      this.roundState = 'fight';
      this.banner = null;
      this.timer = 45;
    } else if (this.stageShot === 'hit') {
      this.mode = 'versus';
      this.p1Pick = 0;
      this.p2Pick = 2;
      this.startFight();
      this.roundState = 'fight';
      this.banner = null;
      this.timer = 38;
      this._stageHit();
    } else if (this.stageShot === 'ko') {
      this.mode = 'versus';
      this.p1Pick = 0;
      this.p2Pick = 2;
      this.startFight();
      this.p1.rounds = 2;
      this.p2.rounds = 0;
      this.p2.hp = 0;
      this.p2.state = 'ko';
      this.screen = 'matchEnd';
    }
  }

  // Freeze a hit mid-impact for the screenshot tableau: P1's heavy kick
  // extended, P2 recoiling with a white flash, sparks at the contact.
  _stageHit() {
    this.p1.x = 560;
    this.p2.x = 700;
    this.p1.facing = 1;
    this.p2.facing = -1;
    this.p1.state = 'attack';
    this.p1.attack = { move: this.p1.def.heavy, kind: 'heavy', phase: 'active', t: 0, hitDone: true };
    this.p2.state = 'hit';
    this.p2.stateT = 4;
    this.p2.hp = 62;
    this.p2.flash = 6;
    this.p1.meter = 65;
    this.p2.meter = 40;
  }

  startFight() {
    const d1 = ROSTER[this.p1Pick];
    const d2 = ROSTER[this.p2Pick];
    this.p1 = new Fighter(d1, 420, 1, true);
    this.p2 = new Fighter(d2, 860, -1, false);
    this.round = 1;
    this.timer = ROUND_TIME;
    this.roundState = 'intro';
    this.roundStateT = 0;
    this.banner = { text: 'ROUND 1', sub: d1.name + ' vs ' + d2.name, color: '#ffd23e', alpha: 1 };
    this.screen = 'fight';
    this.sounds.bell();
  }

  startRound() {
    this.p1.resetRound(420, 1);
    this.p2.resetRound(860, -1);
    this.timer = ROUND_TIME;
    this.roundState = 'intro';
    this.roundStateT = 0;
    this.banner = { text: 'ROUND ' + this.round, sub: 'First to ' + ROUNDS_TO_WIN + ' rounds', color: '#ffd23e', alpha: 1 };
    this.sounds.bell();
  }

  endRound(winner, reason) {
    this.roundState = 'over';
    this.roundStateT = 0;
    this.roundWinner = winner;
    if (winner) winner.rounds++;
    this.banner = {
      text: reason === 'time' ? 'TIME UP!' : 'K.O.!',
      sub: winner ? winner.def.name + ' takes Round ' + this.round : 'Draw round',
      color: '#ff5347',
      alpha: 1,
    };
    if (reason !== 'time') this.sounds.ko();
  }

  update() {
    this.time++;
    const input = this.input;
    if (input.tapped('KeyM')) {
      this.sounds.ensure();
      this.sounds.toggleMute();
    }
    if (this.screen === 'title') this.updateTitle();
    else if (this.screen === 'select') this.updateSelect();
    else if (this.screen === 'fight') this.updateFight();
    else if (this.screen === 'matchEnd') this.updateMatchEnd();
    this.render.particles.update();
    if (this.banner && this.banner.alpha > 0 && this.screen === 'fight') {
      if (this.roundState === 'intro' && this.roundStateT > 55) this.banner.alpha = Math.max(0, this.banner.alpha - 0.08);
      if (this.roundState === 'over') this.banner.alpha = Math.max(0.35, this.banner.alpha - 0.008);
    }
  }

  updateTitle() {
    const input = this.input;
    if (input.tapped('Digit1')) this.titleHover = 0;
    if (input.tapped('Digit2')) this.titleHover = 1;
    if (input.tapped('ArrowUp') || input.tapped('ArrowDown') || input.tapped('KeyW') || input.tapped('KeyS')) {
      this.titleHover = 1 - this.titleHover;
      this.sounds.ensure();
      this.sounds.click();
    }
    let click = input.takeClick();
    while (click) {
      this.sounds.ensure();
      if (inRect(click.x, click.y, { x: 440, y: 430, w: 400, h: 64 })) this.chooseMode('versus');
      else if (inRect(click.x, click.y, { x: 440, y: 510, w: 400, h: 64 })) this.chooseMode('ai');
      click = input.takeClick();
    }
    if (input.tapped('Enter') || input.tapped('Space')) {
      this.sounds.ensure();
      this.chooseMode(this.titleHover === 0 ? 'versus' : 'ai');
    }
  }

  chooseMode(mode) {
    this.mode = mode;
    this.selectPhase = 0;
    this.p1Pick = 0;
    this.p2Pick = 1;
    this.screen = 'select';
    this.sounds.select();
  }

  updateSelect() {
    const input = this.input;
    const cardW = 260;
    const gap = 24;
    const totalW = ROSTER.length * cardW + (ROSTER.length - 1) * gap;
    const cardAt = (x, y) => {
      for (let i = 0; i < ROSTER.length; i++) {
        const cx = 640 - totalW / 2 + i * (cardW + gap);
        if (x >= cx && x <= cx + cardW && y >= 150 && y <= 530) return i;
      }
      return -1;
    };
    if (input.tapped('Escape')) {
      this.screen = 'title';
      return;
    }
    let click = input.takeClick();
    while (click) {
      this.sounds.ensure();
      const card = cardAt(click.x, click.y);
      if (this.selectPhase === 0 && card >= 0) {
        this.p1Pick = card;
        this.confirmP1();
      } else if (this.selectPhase === 1 && card >= 0) {
        this.p2Pick = card;
        this.confirmP2();
      } else if (this.selectPhase === 2 && inRect(click.x, click.y, { x: 490, y: 580, w: 300, h: 60 })) {
        this.startFight();
      }
      click = input.takeClick();
    }
    if (this.selectPhase === 0) {
      if (input.tapped('KeyA')) this.p1Pick = (this.p1Pick + ROSTER.length - 1) % ROSTER.length;
      if (input.tapped('KeyD')) this.p1Pick = (this.p1Pick + 1) % ROSTER.length;
      if (input.tapped('KeyF') || input.tapped('Enter')) this.confirmP1();
    } else if (this.selectPhase === 1) {
      if (this.mode === 'ai') {
        this.p2Pick = Math.floor(Math.random() * ROSTER.length);
        this.confirmP2();
        return;
      }
      if (input.tapped('ArrowLeft')) this.p2Pick = (this.p2Pick + ROSTER.length - 1) % ROSTER.length;
      if (input.tapped('ArrowRight')) this.p2Pick = (this.p2Pick + 1) % ROSTER.length;
      if (input.tapped('KeyK') || input.tapped('Enter')) this.confirmP2();
    } else if (this.selectPhase === 2) {
      if (input.tapped('Enter') || input.tapped('Space')) this.startFight();
    }
  }

  confirmP1() {
    this.sounds.ensure();
    this.sounds.select();
    this.selectPhase = 1;
    if (this.p2Pick === this.p1Pick) this.p2Pick = (this.p1Pick + 1) % ROSTER.length;
  }

  confirmP2() {
    this.sounds.ensure();
    this.sounds.select();
    this.selectPhase = 2;
  }

  updateFight() {
    const input = this.input;
    if (input.tapped('Escape')) {
      this.screen = 'title';
      return;
    }
    // The staged hit tableau never advances: it is a frozen moment.
    if (this.stageShot === 'hit') {
      this.p2.flash = 6;
      if (this.time % 6 === 0) {
        this.render.particles.burst(690, this.p2.y - 80, '#ffd23e', 6, 5);
        this.render.particles.burst(690, this.p2.y - 80, '#ff7a1a', 4, 4);
      }
      return;
    }
    if (this.stageShot === 'fight') {
      // Frozen sparring pose for the cover: fighters idle, timer fixed.
      return;
    }
    this.roundStateT++;
    if (this.roundState === 'intro') {
      if (this.roundStateT === 30) this.banner = { text: 'FIGHT!', sub: '', color: '#fff', alpha: 1 };
      if (this.roundStateT > 70) {
        this.roundState = 'fight';
        this.banner = null;
      }
      return;
    }
    if (this.roundState === 'over') {
      // Let the knocked-out fighter finish falling while the banner shows.
      const blank = { left: false, right: false, jump: false, block: false, light: false, heavy: false, special: false };
      this.p1.update(blank, this.p2);
      this.p2.update(blank, this.p1);
      Fighter.separate(this.p1, this.p2);
      if (this.roundStateT > 110) {
        if (this.p1.rounds >= ROUNDS_TO_WIN || this.p2.rounds >= ROUNDS_TO_WIN) {
          this.screen = 'matchEnd';
          this.banner = null;
        } else {
          this.round++;
          this.startRound();
        }
      }
      return;
    }
    // Hitstop freezes both fighters for a beat after a connect.
    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }
    this.timer -= 1 / 60;
    const p1in = this.demo ? this.ai2.decide(this.p1, this.p2) : input.player(P1_KEYS);
    const p2in = this.mode === 'ai' || this.demo ? this.ai.decide(this.p2, this.p1) : input.player(P2_KEYS);
    const events = [];
    this.p1.update(p1in, this.p2);
    this.p2.update(p2in, this.p1);
    Fighter.separate(this.p1, this.p2);
    Fighter.tryHit(this.p1, this.p2, events);
    Fighter.tryHit(this.p2, this.p1, events);
    for (const ev of events) {
      if (ev.type === 'hit') {
        this.hitstop = ev.heavy ? 7 : 4;
        this.render.addShake(ev.heavy ? 9 : 5);
        this.render.particles.burst(ev.x, ev.y, '#ffd23e', ev.heavy ? 16 : 9, ev.heavy ? 7 : 5);
        this.render.particles.burst(ev.x, ev.y, '#ff7a1a', 6, 4);
        this.sounds.ensure();
        if (ev.heavy) this.sounds.heavy();
        else this.sounds.light();
      } else if (ev.type === 'block') {
        this.render.particles.burst(ev.x, ev.y, '#9fd8ff', 6, 3);
        this.sounds.ensure();
        this.sounds.block();
      } else if (ev.type === 'ko') {
        this.render.addShake(12);
        this.render.particles.burst(ev.x, ev.y, '#ff5347', 26, 8);
        this.render.particles.burst(ev.x, ev.y, '#ffd23e', 14, 6);
      }
    }
    // Landing dust.
    if (this.p1.onGround && this.p1.vy === 0 && this.p1.state === 'jump') this.render.particles.dust(this.p1.x, GROUND_Y, 3);
    // Round end checks.
    if (this.p1.hp <= 0 || this.p2.hp <= 0) {
      const winner = this.p1.hp > 0 ? this.p1 : this.p2.hp > 0 ? this.p2 : null;
      this.endRound(winner, 'ko');
    } else if (this.timer <= 0) {
      const winner = this.p1.hp === this.p2.hp ? null : this.p1.hp > this.p2.hp ? this.p1 : this.p2;
      this.endRound(winner, 'time');
    }
    if (this.demo && this.screen === 'matchEnd') {
      // Demo mode loops forever so a long playtest always has action.
      this.p1.rounds = 0;
      this.p2.rounds = 0;
      this.round = 1;
      this.startRound();
      this.screen = 'fight';
    }
  }

  updateMatchEnd() {
    const input = this.input;
    if (input.tapped('KeyR')) {
      this.p1.rounds = 0;
      this.p2.rounds = 0;
      this.round = 1;
      this.startRound();
      return;
    }
    if (input.tapped('KeyC')) {
      this.screen = 'select';
      this.selectPhase = 0;
      return;
    }
    if (input.tapped('Escape')) {
      this.screen = 'title';
      return;
    }
    let click = input.takeClick();
    while (click) {
      this.sounds.ensure();
      if (inRect(click.x, click.y, { x: 440, y: 420, w: 400, h: 64 })) {
        this.p1.rounds = 0;
        this.p2.rounds = 0;
        this.round = 1;
        this.startRound();
      } else if (inRect(click.x, click.y, { x: 440, y: 500, w: 400, h: 64 })) {
        this.screen = 'select';
        this.selectPhase = 0;
      }
      click = input.takeClick();
    }
  }

  draw() {
    const r = this.render;
    if (this.screen === 'title') {
      r.drawTitle(r.ctx, this.time, this.titleHover);
    } else if (this.screen === 'select') {
      r.drawSelect(r.ctx, ROSTER, this.p1Pick, this.p2Pick, this.selectPhase, this.time);
    } else if (this.screen === 'fight') {
      r.drawStage(this.time);
      r.drawFighter(this.p2, this.time);
      r.drawFighter(this.p1, this.time);
      r.particles.draw(r.ctx);
      r.drawHud(this.p1, this.p2, this.round, this.timer, this.banner);
    } else if (this.screen === 'matchEnd') {
      const winner = this.p1.rounds >= ROUNDS_TO_WIN ? this.p1 : this.p2;
      const loser = winner === this.p1 ? this.p2 : this.p1;
      r.drawStage(this.time);
      r.drawFighter(loser, this.time);
      r.drawFighter(winner, this.time);
      r.particles.draw(r.ctx);
      r.drawMatchEnd(r.ctx, winner, loser, this.mode, this.time);
    }
  }
}
