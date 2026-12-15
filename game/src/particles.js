// particles.js — confetti sparks on a find, a red cross on a miss, sonar rings
// for hints and the Echo Lens. Pure canvas, pooled by simply letting them die.

const TAU = Math.PI * 2;
export class Particles {
  constructor() { this.list = []; this.rings = []; this.crosses = []; }

  burst(x, y, colours = ['#ffd23f', '#e56b8c', '#2fa8c9', '#57a047', '#ff8c42']) {
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * TAU, sp = 60 + Math.random() * 240;
      this.list.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
        life: 0, ttl: 0.55 + Math.random() * 0.5,
        r: 2.4 + Math.random() * 3.6, colour: colours[i % colours.length],
        spin: Math.random() * TAU,
      });
    }
  }

  ring(x, y, colour = '#e56b8c', maxR = 64) {
    this.rings.push({ x, y, colour, maxR, life: 0, ttl: 0.9 });
  }

  cross(x, y) { this.crosses.push({ x, y, life: 0, ttl: 0.75 }); }

  update(dt) {
    for (const p of this.list) {
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += 520 * dt; p.vx *= 0.985; p.spin += dt * 9;
    }
    this.list = this.list.filter((p) => p.life < p.ttl);
    for (const r of this.rings) r.life += dt;
    this.rings = this.rings.filter((r) => r.life < r.ttl);
    for (const c of this.crosses) c.life += dt;
    this.crosses = this.crosses.filter((c) => c.life < c.ttl);
  }

  draw(c) {
    for (const r of this.rings) {
      const k = r.life / r.ttl;
      c.beginPath(); c.arc(r.x, r.y, 8 + (r.maxR - 8) * k, 0, TAU);
      c.strokeStyle = r.colour; c.globalAlpha = (1 - k) * 0.9;
      c.lineWidth = 4 - k * 2.4; c.stroke(); c.globalAlpha = 1;
    }
    for (const p of this.list) {
      const k = 1 - p.life / p.ttl;
      c.save(); c.translate(p.x, p.y); c.rotate(p.spin);
      c.globalAlpha = Math.min(1, k * 1.6); c.fillStyle = p.colour;
      c.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
      c.restore();
    }
    c.globalAlpha = 1;
    for (const x of this.crosses) {
      const k = x.life / x.ttl, s = 15 + k * 7;
      c.strokeStyle = '#d7263d'; c.lineWidth = 6; c.lineCap = 'round';
      c.globalAlpha = 1 - k * 0.55;
      c.beginPath();
      c.moveTo(x.x - s, x.y - s); c.lineTo(x.x + s, x.y + s);
      c.moveTo(x.x + s, x.y - s); c.lineTo(x.x - s, x.y + s);
      c.stroke(); c.globalAlpha = 1;
    }
  }
}
