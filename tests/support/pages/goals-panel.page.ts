import { Page, Locator, expect } from '@playwright/test';
import { selectTab } from '../ui';

/**
 * The Goals panel on the Tasks board (src/components/tasks/GoalsPanel.tsx).
 *
 * A <Collapsible> that starts OPEN (`useState(true)`), holding the period tabs,
 * the goal composer, and — for every period except Sprint — a prev/next period
 * navigator. Sprint goals are pinned to the active sprint and therefore have no
 * navigator.
 */
export class GoalsPanel {
  constructor(private readonly page: Page) {}

  static readonly PERIODS = ['Sprint', 'Weekly', 'Monthly', 'Quarterly'] as const;

  /** Header button text mirrors state: "Collapse" while open, "Expand" while closed. */
  toggle(open = true): Locator {
    return this.page.getByRole('button', { name: open ? 'Collapse' : 'Expand', exact: true });
  }

  get heading(): Locator {
    return this.page.getByText('Goals', { exact: true }).first();
  }

  showPeriod(period: (typeof GoalsPanel.PERIODS)[number]): Promise<void> {
    return selectTab(this.page, period);
  }

  get goalInput(): Locator {
    return this.page.getByPlaceholder('Add a goal…');
  }

  get addButton(): Locator {
    return this.page.getByRole('button', { name: 'Add', exact: true });
  }

  /** Period navigator — absent on the Sprint tab by design. */
  get previousPeriod(): Locator {
    return this.page.getByRole('button', { name: 'Previous', exact: true });
  }

  get nextPeriod(): Locator {
    return this.page.getByRole('button', { name: 'Next', exact: true });
  }

  /** Weekly renders <input type="date">; monthly/quarterly render type="month". */
  periodInput(kind: 'date' | 'month'): Locator {
    return this.page.locator(`input[type="${kind}"]`);
  }

  // ─── Goal lifecycle ──────────────────────────────────────────────────────

  goalRow(text: string): Locator {
    return this.page.locator('div').filter({ hasText: text }).last();
  }

  async addGoal(text: string): Promise<void> {
    await this.goalInput.fill(text);
    await expect(this.addButton).toBeEnabled();
    await this.addButton.click();
    await expect(this.page.getByText(text, { exact: true })).toBeVisible();
  }

  /**
   * Goals persist to the org, so anything a test adds must be removed again.
   * Each row carries an aria-label="Delete goal" trash button; scope to the row
   * holding our text so we never delete a real goal.
   */
  async deleteGoal(text: string): Promise<void> {
    const label = this.page.getByText(text, { exact: true });
    if (!(await label.count())) return;

    const row = label.first().locator(
      'xpath=ancestor::*[.//button[@aria-label="Delete goal"]][1]',
    );
    await row.getByRole('button', { name: 'Delete goal' }).click();
    await expect(this.page.getByText(text, { exact: true })).toHaveCount(0);
  }
}
