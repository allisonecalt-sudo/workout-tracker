// tests/round4.test.ts — v78 (Dec 27 2026): Round 4 Week 1, coming back after about 4 weeks off. Pure logic,
// runs in Node (the screen half is tests/screens/round4.spec.ts).
//
// WHAT: the row's moves on all three paths, the elliptical on every workout with no long ride, the
// lighter numbers, "of 3" with no D, and the week clock opening Round 4 after an empty stretch.
// WHY: her words, Sun Dec 27 2026 (quoted above the row in program.ts).

import { test, expect } from '@playwright/test';
import {
  PROGRAM,
  R4_RIDE_NOTE,
  planForWeekKey,
  weekCountsOutOf3,
  type Exercise,
  type PathId,
  type Workout,
} from '../program';
import { defaultPathFor, isRideDay, workoutForPath } from '../paths';
import { RIDE_NOTES, applyDayMode } from '../day-mode';
import { startArmLoad, startMoveLoads } from '../workout-feel';
import { isValidMoveFeelString, moveFeelSummary, withLoads } from '../move-feel';
import { shownWeek, type WeekClockInput } from '../program-week';
import type { LogEntry } from '../types';

const W = PROGRAM.find((wp) => wp.round === 4 && wp.weekNum === 1)!;
const IDS = ['A', 'B', 'C'] as const;
const names = (w: Workout): string[] => w.main.map((e) => e.name);
const onPath = (id: 'A' | 'B' | 'C', p: PathId): string[] =>
  names(workoutForPath(W.workouts[id], p));

test.describe('v78 — Round 4 Week 1 is written', () => {
  test('the moves on each path: 38 = 3, 48 = 4, 60 = all', () => {
    expect(onPath('A', '38')).toEqual(['Chair squat', 'Band row', 'Incline push-up on fists']);
    expect(onPath('A', '48').slice(3)).toEqual(['Full dead bug']);
    expect(onPath('A', '60').slice(4)).toEqual(['Glute bridges', 'Band pull-apart', 'Hammer curl']);
    expect(onPath('B', '38')).toEqual([
      'Bodyweight hip hinge',
      'One-arm dumbbell row',
      'IWYT raises',
    ]);
    expect(onPath('B', '48').slice(3)).toEqual(['Floor press']);
    expect(onPath('B', '60').slice(4)).toEqual([
      'Bird dog',
      'Supported split squat',
      'Hammer curl',
    ]);
    expect(onPath('C', '38')).toEqual([
      'Side-lying clamshells',
      'Band pull-apart',
      'Side plank on knees',
    ]);
    expect(onPath('C', '48').slice(3)).toEqual(['Floor press']);
    expect(onPath('C', '60').slice(4)).toEqual(['Supported split squat']);
  });

  test('the elliptical starts every workout: 10 / 12 / 15 min, never a long ride', () => {
    for (const id of IDS) {
      const w = W.workouts[id];
      expect(isRideDay(w)).toBe(false);
      expect(defaultPathFor(w)).toBe('48');
      expect(w.warmup[0]!.name).toBe('Outdoor walk'); // the cardio slot the elliptical lane lives in
      expect(w.warmup[0]!.notes).toBe(R4_RIDE_NOTE);
      expect(
        (['38', '48', '60'] as const).map((p) => workoutForPath(w, p).warmup[0]!.reps)
      ).toEqual(['10 min', '12 min', '15 min']);
    }
    expect(RIDE_NOTES).toContain(R4_RIDE_NOTE);
  });

  test('lighter: no rep ranges, 1 kg curls, 2 kg at most, no weight on the squat', () => {
    const all: Exercise[] = IDS.flatMap((id) => [
      ...W.workouts[id].main,
      ...(W.workouts[id].paths?.optional ?? []),
    ]);
    for (const ex of all) {
      expect(ex.reps, ex.name).not.toMatch(/\d–\d/);
      expect(ex.reps, ex.name).not.toMatch(/\b[3-9] kg/);
    }
    const reps = (name: string): string => all.find((e) => e.name === name)!.reps!;
    expect(reps('Hammer curl')).toContain('1 kg');
    expect(reps('Chair squat')).toContain('no weight');
    const clam = all.find((e) => e.name === 'Side-lying clamshells')!;
    expect(clam.notes).toContain('<strong>10 each side</strong>');
    expect(clam.notes).not.toContain('12 each side');
  });

  test('a knee day still takes her off the elliptical', () => {
    const w = applyDayMode(workoutForPath(W.workouts.C, '48'), 'knee');
    expect(w.warmup[0]!.notes).toContain('The elliptical sits this one out');
  });

  test('the curl chip opens at the 1 kg the plan says, although 2 kg was last used', () => {
    const logs = [
      { id: 'b', date: '2026-11-27T10:32:55.650Z', workout: 'B', armFeel: 'curl=@2kg;row=@2kg' },
    ] as unknown as LogEntry[];
    const now = new Date('2026-12-30T18:00:00+02:00');
    const plan = '10 · 1 kg · thumbs up';
    expect(startArmLoad(logs, null, plan, now)).toEqual({ curl: '1kg', row: '2kg' });
    expect(startArmLoad(logs, null, '10–15 · 2 kg · thumbs up', now).curl).toBe('2kg');
    // v79: once she has curled this round, last used wins (3 kg is a weight she has now)
    const later = [
      ...logs,
      { id: 'r4', date: '2026-12-28T16:00:00.000Z', workout: 'A', armFeel: 'curl=easy@3kg' },
    ] as unknown as LogEntry[];
    expect(startArmLoad(later, null, plan, now).curl).toBe('3kg');
    expect(startArmLoad(logs, null).curl).toBe('2kg');
  });
});

test.describe('v79 — 1 to 4 kg on every move that uses a weight', () => {
  const now = new Date('2026-12-30T18:00:00+02:00');
  const moves = IDS.flatMap((id) => W.workouts[id].main);

  test('opens on the plan: hinge and press 2 kg, squat none; then on what she used this round', () => {
    expect(startMoveLoads([], moves, now)).toEqual({
      bodyweighthiphinge: '2kg',
      floorpress: '2kg',
      chairsquat: 'none',
    });
    const logs = [
      { id: 'old', date: '2026-11-27T10:00:00.000Z', moveFeel: 'floorpress=easy@4kg' },
      { id: 'new', date: '2026-12-28T10:00:00.000Z', moveFeel: 'bodyweighthiphinge=@3kg' },
    ] as unknown as LogEntry[];
    const loads = startMoveLoads(logs, moves, now);
    expect(loads['bodyweighthiphinge']).toBe('3kg');
    expect(loads['floorpress']).toBe('2kg'); // an older round's weight does not carry over
  });

  test('the saved string carries the weight, passes the live CHECK shape, and a hurt move has none', () => {
    const s = withLoads('floorpress=right;ride=easy@12min;chairsquat=hurt', {
      floorpress: '3kg',
      chairsquat: '1kg',
      bodyweighthiphinge: '4kg',
    })!;
    expect(s).toBe('floorpress=right@3kg;ride=easy@12min;chairsquat=hurt;bodyweighthiphinge=@4kg');
    expect(isValidMoveFeelString(s)).toBe(true);
    expect(withLoads(null, {})).toBeNull();
    expect(moveFeelSummary('floorpress=right@3kg;bodyweighthiphinge=@4kg', (x) => x)).toBe(
      'floorpress right 3 kg · bodyweighthiphinge 4 kg'
    );
  });
});

test.describe('v78 — the week clock after the break', () => {
  const log = (id: string, date: string, workout: string): LogEntry =>
    ({ id, date, workout }) as unknown as LogEntry;
  // Her real last week: A Tue Nov 24, B Fri Nov 27, C Sat Nov 28, then nothing.
  const at = (iso: string): WeekClockInput => ({
    logs: [
      log('a', '2026-11-24T15:55:40.563Z', 'A'),
      log('b', '2026-11-27T10:32:55.650Z', 'B'),
      log('c', '2026-11-28T17:50:26.560Z', 'C'),
    ],
    moves: [],
    now: new Date(iso),
  });

  test('Sunday Dec 27 opens Round 4 Week 1, empty; the day before is still Round 3', () => {
    expect(shownWeek(at('2026-12-27T15:30:00+02:00')).key).toEqual({ round: 4, week: 1 });
    expect(shownWeek(at('2026-12-26T12:00:00+02:00')).key.round).toBe(3);
  });

  test('counts out of 3 with no D, and a later week repeats Week 1 until she writes it', () => {
    expect(W.cIsRide).toBeUndefined();
    expect(weekCountsOutOf3({ round: 4, week: 1 })).toBe(true);
    expect(weekCountsOutOf3({ round: 4, week: 2 })).toBe(true);
    expect(planForWeekKey({ round: 4, week: 2 }).repeatsWeek).toBe(1);
  });
});
