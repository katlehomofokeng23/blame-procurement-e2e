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

test('[TSK-07] can switch between Sprint, Weekly, Monthly, and Quarterly views', async ({ page }: { page: Page }) => {
  await page.goto('https://www.blame.co.za/');

  const tabs: string[] = ['Tasks', 'Sprint', 'Weekly', 'Monthly', 'Quarterly'];

  for (const tabName of tabs) {
    await page.getByRole('tab', { name: tabName }).click();
  }
});

test('[TSK-08] can navigate calendar periods with Previous / Next and select a date', async ({ page }) => {
  await page.goto('/dashboard');

  await page.getByRole('tab', { name: 'Calendar' }).click();

  await page.getByRole('button', { name: 'Go to previous month' }).click();
  await page.getByRole('button', { name: 'Go to next month' }).click();

  await page.getByRole('gridcell', { name: '16', exact: true }).click();

  await expect(page.getByRole('gridcell', { name: '16', exact: true })).toBeVisible();
});

  // ─── Sprint goals ─────────────────────────────────────────────────────────

  test('[TSK-09] can add a sprint goal', async ({ page }) => {
  const goalName = `Clay Onboarding ${Date.now()}`;

  const goalInput = page.getByRole('textbox', { name: 'Add a goal…' });

  await goalInput.fill(goalName);
  await page.getByRole('button', { name: 'Add', exact: true }).click();

  await expect(page.getByText(goalName)).toBeVisible();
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
  const showDone = page.getByRole('button', { name: 'Show done', exact: true });
  const doneShown = page.getByRole('button', { name: 'Done shown', exact: true });

  await expect(showDone).toBeVisible();
  await showDone.click();

  await expect(doneShown).toBeVisible();
  await doneShown.click();
  await expect(showDone).toBeVisible();
});
  // ─── Member filter (direct URL) ───────────────────────────────────────────

  test('[TSK-12] opens the member filter dropdown', async ({ page }) => {
  const memberFilter = page.getByRole('combobox');

  await expect(memberFilter).toBeVisible();
  await memberFilter.click();

  const allMembers = page.getByText('All members', { exact: true }).last();

  await expect(allMembers).toBeVisible();
  await allMembers.click();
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
