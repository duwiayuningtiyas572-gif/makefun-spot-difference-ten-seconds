// Gold bursts on a locked cause, red puffs on a mistake, confetti at the end
// of a room. Pure canvas, pooled arrays, no assets.
const parts = [];
const GOLD = ['#ffd166', '#ffb703', '#fff3c4', '#f4a261'];
const RED = ['#ef476f', '#c9184a', '#ff8fa3'];

export function burst(x, y, kind, n) {
  const colours = kind === 'bad' ? RED : GOLD;
  const count = n || 26;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 190;
    parts.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      life: 0, ttl: 0.55 + Math.random() * 0.6,
      r: 2 + Math.random() * 4.5,
      colour: colours[i % colours.length],
      spin: Math.random() * Math.PI,
      rect: kind === 'confetti',
    });
  }
}
export function confettiRain(width) {
  for (let i = 0; i < 130; i++) {
    parts.push({
      x: Math.random() * width, y: -20 - Math.random() * 260,
      vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 130,
      life: 0, ttl: 2.4 + Math.random() * 1.4, r: 3 + Math.random() * 4,
      colour: GOLD.concat(RED, ['#06d6a0', '#4cc9f0'])[i % 9],
      spin: Math.random() * Math.PI, rect: true,
    });
  }
}
export function updateParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life += dt;
    if (p.life >= p.ttl) { parts.splice(i, 1); continue; }
    p.vy += (p.rect ? 130 : 340) * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.spin += dt * 7;
  }
}
export function drawParticles(ctx) {
  for (const p of parts) {
    const alpha = Math.max(0, 1 - p.life / p.ttl);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.spin);
    ctx.fillStyle = p.colour;
    if (p.rect) ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
    else { ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
export function clearParticles() { parts.length = 0; }
