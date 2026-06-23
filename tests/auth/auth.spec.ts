import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  /**
   * AUTH-02 — Login
   * Runs with an empty session so we're testing the login page itself.
   */
  test.describe('Login', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('[AUTH-02] can log in with valid credentials', async ({ page }) => {
      await page.goto('/auth');

      await page.getByRole('textbox', { name: 'Email' }).fill(process.env.TEST_EMAIL!);
      await page.getByRole('textbox', { name: 'Password' }).fill(process.env.TEST_PASSWORD!);
      await page.getByRole('button', { name: 'Sign In' }).click();

      await expect(page).toHaveURL(/dashboard/);
      await expect(page.getByRole('tab', { name: 'Tender Board' })).toBeVisible();
    });
  });

  /**
   * AUTH-03 — Logout
   * Starts authenticated (via storageState from the setup project).
   */
  test.describe('Logout', () => {
    test('[AUTH-03] can log out and be redirected to the login page', async ({ page }) => {
      await page.goto('/dashboard');
      await page.getByRole('button', { name: 'Logout' }).click();

      await expect(page).toHaveURL(/auth/);
      await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
    });
  });
});
