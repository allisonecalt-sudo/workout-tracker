// tests/screens/round4.spec.ts — v78 (Dec 27 2026): Round 4 Week 1 at phone size. The logic half is
// tests/round4.test.ts. Her real last week (A Nov 24, B Nov 27, C Nov 28) is behind her.

import { test, expect } from '@playwright/test';
import { mockDate } from '../helpers';

const row = (id: string, date: string, workout: string): Record<string, unknown> => ({
  id,
  date,
  workout,
  capacityBefore: null,
  capacityAfter: null,
  wallSitSec: 0,
  backPain: null,
  word: '',
  synced: true,
  sessionPath: '60',
});

test.describe('v78 — Round 4 on the phone', () => {
  test.use({ viewport: { width: 412, height: 915 } });

  test.beforeEach(async ({ page }) => {
    await mockDate(page, '2026-12-27T13:30:00.000Z');
    await page.addInitScript(
      (rows) => {
        window.localStorage.clear();
        window.localStorage.setItem('workout-tracker:logs', JSON.stringify(rows));
      },
      [
        row('a', '2026-11-24T15:55:40.563Z', 'A'),
        row('b', '2026-11-27T10:32:55.650Z', 'B'),
        row('c', '2026-11-28T17:50:26.560Z', 'C'),
      ]
    );
    await page.goto('/');
  });

  test('Home: Week 1, 0 of 3, no D, C is Hips + Core', async ({ page }) => {
    await expect(page.locator('#week-title')).toContainText('Week 1');
    await expect(page.locator('#week-count')).toHaveText('0 of 3 · A, B and C to go');
    await expect(page.locator('button[data-workout="D"]')).toHaveCount(0);
    await expect(page.locator('button.home-chip[data-workout="C"]')).toContainText('Hips + Core');
    await page.screenshot({ path: 'test-results/r4-home.png' });
  });

  test('C opens with all three paths, and its first page offers the elliptical', async ({
    page,
  }) => {
    await page.locator('button.home-chip[data-workout="C"]').click();
    const app = page.locator('#app');
    for (const p of ['38', '48', '60']) await expect(app).toContainText(p);
    await page.screenshot({ path: 'test-results/r4-prelog-c.png' });
  });

  test('v81: the path chips count the moves: A 4 / 5 / 6+, C 3 / 4 / 5+', async ({ page }) => {
    await page.locator('button[data-workout="A"]').first().click();
    const sub = page.locator('.path-chip-sub');
    await expect(sub).toHaveText(['ride 10 · 4 moves', 'ride 12 · 5 moves', 'ride 15 · 6 moves+']);
    // a right / left pair is named once
    await expect(page.locator('#app')).toContainText(
      'new tonight: quad stretch · calf stretch on wall · calf stretch, knee bent'
    );
    await page.screenshot({ path: 'test-results/r4-prelog-a.png', fullPage: true });
    await page.goto('/');
    await page.locator('button.home-chip[data-workout="C"]').click();
    await expect(sub).toHaveText(['ride 10 · 3 moves', 'ride 12 · 4 moves', 'ride 15 · 5 moves+']);
  });

  test('v80: C runs the hip series as one timer that says each move, stops and carries on; the stretch list says 30 s x 2', async ({
    page,
  }) => {
    // Every clip the page asks for, in order.
    await page.addInitScript(() => {
      const w = window as unknown as { __clips: string[]; Audio: unknown };
      w.__clips = [];
      w.Audio = class {
        paused = true;
        constructor(src: string) {
          w.__clips.push(src.split('/').pop()!);
        }
        addEventListener(): void {}
        pause(): void {}
        play(): Promise<void> {
          return Promise.resolve();
        }
      };
      // the test moves the clock itself: Date.now() + a jump
      const real = Date.now.bind(Date);
      const jump = window as unknown as { __jump: number };
      jump.__jump = 0;
      Date.now = () => real() + jump.__jump * 1000;
    });
    await page.goto('/');
    const jump = (sec: number): Promise<void> =>
      page.evaluate((s) => {
        (window as unknown as { __jump: number }).__jump += s;
      }, sec);
    const clips = (): Promise<string[]> =>
      page.evaluate(() => (window as unknown as { __clips: string[] }).__clips);

    await page.locator('button.home-chip[data-workout="C"]').click();
    await page.locator('#begin').click();
    const hip = page.locator('.exercise-name', { hasText: 'Side-lying hip series' });
    const go = page.locator('#ww-elliptical, #ride-numbers-skip, #next');
    for (let i = 0; i < 8 && !(await hip.isVisible()); i++) await go.first().click();
    await expect(page.locator('.exercise-name')).toHaveText('Side-lying hip series');
    const strip = page.locator('.guided-series');
    await expect(strip).toContainText('Starts with');
    await expect(strip.locator('.cardio-seg-item')).toHaveCount(8);
    await page.screenshot({ path: 'test-results/r4-hip-ready.png' });
    await page.screenshot({ path: 'test-results/r4-hip-ready-full.png', fullPage: true });

    await page.locator('#start-timed').click();
    await jump(5); // the 3-2-1
    await expect(strip).toContainText('Right now · first side');
    await expect(strip.locator('.cardio-seg-now')).toHaveText('Clamshell');
    await expect(strip).toBeInViewport({ ratio: 0.9 });
    await jump(62);
    await expect(strip.locator('.cardio-seg-now')).toHaveText('Toe taps behind');
    await page.screenshot({ path: 'test-results/r4-hip-running.png' });
    expect(await clips()).toEqual(['hip-series-1.mp3', 'hip-series-3.mp3']);

    // Stop part-way: Keep going picks up at the start of that move.
    await page.locator('#timer-pip').click();
    await page.locator('#stop-timed').click();
    await expect(page.locator('#start-timed')).toHaveText('Keep going');
    await expect(page.locator('#start-timed')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.timer-idle')).toHaveText('7:10');
    await page.screenshot({ path: 'test-results/r4-hip-stopped.png' });
    await page.locator('#start-timed').click();
    await jump(5);
    await expect(strip).toContainText('Right now · first side');
    await expect(strip.locator('.cardio-seg-now')).toHaveText('Toe taps behind');
    await jump(182);
    await expect(strip.locator('.cardio-seg-now')).toHaveText('Roll over');
    await page.screenshot({ path: 'test-results/r4-hip-turn.png' });
    await jump(12);
    await expect(strip).toContainText('Right now · second side');
    await jump(300);
    await expect(page.locator('.timer-held')).toHaveText('✓ both sides');
    await page.screenshot({ path: 'test-results/r4-hip-done.png' });

    // On to the stretches: the 48 path does the leg ones twice.
    for (let i = 0; i < 12; i++) {
      if (await page.locator('.stretch-list').isVisible()) break;
      await page.locator('#next').click();
    }
    const quad = page.locator('.stretch-row', { hasText: 'Quad stretch' });
    await expect(quad.locator('.stretch-reps')).toHaveText('~30 s × 2 each side');
    await expect(page.locator('.subtitle')).toHaveText(
      'The time is on each row — no timer, go by feel.'
    );
    await expect(
      page.locator('.stretch-row', { hasText: 'Doorway pec stretch' }).locator('.stretch-reps')
    ).toHaveText('~45 s');
    await page.screenshot({ path: 'test-results/r4-stretches.png', fullPage: true });
  });

  test('v79: B offers 1-4 kg on hinge, row and press, and saves what she picked', async ({
    page,
  }) => {
    await page.locator('button.home-chip[data-workout="B"]').click();
    await page.locator('#begin').click();
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      if (await page.locator('#save-log').isVisible()) break;
      const nameEl = page.locator('.exercise-name').first();
      const name = (await nameEl.isVisible()) ? ((await nameEl.textContent()) ?? '') : '';
      if (!seen.has(name) && name.toLowerCase().includes('hinge')) {
        await expect(page.locator('[data-move-load]')).toHaveCount(5);
        await expect(page.locator('[data-move-load="2kg"]')).toHaveAttribute(
          'aria-pressed',
          'true'
        );
        await page.locator('[data-move-load="3kg"]').click();
        await expect(page.locator('[data-move-load="3kg"]')).toHaveAttribute(
          'aria-pressed',
          'true'
        );
        await page.screenshot({ path: 'test-results/r4-hinge.png' });
      }
      if (!seen.has(name) && name === 'One-arm dumbbell row') {
        await expect(page.locator('[data-arm-load]')).toHaveCount(4);
        await page.locator('[data-arm-load="4kg"]').click();
      }
      if (!seen.has(name) && name === 'Floor press') {
        await page.locator('[data-move-load="1kg"]').click(); // lighter than the plan is saved as lighter
      }
      seen.add(name);
      if (await page.locator('#ww-elliptical').isVisible()) {
        await page.locator('#ww-elliptical').click();
        continue;
      }
      const next = page.locator('#next, #ride-numbers-skip, #start-round-2');
      if (!(await next.first().isVisible())) break;
      await next.first().click();
    }
    await page.locator('#save-log').click();
    await expect(page.locator('#week-title')).toBeVisible();
    const log = await page.evaluate(
      () =>
        (
          JSON.parse(localStorage.getItem('workout-tracker:logs') ?? '[]') as {
            date: string;
            armFeel?: string;
            moveFeel?: string;
          }[]
        ).sort((a, b) => b.date.localeCompare(a.date))[0]!
    );
    expect(log.armFeel).toBe('row=@4kg');
    expect(log.moveFeel).toContain('bodyweighthiphinge=@3kg');
    expect(log.moveFeel).toContain('floorpress=@1kg');
  });
});
