// Twelve rooms, each frozen twice: NOW on the left, TEN SECONDS LATER on the
// right. Every room carries exactly 13 changes (156 in all), 4 witness cards
// (48 in all) and a palette, layout dressing and prop set of its own. Rooms
// are built deterministically from the theme tables below, so the campaign is
// the same for every player and the inventory counts are exact.
import { CAUSES } from './causes.js';

export const TIMELINES = [
  { id: 'story', name: 'STORY', tag: '12 rooms · earn 36 stars',
    blurb: 'The full campaign. Generous clocks, stars for clean hunts.' },
  { id: 'timed', name: 'TIMED', tag: 'the ten seconds bite back',
    blurb: 'Short clocks that shrink every room. Streaks pay double.' },
  { id: 'zen',   name: 'ZEN',   tag: 'no clock, just looking',
    blurb: 'No timer at all. Study both rooms as long as you like.' },
];

const T = (name, sub, wall, wall2, floor, trim, accents, pattern, win, sign, clock, shelf, counter, floorItems, labels, mood) =>
  ({ name, sub, wall, wall2, floor, trim, accents, pattern, win, sign, clock, shelf, counter, floorItems, labels, mood });

// shelf / counter / floor entries: [kind, display name, printed label]
export const THEMES = [
  T('Bakery at Dawn', 'first trays, warm windows', '#f7e3c3', '#efd3a7', '#b07a45', '#7c4a21',
    ['#e4572e', '#f2a03d', '#7fb069', '#38618c', '#c7517c', '#5e503f'], 'dots', 'arch', 'SUNRISE BAKERY', [5, 50],
    [['jar', 'jam jar', 'JAM'], ['cake', 'plum cake', '4'], ['bottle', 'milk bottle', 'MILK'], ['bread', 'rye loaf', 'RYE'], ['jar', 'honey pot', 'HONEY'], ['mug', 'cocoa mug', 'COCOA']],
    [['cake', 'birthday cake', '9'], ['bread', 'seed loaf', 'SEED'], ['jar', 'flour jar', 'FLOUR'], ['mug', 'tea mug', 'TEA'], ['flower', 'counter vase', 'DAWN']],
    [['chair', 'cafe chair', ''], ['table', 'round table', '3'], ['plant', 'window herb', 'BASIL'], ['box', 'flour crate', '25kg']],
    ['2', '3', '4', '5', '6', '7', '8', '9'], 'The ovens have just been lit and somebody is already rearranging the shelves.'),
  T('Train Platform', 'the 7:10 has not left yet', '#cfe8e4', '#a9d3cc', '#5d737e', '#274156',
    ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#4361ee', '#7209b7'], 'stripes', 'rect', 'PLATFORM 4', [7, 0],
    [['ticket', 'ticket stub', '7:10'], ['mug', 'coffee cup', 'HOT'], ['book', 'timetable', 'TIMES'], ['jar', 'sweet jar', 'MINTS'], ['hat', 'porter cap', ''], ['bottle', 'water bottle', 'H2O']],
    [['box', 'suitcase', 'PARIS'], ['umbrella', 'red umbrella', ''], ['ticket', 'season pass', 'PASS'], ['book', 'novel', 'CH.9'], ['mug', 'enamel mug', 'No.4']],
    [['chair', 'bench seat', ''], ['table', 'trolley', 'BAGS'], ['plant', 'platform planter', ''], ['box', 'parcel crate', 'FRAGILE']],
    ['4', '7:10', 'No.4', '9', '12', 'B', '7', '3'], 'Ten seconds before departure, everything on the platform is in motion.'),
  T('Greenhouse', 'glass, mist and seedlings', '#dff2d8', '#bfe3b4', '#7a5c3e', '#2d6a4f',
    ['#40916c', '#e76f51', '#f4d35e', '#9b5de5', '#00bbf9', '#ef476f'], 'dots', 'arch', 'GLASSHOUSE 2', [9, 15],
    [['plant', 'fern pot', 'FERN'], ['jar', 'seed jar', 'SEEDS'], ['flower', 'orchid', 'ORCHID'], ['bottle', 'spray bottle', 'MIST'], ['plant', 'cactus', ''], ['jar', 'label jar', 'No.2']],
    [['flower', 'tulip pot', 'RED'], ['plant', 'tomato vine', 'TOM'], ['mug', 'watering cup', '1L'], ['book', 'garden log', 'LOG'], ['flower', 'daisy pot', 'DAISY']],
    [['chair', 'potting stool', ''], ['table', 'potting bench', ''], ['plant', 'tall palm', ''], ['box', 'seed crate', 'SPRING']],
    ['2', '1L', 'No.2', '5', '8', 'A', '3', '6'], 'The misters hiss every ten seconds. Something always moves in the fog.'),
  T('Old Library', 'dust, ladders and quiet', '#e8dcc8', '#d9c6a5', '#6f4e37', '#4a2c2a',
    ['#9d0208', '#386641', '#1d3557', '#bc6c25', '#6a4c93', '#606c38'], 'bricks', 'arch', 'READING ROOM', [16, 40],
    [['book', 'red atlas', 'ATLAS'], ['book', 'green poems', 'POEMS'], ['jar', 'ink pot', 'INK'], ['book', 'blue history', 'HIST'], ['mug', 'cold tea', 'TEA'], ['key', 'brass key', '']],
    [['book', 'open novel', 'CH.12'], ['lamp', 'desk lamp', ''], ['book', 'stack of maps', 'MAPS'], ['jar', 'pencil jar', 'PENS'], ['star', 'bookmark star', '']],
    [['chair', 'reading chair', ''], ['table', 'oak table', '7'], ['plant', 'corner fig', ''], ['box', 'returns crate', 'RETURNS']],
    ['7', 'CH.12', '9', '12', '3', 'B', '5', '1'], 'Somebody is reshelving in the silence, one book every ten seconds.'),
  T('Aquarium Hall', 'blue light, slow fish', '#cdeffd', '#a5ddf5', '#2e6f8e', '#0b3954',
    ['#ff9770', '#ffd670', '#70d6ff', '#ff70a6', '#06d6a0', '#e9ff70'], 'waves', 'round', 'TIDE HALL', [11, 20],
    [['fish', 'goldfish', ''], ['jar', 'shell jar', 'SHELLS'], ['fish', 'blue tang', ''], ['bottle', 'feed bottle', 'FEED'], ['star', 'starfish', ''], ['book', 'tide chart', 'TIDES']],
    [['fish', 'clownfish', ''], ['jar', 'pebble jar', 'PEBBLES'], ['mug', 'staff mug', 'STAFF'], ['fish', 'seahorse', ''], ['ticket', 'entry ticket', 'ADMIT 1']],
    [['chair', 'viewing bench', ''], ['table', 'touch tank', ''], ['plant', 'kelp pot', 'KELP'], ['box', 'filter crate', 'FILTER']],
    ['1', 'ADMIT 1', '3', '8', '5', '2', '9', '4'], 'Fish drift, labels drift, and the hall rearranges itself in blue.'),
  T('Night Market', 'lanterns and last bargains', '#3b2d5c', '#2c2147', '#241a3a', '#ffd166',
    ['#ef476f', '#ffd166', '#06d6a0', '#4cc9f0', '#f78c6b', '#c77dff'], 'stars', 'rect', 'NIGHT MARKET', [21, 5],
    [['lamp', 'paper lantern', ''], ['jar', 'spice jar', 'CHILLI'], ['balloon', 'star balloon', ''], ['mug', 'ginger tea', 'TEA'], ['jar', 'candy jar', 'CANDY'], ['hat', 'straw hat', '']],
    [['cake', 'moon cake', 'MOON'], ['umbrella', 'stall umbrella', ''], ['ticket', 'raffle ticket', 'No.77'], ['flower', 'marigolds', ''], ['bottle', 'soda bottle', 'FIZZ']],
    [['chair', 'plastic stool', ''], ['table', 'stall table', 'STALL 9'], ['plant', 'chilli plant', 'HOT'], ['box', 'stock crate', 'NEW']],
    ['9', 'No.77', '5', 'STALL 9', '2', '7', '3', '8'], 'The crowd surges every ten seconds and the stall is never quite the same.'),
  T("Lighthouse Keeper's Room", 'storm outside, tea inside', '#dbe7f3', '#b9cfe4', '#54677d', '#9d0208',
    ['#d00000', '#ffba08', '#3f88c5', '#032b43', '#136f63', '#f4f1de'], 'stripes', 'round', 'KEEPER No.1', [23, 50],
    [['bottle', 'oil bottle', 'OIL'], ['book', 'log book', 'LOG'], ['mug', 'keeper mug', 'No.1'], ['key', 'tower key', ''], ['jar', 'match jar', 'MATCHES'], ['star', 'brass star', '']],
    [['lamp', 'storm lamp', ''], ['book', 'tide tables', 'TIDES'], ['umbrella', 'oilskin coat', ''], ['mug', 'second mug', ''], ['ticket', 'supply chit', 'SUPPLY']],
    [['chair', 'keeper chair', ''], ['table', 'chart table', ''], ['plant', 'salt herb', ''], ['box', 'ration crate', 'RATIONS']],
    ['1', 'No.1', '3', '6', '9', '2', '7', '4'], 'Every sweep of the beam, the little room quietly changes its mind.'),
  T('Observatory', 'the dome is turning', '#232946', '#1b1f38', '#14172b', '#eebbc3',
    ['#eebbc3', '#fffffe', '#b8c1ec', '#f4d35e', '#90e0a8', '#ff8fab'], 'stars', 'round', 'DOME No.3', [0, 10],
    [['star', 'chart star', 'VEGA'], ['book', 'star atlas', 'ATLAS'], ['jar', 'lens jar', 'LENS'], ['gear', 'brass gear', ''], ['mug', 'night coffee', ''], ['key', 'dome key', '']],
    [['gear', 'drive gear', ''], ['book', 'log of comets', 'COMETS'], ['bottle', 'ink bottle', 'INK'], ['star', 'model star', 'LYRA'], ['ticket', 'visitor pass', 'PASS']],
    [['chair', 'observer chair', ''], ['table', 'chart desk', '3'], ['plant', 'moon cactus', ''], ['box', 'plate crate', 'PLATES']],
    ['3', 'VEGA', 'LYRA', '9', '12', '1', '6', '8'], 'The dome creeps ten seconds at a time, and the charts follow it.'),
  T('Repair Workshop', 'everything here is mid-fix', '#f2e6cf', '#e3d0ab', '#7d6a55', '#3d405b',
    ['#e07a5f', '#3d405b', '#81b29a', '#f2cc8f', '#577590', '#bc4749'], 'bricks', 'rect', 'FIX-IT SHOP', [14, 30],
    [['gear', 'spare gear', ''], ['jar', 'screw jar', 'SCREWS'], ['key', 'wrench key', ''], ['bottle', 'glue bottle', 'GLUE'], ['gear', 'small gear', ''], ['jar', 'bolt jar', 'BOLTS']],
    [['box', 'toolbox', 'TOOLS'], ['lamp', 'bench lamp', ''], ['mug', 'workshop mug', 'FIX'], ['book', 'repair manual', 'MANUAL'], ['ticket', 'job ticket', 'JOB 42']],
    [['chair', 'work stool', ''], ['table', 'work bench', ''], ['plant', 'sawdust fern', ''], ['box', 'parts crate', 'PARTS']],
    ['42', 'JOB 42', '3', '7', '9', '5', '2', '6'], 'A repair is always ten seconds from done, and never where you left it.'),
  T('Rooftop Garden', 'pigeons, pots and skyline', '#d8f3ff', '#b3e5fc', '#8a7967', '#2d6a4f',
    ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5'], 'dots', 'rect', 'ROOF GARDEN', [17, 45],
    [['flower', 'rose pot', 'ROSE'], ['jar', 'seed jar', 'SEEDS'], ['plant', 'mint pot', 'MINT'], ['bottle', 'rain bottle', 'RAIN'], ['flower', 'sunflower', 'SUN'], ['mug', 'gardener mug', '']],
    [['plant', 'tomato pot', 'TOM'], ['flower', 'lavender', 'LAV'], ['book', 'seed diary', 'DIARY'], ['jar', 'twine jar', 'TWINE'], ['hat', 'sun hat', '']],
    [['chair', 'deck chair', ''], ['table', 'potting table', ''], ['plant', 'olive tree', ''], ['box', 'compost crate', 'COMPOST']],
    ['5', 'SUN', '3', '8', '2', '9', '4', '7'], 'The evening breeze edits the garden every ten seconds.'),
  T('Tram Depot', 'last tram home', '#e6e2d3', '#cfc8ae', '#5a5a52', '#b8860b',
    ['#d9a404', '#38618c', '#c75146', '#2a9d8f', '#6a4c93', '#343a40'], 'stripes', 'arch', 'DEPOT · LINE 9', [22, 15],
    [['ticket', 'tram ticket', 'LINE 9'], ['gear', 'tram gear', ''], ['jar', 'token jar', 'TOKENS'], ['book', 'route book', 'ROUTES'], ['mug', 'driver mug', ''], ['key', 'depot key', '']],
    [['box', 'tool crate', 'TOOLS'], ['lamp', 'signal lamp', ''], ['ticket', 'day pass', 'DAY'], ['umbrella', 'lost umbrella', 'LOST'], ['hat', 'driver cap', '']],
    [['chair', 'depot bench', ''], ['table', 'inspection pit', 'PIT 2'], ['plant', 'yard weed pot', ''], ['box', 'spare crate', 'SPARES']],
    ['9', 'LINE 9', '2', 'PIT 2', '6', '3', '8', '1'], 'Trams sigh in and out, and the depot shifts around them.'),
  T("Clockmaker's Shop", 'a hundred small nows', '#f0e2c8', '#e0cda3', '#6b4f2e', '#5c3d1e',
    ['#b08968', '#7f5539', '#386641', '#9d0208', '#1d3557', '#bc6c25'], 'dots', 'round', 'TIME & SONS', [11, 59],
    [['gear', 'clock gear', ''], ['jar', 'spring jar', 'SPRINGS'], ['key', 'winding key', ''], ['book', 'order book', 'ORDERS'], ['gear', 'tiny gear', ''], ['mug', 'clockmaker mug', '']],
    [['star', 'pendulum star', ''], ['box', 'watch crate', 'WATCHES'], ['lamp', 'loupe lamp', ''], ['ticket', 'repair ticket', 'No.100'], ['bottle', 'oil bottle', 'OIL']],
    [['chair', 'maker chair', ''], ['table', 'maker bench', ''], ['plant', 'window ivy', ''], ['box', 'case crate', 'CASES']],
    ['100', 'No.100', '12', '6', '3', '9', '1', '7'], 'Every clock here disagrees by ten seconds. One of them is right.'),
];

export const TIER_NAMES = ['GENTLE', 'EASY', 'WARMING UP', 'TRICKY', 'TRICKY', 'SHARP',
  'SHARP', 'DEVIOUS', 'DEVIOUS', 'MASTER', 'MASTER', 'LEGEND'];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Fixed furniture slots inside one panel (592x452). Kinds come from the theme.
const SLOTS = [
  { zone: 'by the clock', kind: 'clock', x: 72, y: 84, w: 78, h: 78 },
  { zone: 'on the sign', kind: 'sign', x: 342, y: 44, w: 204, h: 50 },
  { zone: 'in the window', kind: 'window', x: 526, y: 104, w: 108, h: 120 },
  { zone: 'under the lamp', kind: 'lamp', x: 168, y: 104, w: 62, h: 76 },
  { zone: 'on the poster', kind: 'poster', x: 448, y: 118, w: 62, h: 88 },
  ...[66, 152, 238, 324, 410, 496].map((x) => ({ zone: 'on the top shelf', x, y: 196, w: 62, h: 72, shelf: true })),
  ...[84, 188, 292, 396, 500].map((x) => ({ zone: 'on the counter', x, y: 306, w: 76, h: 84, counter: true })),
  ...[92, 224, 364, 492].map((x) => ({ zone: 'on the floor', x, y: 404, w: 104, h: 88, floor: true })),
];

const WITNESS_NAMES = ['Mara the regular', 'Old Fen', 'Pip the apprentice', 'Aunt Rosa',
  'the night porter', 'Juno', 'Mr. Bell', 'the cat, probably', 'Sable', 'Uncle Bram',
  'the delivery rider', 'Noor'];
const HONEST_LINES = [
  (c) => `I was watching ${c.zone}. The ${c.propName} — something about it is not how it was.`,
  (c) => `Ten seconds ago I could have sworn the ${c.propName} ${c.zone} looked different.`,
  (c) => `Ask the ${c.propName} ${c.zone}. It knows what happened to it.`,
  (c) => `I blinked near ${c.zone}. When I opened my eyes, the ${c.propName} had changed.`,
];
const LYING_LINES = [
  (c) => `Definitely the ${c.propName} ${c.zone}. I saw it with my own eyes. Trust me.`,
  (c) => `The ${c.propName} ${c.zone} is the one. I would bet my lunch on it.`,
];

function buildRoom(theme, index) {
  const rand = rng(1000 + index * 7919);
  const props = SLOTS.map((slot, i) => {
    let kind = slot.kind, name = slot.kind, label = '';
    if (slot.shelf) [kind, name, label] = theme.shelf[i - 5];
    if (slot.counter) [kind, name, label] = theme.counter[i - 11];
    if (slot.floor) [kind, name, label] = theme.floorItems[i - 16];
    if (kind === 'sign') { name = 'shop sign'; label = theme.sign; }
    if (kind === 'clock') { name = 'wall clock'; label = ''; }
    if (kind === 'window') { name = 'window view'; label = ''; }
    if (kind === 'lamp' && i === 3) { name = 'hanging lamp'; label = ''; }
    if (kind === 'poster') { name = 'poster'; label = theme.labels[index % theme.labels.length]; }
    return {
      id: i, kind, name, label, zone: slot.zone,
      x: slot.x + Math.round((rand() - 0.5) * 8), y: slot.y,
      w: slot.w, h: slot.h,
      colour: theme.accents[i % theme.accents.length],
      rot: 0, scale: 1, flip: 1, count: 2 + Math.floor(rand() * 4),
    };
  });

  // 13 changes: distinct props, causes dealt round-robin from a shuffled deck
  // so every room exercises all six causes at least twice.
  const order = shuffled(props.map((p) => p.id), rand);
  const deck = shuffled(CAUSES.map((c) => c.id).concat(CAUSES.map((c) => c.id), ['moved']), rand);
  const subtle = index / 11; // 0 gentle .. 1 legend
  const changes = order.slice(0, 13).map((propId, n) => {
    const prop = props[propId];
    const cause = deck[n];
    const ch = { id: n, propId, cause, propName: prop.name, zone: prop.zone,
      x: prop.x, y: prop.y, r: Math.min(50, Math.max(32, prop.w * 0.55 - subtle * 6)) };
    if (cause === 'moved') {
      const dist = 52 - subtle * 22;
      ch.dx = Math.round((prop.x < 296 ? 1 : -1) * dist * (0.7 + rand() * 0.5));
      ch.dy = Math.round((rand() - 0.5) * dist * 0.9);
      ch.x = prop.x + ch.dx / 2; ch.y = prop.y + ch.dy / 2;
    }
    if (cause === 'recoloured') {
      const others = theme.accents.filter((c) => c !== prop.colour);
      ch.colour2 = others[Math.floor(rand() * others.length)];
    }
    if (cause === 'turned') {
      ch.rot2 = (rand() > 0.5 ? 1 : -1) * (0.55 - subtle * 0.2);
      ch.scale2 = rand() > 0.5 ? 1.32 - subtle * 0.1 : 0.74 + subtle * 0.08;
      ch.flip2 = rand() > 0.6 ? -1 : 1;
    }
    if (cause === 'relabelled') {
      if (prop.kind === 'clock') ch.clock2 = [theme.clock[0], (theme.clock[1] + 10) % 60];
      else if (prop.kind === 'sign') ch.label2 = theme.sign.replace(/\d+/, (m) => String(Number(m) + 1)) === theme.sign
        ? theme.sign + ' · OPEN' : theme.sign.replace(/\d+/, (m) => String(Number(m) + 1));
      else {
        const pool = theme.labels.filter((l) => l !== prop.label);
        ch.label2 = pool[Math.floor(rand() * pool.length)];
        ch.count2 = prop.count + (rand() > 0.5 ? 2 : -1);
      }
    }
    return ch;
  });

  // Decoys: small identical dressing in both panels; more of them late on.
  const decoys = [];
  const decoyCount = 8 + index * 3;
  for (let i = 0; i < decoyCount; i++) {
    decoys.push({
      x: 30 + rand() * 532, y: 150 + rand() * 270,
      r: 3 + rand() * 6, colour: theme.accents[Math.floor(rand() * theme.accents.length)],
      shape: Math.floor(rand() * 3),
    });
  }

  // 4 witness cards: three honest (point at a real change), one liar.
  const liarAt = index % 4;
  const witnesses = [0, 1, 2, 3].map((w) => {
    const honest = w !== liarAt;
    const target = honest
      ? changes[(index * 3 + w * 4) % changes.length]
      : { propName: props[order[13 + w]].name, zone: props[order[13 + w]].zone };
    return {
      name: WITNESS_NAMES[(index * 4 + w) % WITNESS_NAMES.length],
      honest,
      text: honest ? HONEST_LINES[(index + w) % HONEST_LINES.length](target)
                   : LYING_LINES[(index + w) % LYING_LINES.length](target),
    };
  });

  return {
    index, theme, props, changes, decoys, witnesses,
    tier: TIER_NAMES[index],
    storySeconds: 300 - index * 8,
    timedSeconds: 170 - index * 7,
    hints: 3,
  };
}

export const ROOMS = THEMES.map(buildRoom);

// The future version of one prop: base prop plus its change, if it has one.
export function futureProp(room, prop) {
  const ch = room.changes.find((c) => c.propId === prop.id);
  if (!ch) return { ...prop, visible: true };
  const out = { ...prop, visible: true };
  if (ch.cause === 'moved') { out.x += ch.dx; out.y += ch.dy; }
  if (ch.cause === 'vanished') out.visible = false;
  if (ch.cause === 'recoloured') out.colour = ch.colour2;
  if (ch.cause === 'turned') { out.rot = ch.rot2; out.scale = ch.scale2; out.flip = ch.flip2; }
  if (ch.cause === 'relabelled') {
    if (ch.label2 !== undefined) out.label = ch.label2;
    if (ch.count2 !== undefined) out.count = ch.count2;
    if (ch.clock2) out.clockOverride = ch.clock2;
  }
  return out;
}
export function presentProp(room, prop) {
  const ch = room.changes.find((c) => c.propId === prop.id);
  return { ...prop, visible: !(ch && ch.cause === 'appeared') };
}

// Exact inventory, counted from the data itself (used by tests and the menu).
export function inventory() {
  return {
    rooms: ROOMS.length,
    changes: ROOMS.reduce((n, r) => n + r.changes.length, 0),
    perRoom: ROOMS.map((r) => r.changes.length),
    causes: CAUSES.length,
    witnesses: ROOMS.reduce((n, r) => n + r.witnesses.length, 0),
    timelines: TIMELINES.length,
  };
}
