// The six causes. Spotting a difference is only half the job in TEN SECONDS
// LATER: the right room is ten seconds in the future, so every difference
// happened for a reason, and the player must name that reason to lock it in.
export const CAUSES = [
  { id: 'moved',      key: '1', name: 'MOVED',      verb: 'it slid somewhere new',
    blurb: 'Same thing, new place. Follow where it went.',
    colour: '#ffb703', dark: '#8a5a00', glyph: '➜' },
  { id: 'vanished',   key: '2', name: 'VANISHED',   verb: 'it is gone',
    blurb: 'It was there, now the space is empty.',
    colour: '#ef476f', dark: '#8f1d3f', glyph: '✕' },
  { id: 'appeared',   key: '3', name: 'APPEARED',   verb: 'it just arrived',
    blurb: 'Nothing was there ten seconds ago.',
    colour: '#06d6a0', dark: '#04664c', glyph: '＋' },
  { id: 'recoloured', key: '4', name: 'RECOLOURED', verb: 'it changed colour',
    blurb: 'Same place, same shape, new paint.',
    colour: '#c77dff', dark: '#5a189a', glyph: '◐' },
  { id: 'turned',     key: '5', name: 'TURNED',     verb: 'it turned or grew',
    blurb: 'It spun, flipped, stretched or shrank.',
    colour: '#4cc9f0', dark: '#155e75', glyph: '⟳' },
  { id: 'relabelled', key: '6', name: 'RELABELLED', verb: 'its label changed',
    blurb: 'The words or the number are different now.',
    colour: '#ffd166', dark: '#7a5200', glyph: '#' },
];

export function causeById(id) {
  return CAUSES.find((c) => c.id === id) || CAUSES[0];
}

// Short label drawn on a locked gold marker, e.g. "MOVED".
export function causeTag(id) {
  return causeById(id).name;
}

// One-line explanation shown after a correct naming, built from the change.
export function causeSentence(change) {
  const c = causeById(change.cause);
  return `The ${change.propName} ${c.verb}.`;
}
