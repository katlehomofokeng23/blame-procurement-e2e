import { test, expect } from '@playwright/test';

test.describe('Tender Board', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Tender Board' }).click();
  });

  test.describe('[TB-SUB-01] Sub-tab Navigation', () => {
    const subTabs = ['Tenders', 'Tasks', 'Suppliers'] as const;

    // exact: true is required — the Tasks panel contains an 'All Tasks' tab,
    // so a substring match on 'Tasks' resolves to two elements (strict mode violation)
    for (const tab of subTabs) {
      test(`navigates to the "${tab}" sub-tab`, async ({ page }) => {
        await page.getByRole('tab', { name: tab, exact: true }).click();
        await expect(page.getByRole('tab', { name: tab, exact: true })).toHaveAttribute('aria-selected', 'true');
      });
    }

    test('can visit all Tender Board sub-tabs in sequence', async ({ page }) => {
      for (const tab of subTabs) {
        await page.getByRole('tab', { name: tab, exact: true }).click();
        await expect(page.getByRole('tab', { name: tab, exact: true })).toBeVisible();
      }
    });
  });

  test.describe('[TDR-01] Create New Tender', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('tab', { name: 'Tasks', exact: true }).click();
    });

    test('opens the Create New Tender modal', async ({ page }) => {
      await page.getByRole('button', { name: 'Create New Tender' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();
    });

    test('closes the Create New Tender modal via the Close button', async ({ page }) => {
      await page.getByRole('button', { name: 'Create New Tender' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();

      await page.getByRole('button', { name: 'Close' }).click();
      await expect(page.getByRole('dialog')).not.toBeVisible();
    });
  });
});
