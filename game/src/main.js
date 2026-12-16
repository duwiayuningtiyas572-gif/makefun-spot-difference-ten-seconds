// TEN SECONDS LATER — game state and rules.
// The right room is ten seconds in the future, so every difference is a
// cause you must name: click the change, then say WHY it happened.
import { CAUSES, causeById, causeSentence } from './causes.js';
import { ROOMS } from './rooms.js';
import {
  W, H, PANEL, panelOrigin, causeButtons, witnessCards, actionButtons,
  timelineCards, roomTiles, mapTiles, mapTimelineCards, resultButtons,
  drawPlay, drawMenu, drawMap,
} from './renderer.js';
import { attachInput, inside } from './input.js';
import { sfx } from './audio.js';
import { burst, confettiRain, updateParticles, drawParticles, clearParticles } from './particles.js';
import { loadProgress, saveProgress, recordResult, awardStars } from './campaign.js';
import { stageShot, runColdPlay } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'menu', // menu | play | paused | result | map
  timeline: 'story',
  room: ROOMS[0],
  found: new Set(),
  selected: null,
  score: 0, streak: 0, bestStreak: 0, mistakes: 0,
  hintsLeft: 3, hintsUsed: 0, hint: null,
  timeLeft: 300, timeTotal: 300, elapsed: 0,
  message: '', mouse: null, hoverCause: null,
  cursor: { side: 'present', x: 296, y: 226 },
  lensOn: false, lensHeld: false,
  witnessOpen: null, witnessUsed: new Set(),
  wrongFlash: null, shakeUntil: 0, now: 0,
  result: null, progress: loadProgress(), shotMode: false,
  lastTickSecond: -1,
};
if (state.progress.muted) sfx.toggleMute();

function roomSeconds(room, timeline) {
  if (timeline === 'timed') return room.timedSeconds;
  if (timeline === 'zen') return Infinity;
  return room.storySeconds;
}

function startRoom(index, timeline) {
  state.timeline = timeline || state.timeline;
  state.room = ROOMS[index];
  state.screen = 'play';
  state.found = new Set();
  state.selected = null;
  state.score = 0; state.streak = 0; state.bestStreak = 0; state.mistakes = 0;
  state.hintsLeft = state.room.hints; state.hintsUsed = 0; state.hint = null;
  state.timeTotal = roomSeconds(state.room, state.timeline);
  state.timeLeft = state.timeTotal === Infinity ? 0 : state.timeTotal;
  state.elapsed = 0;
  state.witnessOpen = null; state.witnessUsed = new Set();
  state.wrongFlash = null; state.result = null; state.lensOn = false;
  state.cursor = { side: 'present', x: 296, y: 226 };
  state.message = state.room.theme.mood;
  clearParticles();
}
function toMenu() { state.screen = 'menu'; state.selected = null; }
function toMap() { state.screen = 'map'; state.selected = null; }
function togglePause() {
  if (state.screen === 'play') state.screen = 'paused';
  else if (state.screen === 'paused') state.screen = 'play';
}
function nextRoom() {
  const next = Math.min(11, state.room.index + (state.result?.finished ? 1 : 0));
  startRoom(next, state.timeline);
}

function penalise(seconds, points, why) {
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - points);
  if (state.timeline !== 'zen') state.timeLeft = Math.max(0, state.timeLeft - seconds);
  state.message = why;
  state.shakeUntil = state.now + 0.35;
  if (state.timeline !== 'zen' && state.timeLeft <= 0) finishRoom(false);
}

function clickPanel(side, x, y) {
  if (state.screen !== 'play') return;
  state.witnessOpen = null;
  let best = null, bestDist = Infinity;
  for (const ch of state.room.changes) {
    if (state.found.has(ch.id)) continue;
    // a change can be clicked in either room, at either of its two places
    const prop = state.room.props[ch.propId];
    const spots = [{ x: prop.x, y: prop.y },
      { x: prop.x + (ch.dx || 0), y: prop.y + (ch.dy || 0) }, { x: ch.x, y: ch.y }];
    for (const spot of spots) {
      const d = Math.hypot(spot.x - x, spot.y - y);
      if (d < bestDist) { bestDist = d; best = ch; }
    }
  }
  if (best && bestDist <= best.r + 14) {
    state.selected = best.id;
    state.message = `A change ${best.zone}. Why did the ${best.propName} change?`;
    sfx.select();
  } else {
    state.selected = null;
    state.wrongFlash = { side, x, y, at: state.now };
    sfx.wrongSpot();
    penalise(5, 50, 'Nothing changed there. −5s. Look for what ten seconds did.');
  }
}

function chooseCause(causeId) {
  if (state.screen !== 'play' || state.selected === null) return;
  const ch = state.room.changes[state.selected];
  if (causeId === ch.cause) {
    state.found.add(ch.id);
    state.selected = null;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const base = 100 + (state.streak - 1) * 25;
    const gained = state.timeline === 'timed' ? base * 2 : base;
    state.score += gained;
    state.message = `${causeSentence(ch)} +${gained}${state.streak >= 3 ? ` · streak ×${state.streak}` : ''}`;
    sfx.correct(state.streak);
    const origin = panelOrigin('future');
    const prop = state.room.props[ch.propId];
    burst(origin.x + prop.x + (ch.dx || 0), origin.y + prop.y + (ch.dy || 0), 'gold', 30);
    const originL = panelOrigin('present');
    burst(originL.x + prop.x, originL.y + prop.y, 'gold', 18);
    if (state.found.size === state.room.changes.length) finishRoom(true);
  } else {
    sfx.wrongCause();
    const origin = panelOrigin('future');
    burst(origin.x + ch.x, origin.y + ch.y, 'bad', 14);
    penalise(8, 75,
      `Not ${causeById(causeId).name.toLowerCase()}. −8s. Look again: ${causeById(causeId).blurb}`);
    // the marker stays unselected-but-open: the change is still selected
    state.selected = ch.id;
  }
}

function useHint(force) {
  if (state.screen !== 'play') return;
  if (state.hintsLeft <= 0 && !force) { state.message = 'No hints left. The witnesses might know.'; return; }
  const unfound = state.room.changes.filter((c) => !state.found.has(c.id));
  if (!unfound.length) return;
  const ch = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 150);
  state.hint = { changeId: ch.id, side: 'future', at: state.now };
  state.message = `A ring closes on something ${ch.zone}. −150 points.`;
  sfx.hint();
}

function askWitness(i) {
  if (state.screen !== 'play') return;
  state.witnessUsed.add(i);
  state.witnessOpen = state.witnessOpen === i ? null : i;
  sfx.witness();
}

function finishRoom(finished) {
  if (state.screen === 'result') return;
  const stars = awardStars({
    finished, mistakes: state.mistakes, hintsUsed: state.hintsUsed,
    timeLeft: state.timeLeft, timeTotal: state.timeTotal === Infinity ? 1 : state.timeTotal,
    timeline: state.timeline,
  });
  if (finished) {
    const bonus = state.timeline === 'zen' ? 0 : Math.round(state.timeLeft) * 2;
    state.score += bonus;
    state.message = `All ${state.room.changes.length} causes named. Time bonus +${bonus}.`;
  }
  state.result = { finished, stars };
  state.screen = 'result';
  state.selected = null;
  recordResult(state.progress, state.timeline, state.room.index, stars, state.score);
  if (finished) { sfx.fanfare(stars); confettiRain(W); } else sfx.fail();
}

/* ---------------------------------------------------------------- input */
function panelAt(point) {
  for (const side of ['present', 'future']) {
    const o = panelOrigin(side);
    const x = point.x - o.x, y = point.y - o.y;
    if (x >= -4 && x <= 596 && y >= 0 && y <= PANEL.h) return { side, x, y };
  }
  return null;
}
attachInput(canvas, {
  move(point) {
    state.mouse = point;
    state.hoverCause = null;
    for (const b of causeButtons()) if (inside(point, b)) state.hoverCause = b.cause.id;
  },
  down(point, button) {
    sfx.unlock();
    if (button === 2) { state.lensHeld = true; state.lensOn = true; return; }
    if (button !== 0) return;
    if (state.screen === 'menu') {
      for (const card of timelineCards()) {
        if (inside(point, card)) { state.timeline = card.t.id; sfx.select(); return; }
      }
      for (const tile of roomTiles()) {
        if (inside(point, { ...tile, y: tile.y - 14 }) &&
            tile.i <= (state.progress.unlocked[state.timeline] || 0)) {
          startRoom(tile.i, state.timeline); return;
        }
      }
      return;
    }
    if (state.screen === 'map') {
      for (const card of mapTimelineCards()) {
        if (inside(point, card)) { state.timeline = card.t.id; sfx.select(); return; }
      }
      for (const tile of mapTiles()) {
        if (inside(point, tile) && tile.i <= (state.progress.unlocked[state.timeline] || 0)) {
          startRoom(tile.i, state.timeline); return;
        }
      }
      return;
    }
    if (state.screen === 'result') {
      for (const b of resultButtons()) {
        if (!inside(point, b)) continue;
        if (b.id === 'next') nextRoom(); else toMap();
        return;
      }
      return;
    }
    if (state.screen === 'paused') { togglePause(); return; }
    // playing
    for (const b of causeButtons()) {
      if (inside(point, b)) { chooseCause(b.cause.id); return; }
    }
    for (const card of witnessCards()) {
      if (inside(point, card)) { askWitness(card.i); return; }
    }
    for (const b of actionButtons()) {
      if (!inside(point, b)) continue;
      if (b.id === 'hint') useHint();
      if (b.id === 'lens') state.lensOn = !state.lensOn;
      if (b.id === 'pause') togglePause();
      return;
    }
    const hit = panelAt(point);
    if (hit) {
      state.cursor = { side: hit.side, x: hit.x, y: hit.y };
      clickPanel(hit.side, hit.x, hit.y);
    }
  },
  up(point, button) {
    if (button === 2) { state.lensHeld = false; state.lensOn = false; }
  },
  key(code, key, down) {
    if (code === 'Space') { state.lensOn = down; return; }
    if (!down) return;
    sfx.unlock();
    if (key >= '1' && key <= '6') { chooseCause(CAUSES[Number(key) - 1].id); return; }
    const step = 26;
    if (state.screen === 'play' && state.cursor) {
      if (code === 'ArrowLeft') state.cursor.x = Math.max(10, state.cursor.x - step);
      if (code === 'ArrowRight') state.cursor.x = Math.min(582, state.cursor.x + step);
      if (code === 'ArrowUp') state.cursor.y = Math.max(10, state.cursor.y - step);
      if (code === 'ArrowDown') state.cursor.y = Math.min(442, state.cursor.y + step);
      if (code === 'Tab') state.cursor.side = state.cursor.side === 'present' ? 'future' : 'present';
      if (code === 'Enter') clickPanel(state.cursor.side, state.cursor.x, state.cursor.y);
    }
    if (code === 'KeyH') useHint();
    if (code === 'KeyL') state.lensOn = !state.lensOn;
    if (code === 'KeyP') togglePause();
    if (code === 'KeyR' && state.screen !== 'menu') startRoom(state.room.index, state.timeline);
    if (code === 'KeyM') {
      state.progress.muted = sfx.toggleMute();
      saveProgress(state.progress);
      state.message = state.progress.muted ? 'Sound off.' : 'Sound on.';
    }
    if (code === 'Escape') {
      if (state.screen === 'play' || state.screen === 'paused' || state.screen === 'result') toMap();
      else toMenu();
    }
    if (code === 'Enter' && state.screen === 'menu') {
      startRoom(state.progress.unlocked[state.timeline] || 0, state.timeline);
    }
    if (code === 'Enter' && state.screen === 'result') nextRoom();
  },
});

/* ----------------------------------------------------------------- loop */
function backdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#241a3f'); g.addColorStop(1, '#141021');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function renderOnce() {
  backdrop();
  if (state.screen === 'menu') drawMenu(ctx, state);
  else if (state.screen === 'map') drawMap(ctx, state);
  else drawPlay(ctx, state);
  drawParticles(ctx);
}
let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000);
  last = t;
  if (!state.shotMode) {
    state.now += dt;
    if (state.screen === 'play') {
      state.elapsed += dt;
      if (state.timeline !== 'zen') {
        state.timeLeft -= dt;
        const sec = Math.ceil(state.timeLeft);
        if (sec <= 10 && sec !== state.lastTickSecond && sec > 0) {
          state.lastTickSecond = sec; sfx.tick();
        }
        if (state.timeLeft <= 0) { state.timeLeft = 0; finishRoom(false); }
      }
      if (state.hint && state.now - state.hint.at > 2.8) state.hint = null;
    }
    updateParticles(dt);
  }
  renderOnce();
  requestAnimationFrame(frame);
}

const api = {
  state, startRoom, toMenu, toMap, togglePause, nextRoom,
  clickPanel, chooseCause, useHint, askWitness, renderOnce,
};
window.__tenSecondsLater = api;

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(Number(params.get('shot')) || 1, api);
if (params.has('test')) runColdPlay(api);
requestAnimationFrame(frame);
