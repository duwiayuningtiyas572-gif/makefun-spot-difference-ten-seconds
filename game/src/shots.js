// Deterministic screenshot staging (?shot=1..4) and the headless cold-play
// self-test (?test=1). Both drive the real game state through the same
// functions a player uses; nothing here paints anything of its own.
import { ROOMS, inventory } from './rooms.js';

export function stageShot(n, api) {
  const s = api.state;
  s.shotMode = true;
  if (n === 1) {
    // COVER: mid-hunt in the greenhouse, gold cause markers locked, the
    // cause picker open on a fresh find, counter and streak on show.
    api.startRoom(2, 'story');
    s.score = 1450; s.streak = 4; s.bestStreak = 4;
    s.timeLeft = 187; s.elapsed = 63;
    for (const id of [0, 2, 4, 6, 8]) s.found.add(id);
    s.selected = 1;
    s.message = 'The orchid RECOLOURED. Five named, eight to go.';
    s.cursor = null;
  } else if (n === 2) {
    // Aquarium hall: hint ring shrinking, lens up, a witness card open.
    api.startRoom(4, 'story');
    s.score = 980; s.streak = 2; s.bestStreak = 3;
    s.timeLeft = 154; s.hintsLeft = 3; s.hintsUsed = 0;
    for (const id of [3, 5, 9]) s.found.add(id);
    s.selected = null;
    api.useHint(true);
    s.hint = { changeId: 0, side: 'present', at: 10.6 };
    s.lensOn = true;
    s.mouse = { x: 1059, y: 398 };
    api.askWitness(1);
    s.message = 'Hint ring closing in — and a witness has something to say.';
    s.cursor = null;
  } else if (n === 3) {
    // The clockmaker's shop, hardest room: dense, many markers, hot streak.
    api.startRoom(11, 'timed');
    s.score = 3260; s.streak = 8; s.bestStreak = 8;
    s.timeLeft = 47;
    for (const id of [1, 2, 3, 4, 5, 6, 7, 9, 10]) s.found.add(id);
    s.selected = 8;
    s.message = 'Nine causes named. The clocks are winning on points.';
    s.cursor = null;
  } else if (n === 4) {
    // Campaign map with a believable spread of stars.
    s.timeline = 'story';
    s.screen = 'map';
    const stars = [3, 3, 2, 3, 2, 1, 2, 0, 0, 0, 0, 0];
    stars.forEach((v, i) => { s.progress.stars[`story:${i}`] = v; });
    s.progress.unlocked.story = 7;
  }
  s.now = 12.5; // freeze pulses at a photogenic phase
  api.renderOnce();
}

// Menu -> play -> click a change -> wrong cause -> right cause -> hint ->
// finish the room -> next room -> result. Runs with no human and reports.
export function runColdPlay(api) {
  const log = [];
  const ok = (name, cond) => log.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  const inv = inventory();
  ok(`inventory rooms=${inv.rooms} changes=${inv.changes} causes=${inv.causes} witnesses=${inv.witnesses} timelines=${inv.timelines}`,
    inv.rooms === 12 && inv.changes === 156 && inv.causes === 6 &&
    inv.witnesses === 48 && inv.timelines === 3 &&
    inv.perRoom.every((n) => n === 13));
  api.toMenu();
  ok('menu shown', api.state.screen === 'menu');
  api.startRoom(0, 'story');
  ok('room 1 playing with 13 changes', api.state.screen === 'play' && api.state.room.changes.length === 13);
  const first = api.state.room.changes[0];
  api.clickPanel('present', first.x, first.y);
  ok('click selects a change and opens cause picker', api.state.selected === first.id);
  const wrong = first.cause === 'moved' ? 'vanished' : 'moved';
  const scoreBefore = api.state.score;
  api.chooseCause(wrong);
  ok('wrong cause does not lock and penalises', !api.state.found.has(first.id) && api.state.mistakes === 1);
  api.chooseCause(first.cause);
  ok('right cause locks gold marker and scores',
    api.state.found.has(first.id) && api.state.score > scoreBefore && api.state.streak === 1);
  api.clickPanel('future', 8, 444);
  ok('wrong spot penalised', api.state.mistakes >= 2);
  const hintsBefore = api.state.hintsLeft;
  api.useHint();
  ok('hint spends one and rings a change', api.state.hintsLeft === hintsBefore - 1 && !!api.state.hint);
  api.askWitness(0);
  ok('witness card opens and is marked used',
    api.state.witnessOpen === 0 && api.state.witnessUsed.has(0));
  // finish the room properly, change by change
  for (const ch of api.state.room.changes) {
    if (api.state.found.has(ch.id)) continue;
    api.clickPanel('present', ch.x, ch.y);
    api.chooseCause(ch.cause);
  }
  ok('room solved shows result with stars',
    api.state.screen === 'result' && api.state.result.finished && api.state.result.stars >= 1);
  api.nextRoom();
  ok('next room starts', api.state.screen === 'play' && api.state.room.index === 1);
  api.togglePause();
  ok('pause works', api.state.screen === 'paused');
  api.togglePause();
  // every room is solvable: each change is clickable at its own centre
  let solvable = true;
  for (const room of ROOMS) {
    api.startRoom(room.index, 'zen');
    for (const ch of room.changes) {
      api.clickPanel('present', ch.x, ch.y);
      if (api.state.selected !== ch.id) { solvable = false; break; }
      api.chooseCause(ch.cause);
    }
    if (api.state.found.size !== 13) solvable = false;
  }
  ok('all 12 rooms solvable, 156 causes named', solvable);
  const passed = log.every((l) => l.startsWith('PASS'));
  document.title = passed ? 'COLDPLAY PASS' : 'COLDPLAY FAIL';
  const pre = document.createElement('pre');
  pre.id = 'coldplay';
  pre.textContent = log.join('\n');
  document.body.appendChild(pre);
  return log;
}
