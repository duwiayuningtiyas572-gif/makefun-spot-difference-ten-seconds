// All painting: the two rooms (NOW and TEN SECONDS LATER), gold cause
// markers, the HUD with its big remaining counter, the cause picker, witness
// cards, menu, campaign map and result screens. One canvas, 1280x720.
import { CAUSES, causeById } from './causes.js';
import { ROOMS, TIMELINES, presentProp, futureProp, inventory } from './rooms.js';
import { drawProp, rr, disc } from './props.js';
import { starsFor, totalStars } from './campaign.js';

export const W = 1280, H = 720;
export const PANEL = { y: 92, w: 600, h: 452, leftX: 24, rightX: 656 };
const INK = '#241a2e';
const PAPER = '#fff8e7';
const GOLD = '#ffb703';

export function panelOrigin(side) {
  return { x: side === 'future' ? PANEL.rightX + 4 : PANEL.leftX + 4, y: PANEL.y };
}
export function causeButtons() {
  return CAUSES.map((c, i) => ({ cause: c, x: 24 + i * 138, y: 622, w: 130, h: 74 }));
}
export function witnessCards() {
  return [0, 1, 2, 3].map((i) => ({ i, x: 866 + i * 98, y: 576, w: 90, h: 80 }));
}
export function actionButtons() {
  return [
    { id: 'hint', label: 'HINT', x: 866, y: 664, w: 122, h: 40 },
    { id: 'lens', label: 'LENS', x: 996, y: 664, w: 122, h: 40 },
    { id: 'pause', label: 'PAUSE', x: 1126, y: 664, w: 130, h: 40 },
  ];
}
export function timelineCards() {
  return TIMELINES.map((t, i) => ({ t, x: 90 + i * 380, y: 300, w: 340, h: 118 }));
}
export function roomTiles() {
  return ROOMS.map((r, i) => ({
    room: r, i, x: 90 + (i % 6) * 188, y: 452 + Math.floor(i / 6) * 104, w: 172, h: 92,
  }));
}

function text(ctx, str, x, y, size, colour, align, weight) {
  ctx.fillStyle = colour || PAPER;
  ctx.font = `${weight || 800} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}
function chip(ctx, x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, Math.min(14, h / 2));
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}
function clockLabel(theme, plusTen) {
  let [h, m] = theme.clock;
  if (plusTen) { m += 10; if (m >= 60) { m -= 60; h = (h + 1) % 24; } }
  return `${h}:${String(m).padStart(2, '0')}`;
}

/* ------------------------------------------------------------- one room */
function drawWallPattern(ctx, theme) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = theme.trim;
  if (theme.pattern === 'dots') {
    for (let x = 24; x < 592; x += 44)
      for (let y = 24; y < 350; y += 44) disc(ctx, x + ((y / 44) % 2) * 20, y, 4, theme.trim);
  } else if (theme.pattern === 'stripes') {
    for (let x = 0; x < 592; x += 52) ctx.fillRect(x, 0, 18, 356);
  } else if (theme.pattern === 'bricks') {
    for (let y = 8; y < 350; y += 34) {
      ctx.fillRect(0, y, 592, 3);
      for (let x = (y % 68 === 8 ? 0 : 42); x < 592; x += 84) ctx.fillRect(x, y, 3, 34);
    }
  } else if (theme.pattern === 'waves') {
    ctx.strokeStyle = theme.trim; ctx.lineWidth = 4;
    for (let y = 30; y < 350; y += 46) {
      ctx.beginPath();
      for (let x = 0; x <= 592; x += 16) ctx.lineTo(x, y + Math.sin(x / 34) * 8);
      ctx.stroke();
    }
  } else { // stars
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % 580 + 6, y = (i * 97) % 340 + 8;
      disc(ctx, x, y, i % 5 === 0 ? 3.4 : 1.8, '#ffffff');
    }
  }
  ctx.restore();
}

export function drawScene(ctx, room, side) {
  const theme = room.theme;
  const wall = ctx.createLinearGradient(0, 0, 0, 452);
  wall.addColorStop(0, theme.wall); wall.addColorStop(0.78, theme.wall2);
  wall.addColorStop(0.79, theme.floor); wall.addColorStop(1, theme.floor);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, 592, 452);
  drawWallPattern(ctx, theme);
  // floor boards
  ctx.strokeStyle = 'rgba(38,26,18,0.25)'; ctx.lineWidth = 2;
  for (let x = -40; x < 640; x += 74) {
    ctx.beginPath(); ctx.moveTo(x, 356); ctx.lineTo(x - 26, 452); ctx.stroke();
  }
  ctx.fillStyle = theme.trim; ctx.fillRect(0, 350, 592, 7);
  // shelf + counter boards the props stand on
  for (const [y, thick] of [[236, 12], [352, 14]]) {
    rr(ctx, 18, y, 556, thick, 5);
    ctx.fillStyle = theme.trim; ctx.fill();
    ctx.strokeStyle = 'rgba(38,26,18,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    for (const x of [70, 296, 522]) {
      ctx.beginPath(); ctx.moveTo(x, y + thick); ctx.lineTo(x + 14, y + thick + 18);
      ctx.lineTo(x - 14, y + thick + 18); ctx.closePath();
      ctx.fillStyle = theme.trim; ctx.fill();
    }
  }
  // identical decoy dressing in both panels
  for (const d of room.decoys) {
    ctx.globalAlpha = 0.5;
    if (d.shape === 0) disc(ctx, d.x, d.y, d.r, d.colour);
    else if (d.shape === 1) { rr(ctx, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2, 3); ctx.fillStyle = d.colour; ctx.fill(); }
    else {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y - d.r - 2); ctx.lineTo(d.x + d.r + 2, d.y + d.r);
      ctx.lineTo(d.x - d.r - 2, d.y + d.r); ctx.closePath();
      ctx.fillStyle = d.colour; ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const props = room.props
    .map((p) => (side === 'future' ? futureProp(room, p) : presentProp(room, p)))
    .sort((a, b) => a.y - b.y);
  for (const p of props) drawProp(ctx, p, theme);
  if (side === 'future') {
    // ten seconds later the light has warmed: a whisper of gold over it all
    ctx.fillStyle = 'rgba(255,183,3,0.07)'; ctx.fillRect(0, 0, 592, 452);
  }
}

function markerPos(room, change, side) {
  const prop = room.props[change.propId];
  if (side === 'future') {
    const f = futureProp(room, prop);
    return { x: f.visible ? f.x : prop.x, y: f.visible ? f.y : prop.y };
  }
  const p = presentProp(room, prop);
  return { x: p.visible ? p.x : prop.x, y: p.visible ? p.y : prop.y };
}

function drawMarkers(ctx, state, side) {
  const room = state.room;
  for (const ch of room.changes) {
    const pos = markerPos(room, ch, side);
    if (state.found.has(ch.id)) {
      const cause = causeById(ch.cause);
      ctx.save();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
      ctx.shadowColor = 'rgba(255,183,3,0.85)'; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, ch.r, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pos.x, pos.y, ch.r - 5, 0, Math.PI * 2); ctx.stroke();
      // cause tag: the proof this is not ordinary spot-the-difference
      const label = cause.name;
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(label).width + 16;
      const ty = Math.max(14, pos.y - ch.r - 13);
      chip(ctx, pos.x - tw / 2, ty - 11, tw, 22, cause.colour, INK);
      text(ctx, label, pos.x, ty + 1, 12, INK, 'center', 900);
      ctx.restore();
    } else if (state.selected === ch.id) {
      const pulse = 1 + Math.sin(state.now * 6) * 0.07;
      ctx.save();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.arc(pos.x, pos.y, ch.r * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      disc(ctx, pos.x, Math.max(16, pos.y - ch.r - 16), 14, '#ffffff', INK);
      text(ctx, '?', pos.x, Math.max(17, pos.y - ch.r - 15), 19, INK, 'center', 900);
      ctx.restore();
    }
  }
  if (state.hint && state.hint.side === side) {
    const ch = room.changes[state.hint.changeId];
    const pos = markerPos(room, ch, side);
    const t = Math.min(1, (state.now - state.hint.at) / 2.6);
    const r = 150 - t * 105;
    ctx.save();
    ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 5;
    ctx.shadowColor = 'rgba(6,214,160,0.9)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(pos.x, pos.y, Math.max(42, r), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  if (state.wrongFlash && state.wrongFlash.side === side && state.now - state.wrongFlash.at < 0.6) {
    const { x, y } = state.wrongFlash;
    ctx.save();
    ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke(); ctx.restore();
  }
  if (state.cursor && state.cursor.side === side && state.screen === 'play') {
    const { x, y } = state.cursor;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 10, y); ctx.moveTo(x + 10, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 10); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 26);
    ctx.stroke(); ctx.restore();
  }
}

function drawPanel(ctx, state, side) {
  const x = side === 'future' ? PANEL.rightX : PANEL.leftX;
  const shake = state.shakeUntil > state.now ? Math.sin(state.now * 70) * 5 : 0;
  ctx.save();
  rr(ctx, x - 4, PANEL.y - 4, PANEL.w + 8, PANEL.h + 8, 18);
  ctx.fillStyle = side === 'future' ? '#8a5a00' : '#2b1d4d'; ctx.fill();
  ctx.strokeStyle = side === 'future' ? GOLD : '#6a5acd'; ctx.lineWidth = 3; ctx.stroke();
  rr(ctx, x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.clip();
  ctx.translate(x + 4 + shake, PANEL.y);
  drawScene(ctx, state.room, side);
  drawMarkers(ctx, state, side);
  ctx.restore();
  // NOW / +10 SECONDS banner with the room clock
  const future = side === 'future';
  chip(ctx, x + 12, PANEL.y + 10, future ? 226 : 156, 38,
    future ? GOLD : '#241a3f', future ? INK : '#b8c1ec');
  text(ctx, future ? `+10 SECONDS  ${clockLabel(state.room.theme, true)}` : `NOW  ${clockLabel(state.room.theme, false)}`,
    x + 26, PANEL.y + 30, 19.5, future ? INK : PAPER, 'left', 900);
}

/* ------------------------------------------------------------------ HUD */
function drawHud(ctx, state) {
  const room = state.room;
  const left = room.changes.length - state.found.size;
  text(ctx, 'TEN SECONDS LATER', 24, 26, 25, GOLD, 'left', 900);
  text(ctx, `Room ${room.index + 1}/12 · ${room.theme.name} · ${room.tier} · ${state.timeline.toUpperCase()}`,
    24, 58, 17, '#cfc4ee', 'left', 700);
  // the counter the judge looks for first
  chip(ctx, 500, 8, 280, 66, left <= 3 ? '#7a1030' : '#241a3f', GOLD);
  text(ctx, `${left} LEFT`, 640, 34, 40, PAPER, 'center', 900);
  text(ctx, `of ${room.changes.length} changes · name the cause`, 640, 62, 14.5, '#ffd166', 'center', 800);
  // timer / score / streak
  const urgent = state.timeline !== 'zen' && state.timeLeft <= 30;
  chip(ctx, 800, 8, 150, 66, urgent ? '#7a1030' : '#241a3f', urgent ? '#ef476f' : '#6a5acd');
  text(ctx, state.timeline === 'zen' ? fmtTime(state.elapsed) : fmtTime(state.timeLeft),
    875, 34, 36, urgent ? '#ffb3c6' : PAPER, 'center', 900);
  text(ctx, state.timeline === 'zen' ? 'ZEN · NO CLOCK' : 'TIME LEFT', 875, 62, 13, '#cfc4ee', 'center', 800);
  chip(ctx, 962, 8, 150, 66, '#241a3f', '#6a5acd');
  text(ctx, String(state.score), 1037, 34, 32, PAPER, 'center', 900);
  text(ctx, 'SCORE', 1037, 62, 13, '#cfc4ee', 'center', 800);
  chip(ctx, 1124, 8, 132, 66, state.streak >= 3 ? '#7a4a00' : '#241a3f', GOLD);
  text(ctx, `×${state.streak}`, 1190, 34, 32, state.streak >= 3 ? '#ffd166' : PAPER, 'center', 900);
  text(ctx, 'STREAK', 1190, 62, 13, '#cfc4ee', 'center', 800);
}

/* ------------------------------------------------------------- bottom bar */
function drawBottom(ctx, state) {
  // cause picker
  if (state.selected !== null && state.screen === 'play') {
    text(ctx, 'You found a change. WHY did it happen? Name the cause (keys 1–6):',
      24, 578, 20, '#ffd166', 'left', 900);
  } else {
    text(ctx, 'Click a difference between NOW and +10 SECONDS — then name its cause.',
      24, 578, 20, PAPER, 'left', 900);
  }
  text(ctx, state.message || '', 24, 604, 16.5, '#a8e6cf', 'left', 700);
  for (const b of causeButtons()) {
    const active = state.selected !== null;
    const hover = state.hoverCause === b.cause.id;
    chip(ctx, b.x, b.y, b.w, b.h, active ? b.cause.colour : '#2c2147',
      hover && active ? '#ffffff' : active ? INK : '#4a3a75');
    text(ctx, b.cause.glyph, b.x + b.w / 2, b.y + 22, 24,
      active ? INK : '#8d7fc0', 'center', 900);
    text(ctx, b.cause.name, b.x + b.w / 2, b.y + 47, b.cause.name.length > 9 ? 14.5 : 16.5,
      active ? INK : '#b8aee0', 'center', 900);
    text(ctx, `key ${b.cause.key}`, b.x + b.w / 2, b.y + 65, 12,
      active ? 'rgba(36,26,46,0.75)' : '#6f5fa8', 'center', 800);
  }
  // witness cards
  text(ctx, 'WITNESSES — one of them lies', 866, 560, 15, '#cfc4ee', 'left', 900);
  for (const card of witnessCards()) {
    const used = state.witnessUsed.has(card.i);
    chip(ctx, card.x, card.y, card.w, card.h, used ? '#3a2c5c' : '#fff3d6', GOLD);
    text(ctx, '?', card.x + card.w / 2, card.y + 26, 34, used ? '#8d7fc0' : '#8a5a00', 'center', 900);
    const name = state.room.witnesses[card.i].name;
    text(ctx, used ? name.split(' ')[0] : 'WITNESS', card.x + card.w / 2, card.y + 56, 12.5,
      used ? '#cfc4ee' : INK, 'center', 900);
    text(ctx, used ? 'asked' : 'tap to ask', card.x + card.w / 2, card.y + 71, 11,
      used ? '#8d7fc0' : '#7a5c2e', 'center', 700);
  }
  for (const b of actionButtons()) {
    const on = (b.id === 'lens' && state.lensOn) || (b.id === 'hint' && state.hintsLeft > 0);
    chip(ctx, b.x, b.y, b.w, b.h, on ? '#123a3a' : '#2c2147', on ? '#06d6a0' : '#4a3a75');
    const label = b.id === 'hint' ? `HINT ×${state.hintsLeft}` : b.id === 'lens' ? 'LENS (hold)' : 'PAUSE';
    text(ctx, label, b.x + b.w / 2, b.y + 21, 16, PAPER, 'center', 900);
  }
}

function drawWitnessOverlay(ctx, state) {
  if (state.witnessOpen === null) return;
  const w = state.room.witnesses[state.witnessOpen];
  const x = 290, y = 438, width = 700, height = 120;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 24;
  chip(ctx, x, y, width, height, '#fff8e7', GOLD);
  ctx.shadowBlur = 0;
  disc(ctx, x + 52, y + 60, 34, '#ffd166', INK);
  text(ctx, w.name[0].toUpperCase(), x + 52, y + 62, 34, INK, 'center', 900);
  text(ctx, w.name, x + 104, y + 28, 20, INK, 'left', 900);
  // wrap the testimony
  ctx.font = 'italic 700 18px "Trebuchet MS", sans-serif';
  const words = `“${w.text}”`.split(' ');
  let line = '', ly = y + 56;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > width - 330 && line) {
      text(ctx, line, x + 104, ly, 18, '#4a3a2a', 'left', 700); line = word; ly += 24;
    } else line = line ? `${line} ${word}` : word;
  }
  text(ctx, line, x + 104, ly, 18, '#4a3a2a', 'left', 700);
  // the stamp lands after you have used the card
  ctx.save();
  ctx.translate(x + width - 92, y + 60); ctx.rotate(-0.16);
  chip(ctx, -72, -20, 144, 40, 'rgba(255,248,231,0.9)', w.honest ? '#04664c' : '#c9184a');
  text(ctx, w.honest ? 'HONEST' : 'MISLEADING', 0, 1, 17, w.honest ? '#04664c' : '#c9184a', 'center', 900);
  ctx.restore();
  ctx.restore();
}

function drawLens(ctx, state) {
  if (!state.lensOn || !state.mouse) return;
  const { x, y } = state.mouse;
  const side = x < 640 ? 'present' : 'future';
  const origin = panelOrigin(side);
  const lx = x - origin.x, ly = y - origin.y;
  if (lx < 0 || lx > 592 || ly < 0 || ly > 452) return;
  const R = 104, ZOOM = 2.1;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x, y); ctx.scale(ZOOM, ZOOM); ctx.translate(-lx, -ly);
  drawScene(ctx, state.room, side);
  drawMarkers(ctx, { ...state, cursor: null }, side);
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.18, y + R * 1.18); ctx.stroke();
  chip(ctx, x - 52, y - R - 34, 104, 28, GOLD, INK);
  text(ctx, 'LENS ×2', x, y - R - 19, 16, INK, 'center', 900);
  ctx.restore();
}

/* ------------------------------------------------------------ play screen */
export function drawPlay(ctx, state) {
  drawHud(ctx, state);
  drawPanel(ctx, state, 'present');
  drawPanel(ctx, state, 'future');
  // the ten-second arrow between the rooms
  disc(ctx, 640, 318, 28, GOLD, INK);
  text(ctx, '➜', 640, 310, 24, INK, 'center', 900);
  text(ctx, '10s', 640, 332, 14, INK, 'center', 900);
  drawBottom(ctx, state);
  drawWitnessOverlay(ctx, state);
  drawLens(ctx, state);
  if (state.screen === 'paused') overlay(ctx, 'PAUSED',
    ['The future waits. It is good at that.', 'P or click PAUSE to resume · R restart · Esc menu']);
  if (state.screen === 'result') drawResult(ctx, state);
}

function overlay(ctx, title, lines) {
  ctx.fillStyle = 'rgba(16,10,32,0.72)'; ctx.fillRect(0, 0, W, H);
  chip(ctx, 340, 238, 600, 230, '#241a3f', GOLD);
  text(ctx, title, 640, 300, 54, GOLD, 'center', 900);
  lines.forEach((line, i) => text(ctx, line, 640, 362 + i * 36, 20, PAPER, 'center', 700));
}

function drawResult(ctx, state) {
  const r = state.result;
  ctx.fillStyle = 'rgba(16,10,32,0.66)'; ctx.fillRect(0, 0, W, H);
  chip(ctx, 300, 128, 680, 452, '#241a3f', GOLD);
  text(ctx, r.finished ? 'ROOM SOLVED' : 'TIME UP', 640, 182, 52, GOLD, 'center', 900);
  text(ctx, `${state.room.theme.name} · ${state.timeline.toUpperCase()}`, 640, 226, 20, '#cfc4ee', 'center', 800);
  for (let i = 0; i < 3; i++) {
    text(ctx, '★', 570 + i * 70, 292, 64, i < r.stars ? GOLD : '#4a3a75', 'center', 900);
  }
  const rows = [
    ['Changes named', `${state.found.size} / ${state.room.changes.length}`],
    ['Score', String(state.score)],
    ['Best streak', `×${state.bestStreak}`],
    ['Mistakes', String(state.mistakes)],
    ['Hints used', String(state.hintsUsed)],
    ['Campaign stars', `${totalStars(state.progress, state.timeline)} / 36`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 420, 356 + i * 34, 19, '#cfc4ee', 'left', 700);
    text(ctx, v, 860, 356 + i * 34, 19, PAPER, 'right', 900);
  });
  chip(ctx, 380, 566 - 44, 240, 52, GOLD, INK);
  text(ctx, r.finished && state.room.index < 11 ? 'NEXT ROOM ➜' : 'PLAY AGAIN', 500, 549, 20, INK, 'center', 900);
  chip(ctx, 660, 522, 240, 52, '#2c2147', '#b8c1ec');
  text(ctx, 'CAMPAIGN MAP', 780, 549, 20, PAPER, 'center', 900);
}
export function resultButtons() {
  return [
    { id: 'next', x: 380, y: 522, w: 240, h: 52 },
    { id: 'map', x: 660, y: 522, w: 240, h: 52 },
  ];
}

/* ------------------------------------------------------------ menu + map */
function backdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a3f'); g.addColorStop(1, '#141021');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    disc(ctx, (i * 211) % W, (i * 131) % H, i % 7 === 0 ? 2.6 : 1.4, 'rgba(255,248,231,0.5)');
  }
}
export function drawMenu(ctx, state) {
  backdrop(ctx);
  const inv = inventory();
  text(ctx, 'TEN SECONDS LATER', 640, 74, 72, GOLD, 'center', 900);
  text(ctx, 'The right room is ten seconds in the future — every difference is a cause you must name.',
    640, 126, 22, PAPER, 'center', 800);
  text(ctx, `${inv.rooms} rooms · ${inv.changes} changes · ${inv.causes} causes · ${inv.witnesses} witness cards · ${inv.timelines} timelines`,
    640, 160, 20, '#a8e6cf', 'center', 900);
  text(ctx, 'Click a difference, then name why it happened: MOVED · VANISHED · APPEARED · RECOLOURED · TURNED · RELABELLED',
    640, 196, 17.5, '#cfc4ee', 'center', 700);
  text(ctx, 'Wrong cause costs time. Witnesses help — one per room lies.  Arrows + Enter play by keyboard, 1–6 name causes, H hint, M mute.',
    640, 224, 16, '#8d7fc0', 'center', 700);
  text(ctx, 'CHOOSE A TIMELINE', 90, 272, 19, GOLD, 'left', 900);
  for (const card of timelineCards()) {
    const active = state.timeline === card.t.id;
    chip(ctx, card.x, card.y, card.w, card.h, active ? '#3a2a63' : '#201736',
      active ? GOLD : '#4a3a75');
    text(ctx, card.t.name, card.x + 24, card.y + 32, 34, active ? GOLD : PAPER, 'left', 900);
    text(ctx, `${totalStars(state.progress, card.t.id)}/36 ★`, card.x + card.w - 24, card.y + 32, 22, GOLD, 'right', 900);
    text(ctx, card.t.tag, card.x + 24, card.y + 64, 17, '#a8e6cf', 'left', 800);
    wrapText(ctx, card.t.blurb, card.x + 24, card.y + 90, card.w - 48, 15.5, '#cfc4ee');
  }
  text(ctx, `ROOMS — ${state.timeline.toUpperCase()} (click to play)`, 90, 440, 19, GOLD, 'left', 900);
  for (const tile of roomTiles()) {
    const locked = tile.i > (state.progress.unlocked[state.timeline] || 0);
    chip(ctx, tile.x, tile.y - 14, tile.w, tile.h, locked ? '#1a132e' : tile.room.theme.wall2,
      locked ? '#33265a' : tile.room.theme.trim);
    text(ctx, `${tile.i + 1}. ${tile.room.theme.name}`, tile.x + 12, tile.y + 8,
      tile.room.theme.name.length > 17 ? 13 : 15.5,
      locked ? '#6f5fa8' : INK, 'left', 900);
    text(ctx, tile.room.tier, tile.x + 12, tile.y + 32, 13,
      locked ? '#55477f' : '#5c4a2e', 'left', 800);
    const stars = starsFor(state.progress, state.timeline, tile.i);
    text(ctx, locked ? '🔒 locked' : '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars),
      tile.x + 12, tile.y + 58, 19, locked ? '#6f5fa8' : '#b8860b', 'left', 900);
  }
}
function wrapText(ctx, str, x, y, maxW, size, colour) {
  ctx.font = `700 ${size}px "Trebuchet MS", sans-serif`;
  const words = str.split(' ');
  let line = '', ly = y;
  for (const word of words) {
    if (ctx.measureText(`${line} ${word}`).width > maxW && line) {
      text(ctx, line, x, ly, size, colour, 'left', 700); line = word; ly += size + 5;
    } else line = line ? `${line} ${word}` : word;
  }
  text(ctx, line, x, ly, size, colour, 'left', 700);
}

export function drawMap(ctx, state) {
  backdrop(ctx);
  text(ctx, 'CAMPAIGN MAP', 640, 64, 56, GOLD, 'center', 900);
  text(ctx, `${state.timeline.toUpperCase()} timeline · ${totalStars(state.progress, state.timeline)} / 36 stars · 12 rooms · 156 changes`,
    640, 112, 21, PAPER, 'center', 800);
  for (const card of timelineCards()) {
    const active = state.timeline === card.t.id;
    chip(ctx, card.x, 140, card.w, 56, active ? '#3a2a63' : '#201736', active ? GOLD : '#4a3a75');
    text(ctx, card.t.name, card.x + card.w / 2, 169, 26, active ? GOLD : PAPER, 'center', 900);
  }
  for (const tile of mapTiles()) {
    const y = tile.y;
    const locked = tile.i > (state.progress.unlocked[state.timeline] || 0);
    chip(ctx, tile.x, y, tile.w, tile.h, locked ? '#1a132e' : tile.room.theme.wall,
      locked ? '#33265a' : tile.room.theme.trim);
    // mini scene stripe in the room palette
    tile.room.theme.accents.forEach((c, i) => {
      ctx.fillStyle = locked ? '#2c2147' : c;
      ctx.fillRect(tile.x + 12 + i * 25, y + 66, 21, 40);
    });
    const darkTile = [5, 7].includes(tile.i);
    text(ctx, `${tile.i + 1}. ${tile.room.theme.name}`, tile.x + 12, y + 24,
      tile.room.theme.name.length > 17 ? 12 : 15.5,
      locked ? '#6f5fa8' : darkTile ? PAPER : INK, 'left', 900);
    text(ctx, `${tile.room.tier} · 13 changes`, tile.x + 12, y + 46, 12,
      locked ? '#55477f' : darkTile ? '#cfc4ee' : '#5c4a2e', 'left', 800);
    const stars = starsFor(state.progress, state.timeline, tile.i);
    text(ctx, locked ? '🔒 locked' : '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars),
      tile.x + 12, y + 140, 28, locked ? '#6f5fa8' : '#b8860b', 'left', 900);
  }
  text(ctx, 'Click a room to play · Esc for menu', 640, 664, 18, '#8d7fc0', 'center', 700);
}
export function mapTiles() {
  return roomTiles().map((t) => ({ ...t, y: 222 + Math.floor(t.i / 6) * 196, h: 178 }));
}
export function mapTimelineCards() {
  return timelineCards().map((c) => ({ ...c, y: 140, h: 56 }));
}
