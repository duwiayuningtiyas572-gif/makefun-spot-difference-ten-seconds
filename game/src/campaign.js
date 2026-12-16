// Campaign progress: stars per room per timeline, kept in localStorage.
// 12 rooms x 3 stars = the 36-star campaign map.
const KEY = 'ten-seconds-later-v1';

function blank() {
  return { stars: {}, bestScore: {}, unlocked: { story: 0, timed: 0, zen: 0 }, muted: false };
}
export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const data = JSON.parse(raw);
    return { ...blank(), ...data, unlocked: { ...blank().unlocked, ...(data.unlocked || {}) } };
  } catch { return blank(); }
}
export function saveProgress(progress) {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { /* private mode */ }
}
export function recordResult(progress, timeline, roomIndex, stars, score) {
  const key = `${timeline}:${roomIndex}`;
  progress.stars[key] = Math.max(progress.stars[key] || 0, stars);
  progress.bestScore[key] = Math.max(progress.bestScore[key] || 0, score);
  if (stars > 0) {
    progress.unlocked[timeline] = Math.max(progress.unlocked[timeline] || 0, Math.min(11, roomIndex + 1));
  }
  saveProgress(progress);
}
export function totalStars(progress, timeline) {
  let n = 0;
  for (let i = 0; i < 12; i++) n += progress.stars[`${timeline}:${i}`] || 0;
  return n;
}
export function starsFor(progress, timeline, roomIndex) {
  return progress.stars[`${timeline}:${roomIndex}`] || 0;
}
// 3 stars: fast and clean. 2: finished with room to spare. 1: finished.
export function awardStars({ finished, mistakes, hintsUsed, timeLeft, timeTotal, timeline }) {
  if (!finished) return 0;
  const clean = mistakes <= 2 && hintsUsed === 0;
  const swift = timeline === 'zen' || timeLeft > timeTotal * 0.35;
  if (clean && swift) return 3;
  if (mistakes <= 5 && hintsUsed <= 1) return 2;
  return 1;
}
