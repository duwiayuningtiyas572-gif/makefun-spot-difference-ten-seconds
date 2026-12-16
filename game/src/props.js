// Procedural prop painting: every object in every room is drawn from shapes,
// with a dark outline, a highlight and (where it makes sense) a printed label
// or a countable row of dots, so RELABELLED changes are fair and readable.
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function disc(ctx, x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
}
const INK = 'rgba(38,26,18,0.85)';
function body(ctx, x, y, w, h, r, fill) {
  rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  rr(ctx, x + 3, y + 3, Math.max(4, w * 0.32), Math.max(4, h - 8), r);
  ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fill();
}
function tag(ctx, label, x, y, w) {
  if (!label) return;
  const tw = Math.max(30, Math.min(w + 14, label.length * 8.4 + 12));
  rr(ctx, x - tw / 2, y - 10, tw, 20, 5);
  ctx.fillStyle = '#fff8e7'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#33241a';
  ctx.font = `800 ${label.length > 7 ? 10.5 : 12.5}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 1);
}
function dots(ctx, count, x, y, colour) {
  for (let i = 0; i < count; i++) {
    disc(ctx, x + (i - (count - 1) / 2) * 11, y, 4, colour || '#fff8e7', INK);
  }
}

const PAINTERS = {
  clock(ctx, p, theme) {
    const [h, m] = p.clockOverride || theme.clock;
    disc(ctx, 0, 0, 36, '#fff8e7', INK);
    disc(ctx, 0, 0, 30, 'none', p.colour);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      disc(ctx, Math.sin(a) * 25, -Math.cos(a) * 25, i % 3 === 0 ? 3 : 1.8, '#33241a');
    }
    const ha = ((h % 12) + m / 60) / 12 * Math.PI * 2;
    const ma = m / 60 * Math.PI * 2;
    ctx.strokeStyle = '#33241a'; ctx.lineCap = 'round';
    ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(ha) * 16, -Math.cos(ha) * 16); ctx.stroke();
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.sin(ma) * 24, -Math.cos(ma) * 24); ctx.stroke();
    disc(ctx, 0, 0, 4, p.colour, INK);
    tag(ctx, `${h}:${String(m).padStart(2, '0')}`, 0, 46, 44);
  },
  sign(ctx, p) {
    body(ctx, -p.w / 2, -p.h / 2, p.w, p.h, 12, p.colour);
    rr(ctx, -p.w / 2 + 8, -p.h / 2 + 8, p.w - 16, p.h - 16, 8);
    ctx.strokeStyle = 'rgba(255,248,231,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.stroke(); ctx.setLineDash([]);
    const lum = parseInt(p.colour.slice(1), 16);
    const bright = ((lum >> 16) & 255) * 0.3 + ((lum >> 8) & 255) * 0.59 + (lum & 255) * 0.11;
    ctx.fillStyle = bright > 165 ? '#33241a' : '#fff8e7';
    let size = 24;
    ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
    while (ctx.measureText(p.label).width > p.w - 40 && size > 12) {
      size -= 1.5;
      ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.label, 0, 2);
    disc(ctx, -p.w / 2 + 16, 0, 4, '#fff8e7', INK);
    disc(ctx, p.w / 2 - 16, 0, 4, '#fff8e7', INK);
  },
  window(ctx, p, theme) {
    const w = p.w, h = p.h;
    ctx.save();
    ctx.beginPath();
    if (theme.win === 'round') ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
    else if (theme.win === 'arch') {
      ctx.moveTo(-w / 2, h / 2); ctx.lineTo(-w / 2, -h / 6);
      ctx.arc(0, -h / 6, w / 2, Math.PI, 0); ctx.lineTo(w / 2, h / 2); ctx.closePath();
    } else rr(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    sky.addColorStop(0, p.colour); sky.addColorStop(1, '#fff3c4');
    ctx.fillStyle = sky; ctx.fillRect(-w / 2, -h / 2, w, h);
    disc(ctx, -w / 4, -h / 4, 15, '#ffe66d', 'rgba(38,26,18,0.35)');
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy, s] of [[18, -26, 1], [38, -14, 0.7], [-6, 6, 0.8]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 20 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 13 * s, cy + 2, 14 * s, 7 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(46,90,60,0.75)';
    ctx.beginPath(); ctx.ellipse(-w / 3, h / 2 + 6, w / 1.6, 30, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w / 2.6, h / 2 + 10, w / 1.8, 34, 0, Math.PI, 0); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    if (theme.win === 'round') ctx.arc(0, 0, w / 2, 0, Math.PI * 2);
    else if (theme.win === 'arch') {
      ctx.moveTo(-w / 2, h / 2); ctx.lineTo(-w / 2, -h / 6);
      ctx.arc(0, -h / 6, w / 2, Math.PI, 0); ctx.lineTo(w / 2, h / 2); ctx.closePath();
    } else rr(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(0, -h / 2 + 4); ctx.lineTo(0, h / 2 - 4);
    ctx.moveTo(-w / 2 + 4, 0); ctx.lineTo(w / 2 - 4, 0); ctx.stroke();
  },
  lamp(ctx, p) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -16); ctx.stroke();
    const glow = ctx.createRadialGradient(0, 12, 4, 0, 12, 52);
    glow.addColorStop(0, 'rgba(255,214,102,0.55)'); glow.addColorStop(1, 'rgba(255,214,102,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 12, 52, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-30, 14); ctx.lineTo(-13, -18); ctx.lineTo(13, -18); ctx.lineTo(30, 14);
    ctx.closePath(); ctx.fillStyle = p.colour; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    disc(ctx, 0, 20, 10, '#ffe9a8', INK);
    dots(ctx, p.count, 0, -2, '#fff8e7');
  },
  poster(ctx, p) {
    body(ctx, -34, -46, 68, 92, 4, '#fff8e7');
    rr(ctx, -26, -38, 52, 44, 4); ctx.fillStyle = p.colour; ctx.fill();
    disc(ctx, 0, -16, 13, '#ffe66d', INK);
    ctx.fillStyle = '#33241a';
    ctx.font = '900 19px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.label, 0, 22);
    dots(ctx, p.count, 0, 38, p.colour);
  },
  jar(ctx, p) {
    body(ctx, -23, -26, 46, 58, 9, p.colour);
    body(ctx, -26, -38, 52, 15, 6, '#5e503f');
    disc(ctx, -9, 2, 8, 'rgba(255,255,255,0.45)');
    disc(ctx, 10, 14, 6, 'rgba(255,255,255,0.35)');
    tag(ctx, p.label, 0, 12, 52);
    dots(ctx, p.count, 0, 44, p.colour);
  },
  bottle(ctx, p) {
    body(ctx, -17, -14, 34, 48, 8, p.colour);
    body(ctx, -8, -38, 16, 28, 5, p.colour);
    body(ctx, -10, -46, 20, 11, 4, '#33241a');
    tag(ctx, p.label, 0, 12, 48);
  },
  cake(ctx, p) {
    body(ctx, -34, 6, 68, 26, 6, p.colour);
    body(ctx, -27, -16, 54, 24, 6, '#fff1d6');
    body(ctx, -19, -34, 38, 20, 6, p.colour);
    for (let i = 0; i < p.count; i++) {
      const x = (i - (p.count - 1) / 2) * 13;
      disc(ctx, x, -40, 5.5, '#e63946', INK);
      ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, -45); ctx.lineTo(x + 3, -52); ctx.stroke();
    }
    tag(ctx, p.label, 0, 20, 40);
  },
  bread(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 4, 36, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.colour; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,231,0.9)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const x of [-18, 0, 18]) {
      ctx.beginPath(); ctx.moveTo(x - 6, -12); ctx.lineTo(x + 6, -2); ctx.stroke();
    }
    tag(ctx, p.label, 0, 30, 48);
  },
  book(ctx, p) {
    body(ctx, -22, -36, 44, 72, 5, p.colour);
    rr(ctx, -22, -36, 10, 72, 5); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill();
    rr(ctx, -6, -26, 24, 34, 3); ctx.fillStyle = '#fff8e7'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#33241a'; ctx.font = '900 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const words = (p.label || 'BOOK').split(' ');
    words.forEach((w, i) => ctx.fillText(w, 6, -16 + i * 12));
    dots(ctx, p.count, 6, 24, '#fff8e7');
  },
  mug(ctx, p) {
    body(ctx, -24, -24, 44, 52, 7, p.colour);
    ctx.beginPath(); ctx.arc(28, 2, 15, -1.2, 1.2);
    ctx.strokeStyle = p.colour; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(28, 2, 15, -1.2, 1.2);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(90,90,90,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const x of [-10, 6]) {
      ctx.beginPath(); ctx.moveTo(x, -32);
      ctx.bezierCurveTo(x - 6, -42, x + 6, -46, x, -56); ctx.stroke();
    }
    tag(ctx, p.label, -2, 4, 48);
  },
  plant(ctx, p) {
    ctx.beginPath();
    ctx.moveTo(-24, 8); ctx.lineTo(24, 8); ctx.lineTo(17, 38); ctx.lineTo(-17, 38);
    ctx.closePath(); ctx.fillStyle = '#c1663e'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    body(ctx, -27, -2, 54, 13, 5, '#a8512f');
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      const len = 34 + (i % 3) * 9;
      ctx.save(); ctx.translate(0, -4); ctx.rotate(a + Math.PI / 2);
      ctx.beginPath(); ctx.ellipse(0, -len / 2, 8, len / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? p.colour : '#2d6a4f'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();
    }
    tag(ctx, p.label, 0, 24, 48);
  },
  flower(ctx, p) {
    PAINTERS.plant(ctx, { ...p, label: '' }, {});
    for (const [x, y] of [[-18, -38], [0, -50], [18, -38], [-9, -26], [11, -27]]) {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        disc(ctx, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 7, p.colour, INK);
      }
      disc(ctx, x, y, 5, '#ffe66d', INK);
    }
    tag(ctx, p.label, 0, 24, 48);
  },
  chair(ctx, p) {
    body(ctx, -30, -44, 60, 44, 12, p.colour);
    body(ctx, -34, -4, 68, 20, 8, p.colour);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const x of [-26, 26]) {
      ctx.beginPath(); ctx.moveTo(x, 14); ctx.lineTo(x - 4, 44); ctx.stroke();
    }
    dots(ctx, p.count, 0, -22, '#fff8e7');
    tag(ctx, p.label, 0, 6, 44);
  },
  table(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, -16, 52, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.colour; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -20, 40, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, 38); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-28, 44); ctx.lineTo(28, 44); ctx.stroke();
    tag(ctx, p.label, 0, -16, 56);
  },
  box(ctx, p) {
    body(ctx, -42, -30, 84, 66, 6, p.colour);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-42, -8); ctx.lineTo(42, -8);
    ctx.moveTo(0, -30); ctx.lineTo(0, 36); ctx.stroke();
    tag(ctx, p.label, 0, 14, 76);
    dots(ctx, p.count, 0, -19, '#fff8e7');
  },
  fish(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 19, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.colour; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, 0); ctx.lineTo(52, -20); ctx.lineTo(52, 20); ctx.closePath();
    ctx.fillStyle = p.colour; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-2, -18, 15, 8, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill(); ctx.stroke();
    disc(ctx, -20, -4, 5, '#fff', INK); disc(ctx, -21, -4, 2.4, '#1c1c1c');
    ctx.strokeStyle = 'rgba(38,26,18,0.6)'; ctx.lineWidth = 2.5;
    for (const x of [-6, 8]) {
      ctx.beginPath(); ctx.arc(x, 0, 13, -1.1, 1.1); ctx.stroke();
    }
    for (const [x, y, r] of [[-44, -18, 5], [-54, -30, 3.5], [-40, -34, 2.6]]) {
      disc(ctx, x, y, r, 'rgba(255,255,255,0.65)', 'rgba(38,26,18,0.4)');
    }
  },
  star(ctx, p) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 16 : 36;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = p.colour; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    disc(ctx, -6, -4, 3, '#33241a'); disc(ctx, 7, -4, 3, '#33241a');
    ctx.strokeStyle = '#33241a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 2, 8, 0.25, Math.PI - 0.25); ctx.stroke();
    tag(ctx, p.label, 0, 44, 52);
  },
  gear(ctx, p) {
    ctx.fillStyle = p.colour; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    for (let i = 0; i < p.count + 4; i++) {
      const a = (i / (p.count + 4)) * Math.PI * 2;
      ctx.save(); ctx.rotate(a);
      rr(ctx, -7, -40, 14, 18, 4); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    disc(ctx, 0, 0, 29, p.colour, INK);
    disc(ctx, 0, 0, 12, '#fff8e7', INK);
    disc(ctx, 0, 0, 4.5, '#33241a');
  },
  key(ctx, p) {
    ctx.strokeStyle = p.colour; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-16, -14, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-16, -14, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-16, -14, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = p.colour; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(30, 32); ctx.stroke();
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(18, 20); ctx.lineTo(30, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(28, 30); ctx.lineTo(40, 22); ctx.stroke();
  },
  umbrella(ctx, p) {
    ctx.beginPath(); ctx.arc(0, 6, 44, Math.PI, 0);
    for (let i = 0; i < 4; i++) {
      ctx.arc(33 - i * 22, 6, 11, 0, Math.PI, false);
    }
    ctx.closePath(); ctx.fillStyle = p.colour; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,231,0.75)'; ctx.lineWidth = 3;
    for (const x of [-22, 0, 22]) {
      ctx.beginPath(); ctx.moveTo(0, -38); ctx.quadraticCurveTo(x, -16, x * 1.7, 6); ctx.stroke();
    }
    ctx.strokeStyle = '#5e503f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, 34);
    ctx.arc(9, 34, 9, Math.PI, 0, true); ctx.stroke();
    tag(ctx, p.label, 0, -8, 48);
  },
  balloon(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, -16, 30, 36, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.colour; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-11, -30, 9, 15, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6, 19); ctx.lineTo(6, 19); ctx.lineTo(0, 28); ctx.closePath();
    ctx.fillStyle = p.colour; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 28);
    ctx.bezierCurveTo(-12, 40, 12, 48, 0, 62); ctx.stroke();
    dots(ctx, p.count, 0, -14, '#fff8e7');
  },
  ticket(ctx, p) {
    body(ctx, -42, -24, 84, 48, 8, p.colour);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(18, -24); ctx.lineTo(18, 24); ctx.stroke();
    ctx.setLineDash([]);
    disc(ctx, 18, -24, 7, 'rgba(0,0,0,0.18)');
    disc(ctx, 18, 24, 7, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = '#fff8e7'; ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.label || 'ADMIT', -13, 1);
    dots(ctx, p.count, 31, 0, '#fff8e7');
  },
  hat(ctx, p) {
    ctx.beginPath(); ctx.ellipse(0, 16, 46, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = p.colour; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 14, 27, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = p.colour; ctx.fill(); ctx.stroke();
    rr(ctx, -27, 2, 54, 12, 5); ctx.fillStyle = 'rgba(38,26,18,0.55)'; ctx.fill();
    dots(ctx, p.count, 0, 8, '#ffe66d');
  },
};

export function drawProp(ctx, prop, theme) {
  if (!prop.visible) {
    // A vanished thing leaves only its dust shadow: fair, but easy to walk past.
    ctx.save();
    ctx.translate(prop.x, prop.y + prop.h / 2 - 6);
    ctx.beginPath(); ctx.ellipse(0, 0, prop.w / 2.4, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(38,26,18,0.13)'; ctx.fill();
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(prop.x, prop.y);
  // soft ground shadow
  ctx.beginPath();
  ctx.ellipse(0, prop.h / 2 - 2, prop.w / 2.3, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(38,26,18,0.16)'; ctx.fill();
  ctx.rotate(prop.rot || 0);
  ctx.scale((prop.scale || 1) * (prop.flip || 1), prop.scale || 1);
  const paint = PAINTERS[prop.kind] || PAINTERS.box;
  paint(ctx, prop, theme);
  ctx.restore();
}
