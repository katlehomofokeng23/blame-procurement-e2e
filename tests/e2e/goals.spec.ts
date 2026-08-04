import { test, expect } from '../support/fixtures';
import { GoalsPanel } from '../support/pages/goals-panel.page';
import { uniqueLabel, tab } from '../support/ui';

/**
 * Goals panel on the Tasks board (src/components/tasks/GoalsPanel.tsx).
 *
 * Goals are org-wide records, so every test that adds one removes it again in a
 * finally block — otherwise repeated runs silt up the real board.
 */
test.describe('Sprint & period goals', () => {
  test.beforeEach(async ({ dashboard, board }) => {
    await dashboard.goto();
    await dashboard.openTab('Tender Board');
    await board.openTasksBoard();
  });

  test('[GOAL-01] renders the Goals panel expanded by default', async ({ goals }) => {
    // GoalsPanel seeds its Collapsible with useState(true).
    await expect(goals.toggle(true)).toBeVisible();
    await expect(goals.goalInput).toBeVisible();
  });

  test('[GOAL-02] collapses and re-expands the panel', async ({ goals }) => {
    await goals.toggle(true).click();
    await expect(goals.goalInput).toBeHidden();

    await goals.toggle(false).click();
    await expect(goals.goalInput).toBeVisible();
  });

  for (const period of GoalsPanel.PERIODS) {
    test(`[GOAL-03] switches to the ${period} goals tab`, async ({ goals }) => {
      await goals.showPeriod(period);
    });
  }

  test('[GOAL-04] adds a goal and then removes it', async ({ goals }) => {
    const name = uniqueLabel('goal');

    try {
      await goals.addGoal(name);
    } finally {
      await goals.deleteGoal(name);
    }
  });

  test('[GOAL-05] disables Add while the composer is empty', async ({ goals }) => {
    await expect(goals.goalInput).toHaveValue('');
    await expect(goals.addButton).toBeDisabled();
  });

  // ─── Period navigation ───────────────────────────────────────────────────

  test('[GOAL-06] steps the weekly period backwards and forwards', async ({ goals }) => {
    await goals.showPeriod('Weekly');

    const dateInput = goals.periodInput('date');
    await expect(dateInput).toBeVisible();
    const startingWeek = await dateInput.inputValue();

    await goals.previousPeriod.click();
    await expect(dateInput).not.toHaveValue(startingWeek);

    await goals.nextPeriod.click();
    await expect(dateInput).toHaveValue(startingWeek);
  });

  test('[GOAL-07] jumps the weekly period to a chosen date', async ({ goals }) => {
    await goals.showPeriod('Weekly');

    const dateInput = goals.periodInput('date');
    await dateInput.fill('2026-06-16');
    await expect(dateInput).toHaveValue('2026-06-16');
  });

  test('[GOAL-08] uses a month picker for monthly goals', async ({ goals }) => {
    await goals.showPeriod('Monthly');

    // Monthly and quarterly render <input type="month">, not type="date".
    await expect(goals.periodInput('month')).toBeVisible();
    await expect(goals.periodInput('date')).toHaveCount(0);
  });

  test('[GOAL-09] omits period navigation on the Sprint tab', async ({ goals, page }) => {
    await goals.showPeriod('Sprint');

    // Sprint goals are pinned to the active sprint, so there is nothing to page through.
    await expect(goals.previousPeriod).toHaveCount(0);
    await expect(goals.nextPeriod).toHaveCount(0);
    await expect(tab(page, 'Sprint')).toHaveAttribute('aria-selected', 'true');
  });
});
