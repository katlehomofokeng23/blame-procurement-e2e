import { test, expect } from '@playwright/test';

test.describe('Tender Board – Tasks', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Tender Board' }).click();
    await page.getByRole('tab', { name: 'Tasks', exact: true }).click();
  });

  // ─── Task creation ────────────────────────────────────────────────────────

  test('[TSK-03] opens the Create Task modal', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Task' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('[TSK-03] closes the Create Task modal via Close button', async ({ page }) => {
    await page.getByRole('button', { name: 'Create Task' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });

  // ─── Search ───────────────────────────────────────────────────────────────

  test('[TSK-04] task search input is accessible and accepts focus', async ({ page }) => {
    const searchInput = page.getByRole('textbox', { name: 'Search tasks by name or' });
    await searchInput.click();
    await expect(searchInput).toBeFocused();
  });

  // ─── Row expand / collapse ────────────────────────────────────────────────

  test('[TSK-06] can expand and collapse tender rows using the chevron', async ({ page }) => {
    const chevron = page.locator('.lucide.lucide-chevron-down').first();
    await expect(chevron).toBeVisible();

    // Four interactions: expand → collapse → expand → collapse
    await chevron.click();
    await chevron.click();
    await chevron.click();
    await chevron.click();
  });

  // ─── Period / Sprint view ─────────────────────────────────────────────────

  test('[TSK-07] can switch between Sprint, Weekly, Monthly, and Quarterly views', async ({ page }) => {
    // Expand the section that reveals the period tabs
    await page.locator('.lucide.lucide-chevron-down').first().click();

    const periodTabs = ['Sprint', 'Weekly', 'Monthly', 'Quarterly'] as const;
    for (const tab of periodTabs) {
      await page.getByRole('tab', { name: tab }).click();
      await expect(page.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
    }
  });

  test('[TSK-08] can navigate calendar periods with Previous / Next and a date picker', async ({ page }) => {
    await page.getByRole('button', { name: 'Previous' }).click();
    await page.getByRole('button', { name: 'Next' }).click();

    const dateInput = page.locator('input[type="date"]');
    await dateInput.fill('2026-06-16');
    await expect(dateInput).toHaveValue('2026-06-16');
  });

  // ─── Sprint goals ─────────────────────────────────────────────────────────

  test('[TSK-09] can add a sprint goal', async ({ page }) => {
    const goalInput = page.getByRole('textbox', { name: 'Add a goal…' });
    await goalInput.fill('Clay Onboarding');
    await page.getByRole('button', { name: 'Add', exact: true }).click();

    await expect(page.getByText('Clay Onboarding')).toBeVisible();
  });

  // ─── Board vs All Tasks view ──────────────────────────────────────────────

  test('[TSK-10] can switch between Board and All Tasks views', async ({ page }) => {
    await page.getByRole('tab', { name: 'Board', exact: true }).click();
    await expect(page.getByRole('tab', { name: 'Board', exact: true })).toHaveAttribute('aria-selected', 'true');

    await page.getByRole('tab', { name: 'All Tasks' }).click();
    await expect(page.getByRole('tab', { name: 'All Tasks' })).toHaveAttribute('aria-selected', 'true');
  });

  // ─── Done visibility toggle ───────────────────────────────────────────────

  test('[TSK-11] toggles the visibility of Done tasks', async ({ page }) => {
    const doneShown = page.getByRole('button', { name: 'Done shown' });
    const showDone = page.getByRole('button', { name: 'Show done' });

    // Initial state: Done tasks are visible
    await expect(doneShown).toBeVisible();

    await doneShown.click();
    await expect(showDone).toBeVisible();

    await showDone.click();
    await expect(doneShown).toBeVisible();
  });

  // ─── Member filter (direct URL) ───────────────────────────────────────────

  test.describe('[TSK-12] Member filter via direct URL', () => {
    // This test overrides beforeEach by navigating directly to the tasks view
    test('opens the member filter dropdown', async ({ page }) => {
      await page.goto('/dashboard?view=tasks');

      const memberFilter = page.getByRole('combobox').filter({ hasText: 'All members' });
      await memberFilter.click();
      await expect(memberFilter).toBeVisible();

      // Dismiss the dropdown
      await page.locator('html').click();
    });
  });

  // ─── Row action menu ─────────────────────────────────────────────────────

  test('[TSK-13] opens and cancels a row action menu', async ({ page }) => {
    // Icon-only button (no text) at index 3 opens a row context menu
    await page.getByRole('button').filter({ hasText: /^$/ }).nth(3).click();
    await expect(page.getByRole('button', { name: 'Cancel' })).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Cancel' })).not.toBeVisible();
  });
});
