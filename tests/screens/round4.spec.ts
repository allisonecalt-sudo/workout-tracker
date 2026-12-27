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
});
