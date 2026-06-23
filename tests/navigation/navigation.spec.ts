import { test, expect } from '@playwright/test';

const MAIN_TABS = [
  'Tender Board',
  'Tender Sourcing',
  'Team Members',
  'Document Library',
  'Calendar',
  'SME Assistance',
  'Analytics',
  'CRM',
] as const;

test.describe('[NAV-01] Main Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
  });

  for (const tabName of MAIN_TABS) {
    test(`selects the "${tabName}" tab`, async ({ page }) => {
      await page.getByRole('tab', { name: tabName }).click();
      // aria-selected is the standard indicator for the active tab
      await expect(page.getByRole('tab', { name: tabName })).toHaveAttribute('aria-selected', 'true');
    });
  }

  test('all main tabs are visible and reachable in sequence', async ({ page }) => {
    for (const tabName of MAIN_TABS) {
      const tab = page.getByRole('tab', { name: tabName });
      await expect(tab).toBeVisible();
      await tab.click();
    }
  });
});
