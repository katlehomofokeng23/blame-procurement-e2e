import { test, expect } from '../support/fixtures';
import { tab } from '../support/ui';

test.describe('Dashboard header', () => {
  test.beforeEach(async ({ dashboard }) => {
    await dashboard.goto();
  });

  test('[HDR-01] toggles the archived tender view and back', async ({ dashboard }) => {
    await expect(dashboard.archiveToggle(false)).toBeVisible();

    await dashboard.archiveToggle(false).click();
    await expect(dashboard.archiveToggle(true)).toBeVisible();

    await dashboard.archiveToggle(true).click();
    await expect(dashboard.archiveToggle(false)).toBeVisible();
  });

  test('[HDR-02] hides the archive toggle outside the Tender Board tab', async ({ dashboard }) => {
    // The control is rendered only while activeTab === 'kanban'.
    await dashboard.openTab('Calendar');
    await expect(dashboard.archiveToggle(false)).toHaveCount(0);
  });

  test('[HDR-03] disables tender creation while viewing archived tenders', async ({ dashboard }) => {
    await expect(dashboard.createTenderButton).toBeEnabled();

    await dashboard.archiveToggle(false).click();
    await expect(dashboard.createTenderButton).toBeDisabled();
  });

  test('[HDR-04] opens and closes the notifications popover', async ({ dashboard, page }) => {
    await dashboard.notificationsButton.click();

    // Radix Popover content is exposed as a dialog.
    const popover = page.getByRole('dialog');
    await expect(popover).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(popover).toBeHidden();
  });

  test('[HDR-05] Settings navigates to the settings page', async ({ dashboard, page }) => {
    // This is a route change, not an in-place panel.
    await dashboard.settingsButton.click();
    await expect(page).toHaveURL(/\/settings/);
  });

  test('[HDR-06] returning from settings restores the dashboard', async ({ dashboard, page }) => {
    await dashboard.settingsButton.click();
    await expect(page).toHaveURL(/\/settings/);

    await page.goBack();
    await expect(tab(page, 'Tender Board')).toBeVisible();
  });
});
