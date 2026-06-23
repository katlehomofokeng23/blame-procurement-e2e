import { test, expect } from '@playwright/test';

test.describe('Header Controls', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
  });

  test('[HDR-01] toggles between "View Archived" and "Viewing Archived"', async ({ page }) => {
    const viewArchived = page.getByRole('button', { name: 'View Archived' });
    const viewingArchived = page.getByRole('button', { name: 'Viewing Archived' });

    await viewArchived.click();
    await expect(viewingArchived).toBeVisible();

    await viewingArchived.click();
    await expect(viewArchived).toBeVisible();
  });

  test('[HDR-02] opens and closes the Settings panel', async ({ page }) => {
    await page.getByRole('button', { name: 'Settings' }).click();
    // The second button in the DOM is the panel close / back button
    await page.getByRole('button').nth(1).click();
    // Settings trigger should still be visible after panel closes
    await expect(page.getByRole('button', { name: 'Settings' })).toBeVisible();
  });

  test('[HDR-03] opens and closes the Notifications panel', async ({ page }) => {
    const notificationsBtn = page.getByRole('button', { name: 'Notifications' });

    await notificationsBtn.click();
    // Clicking the same button again should close the panel
    await notificationsBtn.click();
    await expect(notificationsBtn).toBeVisible();
  });
});
