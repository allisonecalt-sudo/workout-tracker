// guided-series.ts — a step that is ONE timer walking through several short moves (v80, Dec 29 2026).
// Pure data + pure functions, no DOM.
//
// WHAT: the 8-move side-lying hip series, 30 s a move, one side, 10 s to roll over, then the other side.
// Which move is live is read off the countdown alone (like the apartment routine), so it is still ONE
// exercise in the workout: no extra steps, nothing for the step engine to know about.
// WHY: her PT sent the video "4 minute hip exercise" (Dec 28 2026) and Allison asked for it in the app.
// She lies on her side with the phone on the floor, so each move is also said out loud (`voice`).
// Source, move by move: https://youtu.be/nNWTNTZahaE (MLH Physiotherapy & Sports Injury Clinic). The video
// shows one side only.

export type SeriesSegment = { name: string; cue: string; sec: number; voice: string };
export type GuidedSeries = { moves: readonly SeriesSegment[]; turn: SeriesSegment };
export type SeriesPosition = {
  /** index in seriesSegments(): 0..n-1 side 1, n the roll-over, n+1..2n side 2 */
  segment: number;
  seg: SeriesSegment;
  /** 1 or 2; the roll-over belongs to side 1 */
  side: 1 | 2;
  /** which move of the list (null on the roll-over) */
  move: number | null;
  leftSec: number;
  /** what comes after this one, null on the last move */
  next: string | null;
};

const SEC = 30;
const move = (name: string, cue: string, clip: string): SeriesSegment => ({
  name,
  cue,
  sec: SEC,
  voice: `./assets/voice/hip-series-${clip}.mp3`,
});

export const HIP_SERIES_NAME = 'Side-lying hip series';

export const GUIDED_SERIES: Readonly<Record<string, GuidedSeries>> = {
  [HIP_SERIES_NAME]: {
    moves: [
      move('Clamshell', 'Feet together. Open and close the top knee.', '1'),
      move('Clamshell, feet apart', 'Same move, top foot held an inch above the bottom one.', '2'),
      move('Toe taps behind', 'Keep the knee still. Tap your toe behind you.', '3'),
      move('Straight leg, turn it', 'Leg straight and lifted. Turn the toes up, then down.', '4'),
      move('Straight leg back', 'Leg straight. Take it straight back, hips still.', '5'),
      move('Small circles in front', 'Leg straight, a little in front of you. Small circles.', '6'),
      move(
        'Knee lifts, rolled forward',
        'Roll toward the floor. Top foot on the back of the other leg. Lift the knee.',
        '7'
      ),
      move(
        'Hold it up',
        'Stay rolled forward, knee bent, foot lifted off the other leg. Hold.',
        '8'
      ),
    ],
    turn: {
      name: 'Roll over',
      cue: 'Other side now. Same eight moves.',
      sec: 10,
      voice: './assets/voice/hip-series-turn.mp3',
    },
  },
};

export function guidedSeriesFor(name: string | undefined): GuidedSeries | null {
  return name !== undefined ? (GUIDED_SERIES[name] ?? null) : null;
}

export function seriesSegments(s: GuidedSeries): SeriesSegment[] {
  return [...s.moves, s.turn, ...s.moves];
}

export function seriesTotalSec(s: GuidedSeries): number {
  return seriesSegments(s).reduce((sum, x) => sum + x.sec, 0);
}

/** Where she is, `elapsedSec` into the series. Clamped, so 0:00 still reads as the last move. */
export function seriesPosition(s: GuidedSeries, elapsedSec: number): SeriesPosition {
  const all = seriesSegments(s);
  const elapsed = Math.min(Math.max(0, elapsedSec), seriesTotalSec(s) - 1);
  let start = 0;
  let segment = 0;
  while (segment < all.length - 1 && elapsed >= start + all[segment]!.sec) {
    start += all[segment]!.sec;
    segment += 1;
  }
  const seg = all[segment]!;
  const n = s.moves.length;
  return {
    segment,
    seg,
    side: segment <= n ? 1 : 2,
    move: segment === n ? null : segment < n ? segment : segment - n - 1,
    leftSec: start + seg.sec - elapsed,
    next: all[segment + 1]?.name ?? null,
  };
}

/** Stopped part-way: carry on from the START of the move she was in (a half move is done again). */
export function seriesResumeSec(s: GuidedSeries, heldSec: number): number {
  if (heldSec <= 0 || heldSec >= seriesTotalSec(s)) return 0;
  const { segment } = seriesPosition(s, heldSec);
  return seriesSegments(s)
    .slice(0, segment)
    .reduce((sum, x) => sum + x.sec, 0);
}
