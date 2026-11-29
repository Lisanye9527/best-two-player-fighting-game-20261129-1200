// render.js — everything the player sees, drawn on one canvas.
// The stage is a sunset arena with a crowd; fighters are code-drawn
// humanoids whose pose follows their state (guard, punch, kick, block,
// recoil, knocked out). Particles sell the hits: sparks on connect, dust
// on landing, a burst on KO. The HUD carries health, meter, round pips,
// the timer and the key hints, so a screenshot alone tells the whole
// story of the match.

export class Particles {
  constructor() {
    this.list = [];
  }

  burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.list.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 1,
        life: 14 + Math.floor(Math.random() * 12),
        max: 26,
        color,
        size: 2 + Math.random() * 4,
        spark: true,
      });
    }
  }

  dust(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        x: x + (Math.random() - 0.5) * 50,
        y: y - Math.random() * 6,
        vx: (Math.random() - 0.5) * 2,
        vy: -0.4 - Math.random() * 0.8,
        life: 18 + Math.floor(Math.random() * 10),
        max: 28,
        color: '#b8a88a',
        size: 3 + Math.random() * 4,
        spark: false,
      });
    }
  }

  update() {
    for (const p of this.list) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life--;
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(ctx) {
    for (const p of this.list) {
      const a = Math.max(0, p.life / p.max);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.spark) {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.fillRect(p.x - p.size, p.y - 1, p.size * 2, 2);
        ctx.fillRect(p.x - 1, p.y - p.size, 2, p.size * 2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shake = 0;
    this.particles = new Particles();
    this.time = 0;
  }

  addShake(amount) {
    this.shake = Math.max(this.shake, amount);
  }

  drawStage(time) {
    const ctx = this.ctx;
    this.time = time;
    ctx.save();
    if (this.shake > 0.3) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      this.shake *= 0.86;
    }
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#2b1a4e');
    sky.addColorStop(0.45, '#7c2d5e');
    sky.addColorStop(0.75, '#e2603f');
    sky.addColorStop(1, '#f7a13b');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, 1320, 660);
    // Low sun.
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(640, 430, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 122, 0.25)';
    ctx.beginPath();
    ctx.arc(640, 430, 92, 0, Math.PI * 2);
    ctx.fill();
    // Distant rooftops.
    ctx.fillStyle = '#3a2350';
    for (let i = 0; i < 9; i++) {
      const x = i * 150 - 20;
      const h = 90 + ((i * 37) % 70);
      ctx.fillRect(x, 560 - h, 130, h);
      ctx.beginPath();
      ctx.moveTo(x, 560 - h);
      ctx.lineTo(x + 65, 560 - h - 34);
      ctx.lineTo(x + 130, 560 - h);
      ctx.closePath();
      ctx.fill();
    }
    // Crowd silhouettes.
    ctx.fillStyle = '#241533';
    for (let i = 0; i < 46; i++) {
      const x = 20 + i * 28 + ((i * 13) % 11);
      const bob = Math.sin(time * 0.06 + i * 1.7) * 3;
      ctx.beginPath();
      ctx.arc(x, 528 + bob, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 10, 536 + bob, 20, 26);
    }
    // Arena wall and floor.
    ctx.fillStyle = '#4a2c5a';
    ctx.fillRect(-20, 556, 1320, 18);
    ctx.fillStyle = '#6b4a8f';
    ctx.fillRect(-20, 574, 1320, 6);
    const floor = ctx.createLinearGradient(0, 580, 0, 720);
    floor.addColorStop(0, '#8a6d4b');
    floor.addColorStop(1, '#5d4630');
    ctx.fillStyle = floor;
    ctx.fillRect(-20, 580, 1320, 160);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 8; i++) ctx.fillRect(-20, 600 + i * 16, 1320, 3);
    // Center emblem on the floor.
    ctx.strokeStyle = 'rgba(255, 210, 62, 0.5)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(640, 668, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(640, 610);
    ctx.lineTo(640, 726);
    ctx.stroke();
    // Torches at the edges, flame flicker.
    for (const x of [70, 1210]) {
      ctx.fillStyle = '#3a2a1a';
      ctx.fillRect(x - 4, 480, 8, 100);
      const fl = 16 + Math.sin(time * 0.3 + x) * 4;
      ctx.fillStyle = '#ff9d00';
      ctx.beginPath();
      ctx.ellipse(x, 468, 9, fl, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe27a';
      ctx.beginPath();
      ctx.ellipse(x, 472, 5, fl * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawFighter(f, time) {
    const ctx = this.ctx;
    const d = f.def;
    const h = d.height;
    const flash = f.flash > 0;
    const body = flash ? '#ffffff' : d.color;
    const dark = flash ? '#ffffff' : d.dark;
    const skin = flash ? '#ffffff' : d.skin;
    const accent = flash ? '#ffffff' : d.accent;

    ctx.save();
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, 624, d.width * 0.75, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (f.state === 'ko') {
      // Lying flat on the floor, head toward the side they fell from.
      ctx.translate(f.x, 622);
      ctx.rotate(f.facing * 0.06);
      ctx.fillStyle = dark;
      rr(ctx, -h * 0.55, -16, h * 1.05, 26, 10);
      ctx.fill();
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(-h * 0.58, -8, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-h * 0.58, -20);
      ctx.lineTo(-h * 0.58, 4);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    const bob = f.state === 'idle' ? Math.sin(time * 0.12 + (f.isP1 ? 0 : 2)) * 2 : 0;
    const lean = f.state === 'hit' ? -0.22 : f.state === 'block' ? 0.08 : 0;
    ctx.rotate(lean);

    // Legs.
    const hipY = -h * 0.44;
    const legSwing = f.state === 'walk' ? Math.sin(f.walkCycle * 2) * 12 : 0;
    const airTuck = f.state === 'jump' ? 14 : 0;
    ctx.strokeStyle = dark;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, hipY);
    ctx.lineTo(-8 + legSwing, -2 - airTuck);
    ctx.moveTo(0, hipY);
    ctx.lineTo(10 - legSwing, -2);
    ctx.stroke();
    // Heavy kick: front leg stretched out.
    if (f.attack && f.attack.kind === 'heavy' && f.attack.phase !== 'recovery') {
      ctx.strokeStyle = body;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(0, hipY);
      ctx.lineTo(d.width * 0.5 + f.attack.move.range * 0.85, -h * 0.42);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(d.width * 0.5 + f.attack.move.range * 0.85, -h * 0.42, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Torso.
    ctx.fillStyle = body;
    rr(ctx, -d.width * 0.42, -h * 0.86 + bob, d.width * 0.84, h * 0.46, 10);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-d.width * 0.42, -h * 0.52 + bob, d.width * 0.84, 5);
    // Head with headband.
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(4, -h * 0.94 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.fillRect(-8, -h * 0.94 + bob - 12, 26, 6);
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(11, -h * 0.94 + bob - 1, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Arms: guard by default, extended on a punch, crossed on a block.
    const armY = -h * 0.68 + bob;
    ctx.strokeStyle = skin;
    ctx.lineWidth = 9;
    if (f.state === 'block' || f.state === 'blockstun') {
      ctx.beginPath();
      ctx.moveTo(-4, armY);
      ctx.lineTo(22, armY - 16);
      ctx.moveTo(-4, armY + 8);
      ctx.lineTo(22, armY + 2);
      ctx.stroke();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, armY - 20);
      ctx.lineTo(22, armY + 10);
      ctx.stroke();
    } else if (f.attack && (f.attack.kind === 'light' || f.attack.kind === 'special')) {
      const ext = f.attack.phase === 'active' || f.attack.phase === 'startup'
        ? f.attack.move.range * 0.8
        : 20;
      ctx.beginPath();
      ctx.moveTo(0, armY);
      ctx.lineTo(d.width * 0.4 + ext, armY - 4);
      ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : d.accent;
      ctx.beginPath();
      ctx.arc(d.width * 0.4 + ext, armY - 4, 8, 0, Math.PI * 2);
      ctx.fill();
      if (f.attack.kind === 'special') {
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = d.accent;
        ctx.beginPath();
        ctx.arc(d.width * 0.4 + ext, armY - 4, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.moveTo(-2, armY + 10);
      ctx.lineTo(16, armY + 14);
      ctx.stroke();
    } else {
      const guard = f.state === 'hit' ? -6 : 0;
      ctx.beginPath();
      ctx.moveTo(0, armY);
      ctx.lineTo(20 + guard, armY - 8);
      ctx.moveTo(0, armY + 10);
      ctx.lineTo(18 + guard, armY + 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawHud(p1, p2, round, timer, banner) {
    const ctx = this.ctx;
    this.bar(ctx, 40, 26, 520, 26, p1.hp / p1.maxHp, p1.def.color, false, p1.def.name, 'P1');
    this.bar(ctx, 720, 26, 520, 26, p2.hp / p2.maxHp, p2.def.color, true, p2.def.name, 'P2');
    // Round pips flank the timer.
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < p1.rounds ? '#ffd23e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(584 - i * 24, 44, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < p2.rounds ? '#ffd23e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(696 + i * 24, 44, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Timer.
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(640, 44, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Math.max(0, Math.ceil(timer))), 640, 46);
    // Super meters sit under the names.
    this.meter(ctx, 40, 74, 300, 10, p1.meter, p1.def.accent, false);
    this.meter(ctx, 940, 74, 300, 10, p2.meter, p2.def.accent, true);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SUPER — H: ' + p1.def.special.name, 40, 100);
    ctx.textAlign = 'right';
    ctx.fillText('SUPER — P: ' + p2.def.special.name, 1240, 100);
    // Center banner (ROUND 1 / FIGHT! / K.O.).
    if (banner) {
      ctx.save();
      ctx.globalAlpha = banner.alpha;
      ctx.font = '900 84px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#1a1a2e';
      ctx.strokeText(banner.text, 640, 300);
      ctx.fillStyle = banner.color;
      ctx.fillText(banner.text, 640, 300);
      if (banner.sub) {
        ctx.font = 'bold 26px sans-serif';
        ctx.lineWidth = 6;
        ctx.strokeText(banner.sub, 640, 372);
        ctx.fillStyle = '#fff';
        ctx.fillText(banner.sub, 640, 372);
      }
      ctx.restore();
    }
    // Key hints along the bottom.
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    rr(ctx, 300, 686, 680, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#e8e8f0';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('P1  A/D move · W jump · S block · F light · G heavy · H special      P2  ←/→ move · ↑ jump · ↓ block · K light · L heavy · P special', 640, 703);
  }

  bar(ctx, x, y, w, h, frac, color, flip, name, tag) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    rr(ctx, x - 3, y - 3, w + 6, h + 6, 6);
    ctx.fill();
    ctx.fillStyle = '#3a0d0d';
    rr(ctx, x, y, w, h, 4);
    ctx.fill();
    const fw = Math.max(0, w * frac);
    ctx.fillStyle = frac < 0.25 ? '#ff3b30' : color;
    if (flip) {
      rr(ctx, x + w - fw, y, fw, h, 4);
    } else {
      rr(ctx, x, y, fw, h, 4);
    }
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText(tag + ' · ' + name, flip ? x + w : x, y + h + 14);
  }

  meter(ctx, x, y, w, h, value, color, flip) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    rr(ctx, x - 2, y - 2, w + 4, h + 4, 4);
    ctx.fill();
    ctx.fillStyle = '#22223a';
    rr(ctx, x, y, w, h, 3);
    ctx.fill();
    const fw = (w * value) / 100;
    ctx.fillStyle = value >= 100 ? '#ffd23e' : color;
    if (flip) rr(ctx, x + w - fw, y, fw, h, 3);
    else rr(ctx, x, y, fw, h, 3);
    ctx.fill();
    if (value >= 100) {
      ctx.fillStyle = '#1a1a2e';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('READY', x + w / 2, y + h / 2 + 0.5);
    }
  }

  drawButton(ctx, rect, label, sub, active) {
    ctx.fillStyle = active ? '#ffd23e' : 'rgba(20,16,40,0.85)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
    ctx.fill();
    ctx.strokeStyle = active ? '#fff' : '#ffd23e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = active ? '#1a1a2e' : '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 - (sub ? 10 : 0));
    if (sub) {
      ctx.font = '14px sans-serif';
      ctx.fillStyle = active ? '#1a1a2e' : '#c9c9d8';
      ctx.fillText(sub, rect.x + rect.w / 2, rect.y + rect.h / 2 + 16);
    }
  }

  drawTitle(ctx, time, hover) {
    this.drawStage(time);
    ctx.fillStyle = 'rgba(10,8,24,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 96px sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1a1a2e';
    ctx.strokeText('TWIN FIST', 640, 170);
    const grad = ctx.createLinearGradient(0, 110, 0, 230);
    grad.addColorStop(0, '#ffd23e');
    grad.addColorStop(1, '#ff7a1a');
    ctx.fillStyle = grad;
    ctx.fillText('TWIN FIST', 640, 170);
    ctx.font = '900 64px sans-serif';
    ctx.strokeText('ARENA', 640, 252);
    ctx.fillStyle = '#fff';
    ctx.fillText('ARENA', 640, 252);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('TWO FIGHTERS · ONE SCREEN · FIRST TO 2 ROUNDS', 640, 316);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#e8e8f0';
    ctx.fillText('P1: A/D move · W jump · S block · F light · G heavy · H special', 640, 352);
    ctx.fillText('P2: Arrow keys move · jump · block · K light · L heavy · P special', 640, 378);
    this.drawButton(ctx, { x: 440, y: 430, w: 400, h: 64 }, '2P VERSUS', 'two players, one keyboard', hover === 0);
    this.drawButton(ctx, { x: 440, y: 510, w: 400, h: 64 }, 'PRACTICE vs AI', 'one player against the computer', hover === 1);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#9a9ab0';
    ctx.fillText('Click a mode, or press 1 / 2 · M toggles sound', 640, 620);
  }

  drawSelect(ctx, roster, p1Pick, p2Pick, phase, time) {
    this.drawStage(time);
    ctx.fillStyle = 'rgba(10,8,24,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 48px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#1a1a2e';
    const title = phase === 0 ? 'PLAYER 1 — CHOOSE YOUR FIGHTER' : phase === 1 ? 'PLAYER 2 — CHOOSE YOUR FIGHTER' : 'READY?';
    ctx.strokeText(title, 640, 70);
    ctx.fillText(title, 640, 70);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#e8e8f0';
    ctx.fillText(phase === 0 ? 'P1: A/D to browse · F to confirm' : phase === 1 ? 'P2: ←/→ to browse · K to confirm' : 'Click FIGHT, or press Enter', 640, 112);
    const cardW = 260;
    const gap = 24;
    const totalW = roster.length * cardW + (roster.length - 1) * gap;
    roster.forEach((c, i) => {
      const x = 640 - totalW / 2 + i * (cardW + gap);
      const y = 150;
      const picked = (phase === 0 && p1Pick === i) || (phase === 1 && p2Pick === i);
      const chosen = phase === 2 && (p1Pick === i || p2Pick === i);
      ctx.fillStyle = 'rgba(20,16,40,0.92)';
      rr(ctx, x, y, cardW, 400, 16);
      ctx.fill();
      ctx.strokeStyle = picked ? '#ffd23e' : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = picked ? 4 : 2;
      ctx.stroke();
      if (picked) {
        ctx.fillStyle = c.color;
        rr(ctx, x, y, cardW, 14, 7);
        ctx.fill();
      }
      // Portrait: a big code-drawn bust of the fighter.
      ctx.save();
      ctx.translate(x + cardW / 2, y + 150);
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(0, -30, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.accent;
      ctx.fillRect(-46, -72, 92, 14);
      ctx.fillStyle = '#1a1a2e';
      ctx.beginPath();
      ctx.arc(18, -34, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.color;
      rr(ctx, -58, 24, 116, 110, 18);
      ctx.fill();
      ctx.fillStyle = c.accent;
      ctx.fillRect(-58, 74, 116, 10);
      ctx.restore();
      ctx.fillStyle = '#fff';
      ctx.font = '900 30px sans-serif';
      ctx.fillText(c.name.toUpperCase(), x + cardW / 2, y + 292);
      ctx.font = 'bold 17px sans-serif';
      ctx.fillStyle = c.accent;
      ctx.fillText(c.title, x + cardW / 2, y + 324);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#d8d8e4';
      ctx.fillText(c.tag, x + cardW / 2, y + 350);
      ctx.font = '13px sans-serif';
      ctx.fillStyle = '#bdbdd0';
      ctx.fillText(`HP ${c.hp} · Speed ${c.walk.toFixed(1)} · Reach ${c.heavy.range}`, x + cardW / 2, y + 374);
      if (chosen) {
        ctx.fillStyle = '#ffd23e';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(p1Pick === i ? '★ P1' : '★ P2', x + cardW / 2, y + 396);
      }
    });
    if (phase === 2) {
      this.drawButton(ctx, { x: 490, y: 580, w: 300, h: 60 }, 'FIGHT!', 'Enter or click', true);
    }
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#9a9ab0';
    ctx.fillText('Esc returns to the title screen', 640, 680);
  }

  drawMatchEnd(ctx, winner, loser, mode, time) {
    ctx.fillStyle = 'rgba(10,8,24,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 88px sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1a1a2e';
    ctx.strokeText(winner.def.name.toUpperCase() + ' WINS!', 640, 220);
    const grad = ctx.createLinearGradient(0, 170, 0, 270);
    grad.addColorStop(0, '#ffd23e');
    grad.addColorStop(1, winner.def.color);
    ctx.fillStyle = grad;
    ctx.fillText(winner.def.name.toUpperCase() + ' WINS!', 640, 220);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${winner.def.title} takes the match ${winner.rounds} — ${loser.rounds}`, 640, 300);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#e8e8f0';
    ctx.fillText(mode === 'ai' ? 'Practice mode — the computer will be waiting for a rematch.' : 'Two players, one screen. Run it back?', 640, 340);
    this.drawButton(ctx, { x: 440, y: 420, w: 400, h: 64 }, 'REMATCH  (R)', 'same fighters, fresh rounds', true);
    this.drawButton(ctx, { x: 440, y: 500, w: 400, h: 64 }, 'CHANGE FIGHTERS  (C)', 'back to character select', false);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#9a9ab0';
    ctx.fillText('Esc returns to the title screen', 640, 620);
  }
}
