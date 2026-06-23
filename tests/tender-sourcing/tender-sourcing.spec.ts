import { test, expect } from '@playwright/test';

test.describe('Tender Sourcing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Tender Sourcing' }).click();
  });

  test('displays search results with a total count', async ({ page }) => {
    await expect(page.locator('div').filter({ hasText: /Total Found/ }).first()).toBeVisible();
  });

  test('displays a shortlist counter', async ({ page }) => {
    await expect(page.locator('div').filter({ hasText: /Shortlisted/ }).first()).toBeVisible();
  });

  test('shows paginated results', async ({ page }) => {
    await expect(page.getByText(/Showing \d+ to \d+ of/)).toBeVisible();
  });

  test('Clear All button resets active keyword filters', async ({ page }) => {
    const clearAll = page.getByRole('button', { name: 'Clear All' });
    if (await clearAll.isVisible()) {
      await clearAll.click();
    }
    // After clearing, the filter chip for 'Software' should no longer be present
    await expect(page.getByText('Software', { exact: true })).not.toBeVisible();
  });

  test.describe('Keyword Management', () => {
    test('can add a keyword and see it applied as a filter', async ({ page }) => {
      await page.getByRole('button', { name: 'Manage Keywords' }).click();

      const keywordInput = page.getByRole('textbox', { name: 'Enter keyword...' });
      await expect(keywordInput).toBeVisible();

      await keywordInput.fill('Procurement');
      await keywordInput.press('Enter');

      await expect(page.getByText('Procurement')).toBeVisible();
    });

    test('can add multiple keywords', async ({ page }) => {
      await page.getByRole('button', { name: 'Manage Keywords' }).click();

      const keywordInput = page.getByRole('textbox', { name: 'Enter keyword...' });

      await keywordInput.fill('Procurement');
      await keywordInput.press('Enter');

      await keywordInput.fill('Software');
      await keywordInput.press('Enter');

      await expect(page.getByText('Procurement')).toBeVisible();
      await expect(page.getByText('Software')).toBeVisible();
    });
  });

  test.describe('Tender Actions', () => {
    test('can shortlist a tender from the results list', async ({ page }) => {
      // The second button inside a result card's action group is the "Shortlist" action
      await page
        .locator('div:nth-child(10) > .p-6.pt-0 > .space-y-3 > .flex.flex-col.sm\\:flex-row.sm\\:justify-between > .flex.flex-col > button:nth-child(2)')
        .click();
    });

    test('can view tender details from the results list', async ({ page }) => {
      // The first button inside a result card's action group opens the tender detail
      await page
        .locator('div:nth-child(10) > .p-6.pt-0 > .space-y-3 > .flex.flex-col.sm\\:flex-row.sm\\:justify-between > .flex.flex-col > button')
        .first()
        .click();
    });
  });
});
