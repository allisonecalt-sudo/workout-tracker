// paths.ts — Round 3's three time paths (v73, Nov 11 2026). Pure logic, no DOM.
//
// What this is: the pick on the pre-workout page — 38 / 48 / 60 minutes — and
// the one function that turns a workout plus a pick into the workout she
// actually does today.
// Why it exists: her words (Wed Nov 11 2026): "each one has 30,45,hour and i
// click the path" · "if im goign to show up it needs to be realistic". It
// replaces the old Lite chip (Lite = one round less; the paths do that job
// better). The old `lite_day` column and `state.liteDay` still exist: "Finish
// here" and "Log what I did" set it, and old sessions keep showing it.
// What's decided: a workout with `paths` lists its `main` moves in PRIORITY
// order. 38 -> the first 3, 48 -> the first 4, 60 -> all of them plus the
// optional move(s). The ride (the 'Outdoor walk' step — that exact name, the
// cardio lanes key off it) gets the path's minutes. No pick = 48 (v77: or the workout's
// own `paths.defaultPath`: Workout C, the long ride, says 60). A workout with an EMPTY
// `main` (C) simply stays empty at every path: only the ride minutes change. D and every
// R1/R2 week have no `paths`, so they pass through untouched.
// What's next: the pick is saved as workout_sessions.session_path
// ('38' | '48' | '60'; migrations/2026-11-11-v73-session-path.sql).
// Links: second-brain projects/workout-tracker/R3-PLAN-2026-11-11.md (BUILD SPEC v73).

import type { Exercise, PathId, Workout } from './program.js';

export const PATH_IDS: readonly PathId[] = ['38', '48', '60'];

/** Start without a pick means this path. */
export const DEFAULT_PATH: PathId = '48';

/** v77 (Nov 22 2026): the path a no-tap Start means for THIS workout: its own `paths.defaultPath`
 * when it has one (Workout C, the long ride: 60 = her usual 45-min ride), else the global 48.
 * Every place that used DEFAULT_PATH to decide a no-tap Start goes through here. */
export function defaultPathFor(w: Workout | null | undefined): PathId {
  return w?.paths?.defaultPath ?? DEFAULT_PATH;
}

/** v77 fix round: a ride day = a Round 3 workout with no strength moves (Workout C from Round 3 Week 2:
 * the long ride + her stretches). It reads "Ride" not "Warm-up", has no reps line and never "steps". */
export function isRideDay(w: Workout): boolean {
  return w.paths !== undefined && w.main.length === 0;
}

/** How many of the priority-ordered `main` moves each path shows (60 = all). */
export const PATH_MOVE_COUNT: Record<PathId, number> = { '38': 3, '48': 4, '60': Infinity };

/** v81: how many main moves THIS workout shows on a path: its own `paths.moves`, else PATH_MOVE_COUNT. */
export function pathMoveCount(w: Workout, p: PathId): number {
  return w.paths?.moves?.[p] ?? PATH_MOVE_COUNT[p];
}

export function isPathId(v: unknown): v is PathId {
  return v === '38' || v === '48' || v === '60';
}

export function pathLabel(p: PathId): string {
  return `${p} min`;
}

/** The workout she does today: `w` cut to `path` (null = the default, 48).
 * A workout with no `paths` comes back as the very same object. */
export function workoutForPath(w: Workout, path: PathId | null): Workout {
  const spec = w.paths;
  if (!spec) return w;
  const p = path ?? defaultPathFor(w);
  const count = pathMoveCount(w, p);
  const main: Exercise[] = [
    ...w.main.slice(0, count),
    ...(p === '60' ? (spec.optional ?? []) : []),
  ];
  const rideMin = spec.rideMin[p];
  return {
    ...w,
    description: w.description.replace(/~\d+\s*min/, `~${p} min`),
    warmup: w.warmup.map((ex) =>
      ex.name === 'Outdoor walk' ? { ...ex, reps: `${rideMin} min` } : ex
    ),
    main,
    cooldown: repeatStretches(w.cooldown, spec.stretchSets?.[p] ?? 1),
  };
}

/** v80: the `repeats` stretches, `sets` times each ("3 × 30 sec"). Once = the very same list. */
function repeatStretches(cooldown: Exercise[], sets: number): Exercise[] {
  if (sets <= 1) return cooldown;
  return cooldown.map((ex) => (ex.repeats ? { ...ex, reps: `${sets} × ${ex.reps ?? ''}` } : ex));
}
