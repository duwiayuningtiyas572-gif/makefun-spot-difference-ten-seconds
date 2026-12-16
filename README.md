# makefun-spot-difference-ten-seconds

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/duwiayuningtiyas572-gif/makefun-spot-difference-ten-seconds/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/duwiayuningtiyas572-gif/makefun-spot-difference-ten-seconds/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**TEN SECONDS LATER: the right room is ten seconds in the future, so every
difference is a cause you must name — 12 rooms, 156 changes, 6 causes, 48
witness cards, 3 timelines.**

Ordinary spot-the-difference asks *where* something changed. This one asks
*why*. The left panel is a room **NOW**; the right panel is the same room
**ten seconds later**, clock and all. Click a difference and the game will
not lock it in until you name its cause: **MOVED, VANISHED, APPEARED,
RECOLOURED, TURNED or RELABELLED**. A correct cause stamps a gold marker with
the cause printed on it and climbs your streak; a wrong cause costs time and
leaves the marker open. Four witnesses per room will testify about what they
saw — three are honest, one is lying, and the stamp only lands after you
have used the card.

## What's inside

- **12 rooms** — bakery at dawn, train platform, greenhouse, old library,
  aquarium hall, night market, lighthouse keeper's room, observatory, repair
  workshop, rooftop garden, tram depot and the clockmaker's shop — each with
  its own palette, dressing and labelled props.
- **156 changes**, exactly 13 per room, exercising all **6 causes** in every
  room, growing subtler as decoy dressing thickens.
- **48 witness cards**, 4 per room, pointing at real changes (or lying).
- **3 timelines**: Story (36 campaign stars), Timed (shrinking clocks,
  double streak points) and Zen (no clock at all).
- Shrinking-ring hints, a ×2 zoom lens (hold Space or right mouse), full
  keyboard play (arrows + Enter, 1–6 name causes, H hint, P pause, M mute),
  procedural WebAudio chimes that rise with your streak, particles,
  campaign progress in localStorage, pause and restart.
- Vanilla JavaScript on one canvas, split into one-job modules under
  `game/src/` (`rooms`, `causes`, `props`, `renderer`, `input`, `audio`,
  `particles`, `campaign`, `shots`, `main`). No libraries, no network
  requests, every scene painted procedurally.

## Run it

Serve the `game/` folder with any static server and open it in a desktop
browser, or hand the entry in exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically with `game/index.html?shot=1..4`,
and `?test=1` runs a headless cold-play self-test (menu → play → wrong and
right causes → hint → witness → solved room → next room, then all 12 rooms
solved end to end).

---

<sub>Entered on [make.fun](https://make.fun/?ref=duwi-ayuningtiyas&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
