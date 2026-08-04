import { test, expect } from '../support/fixtures';
import { signIn, authError, restoreSharedSession } from '../support/session';

test.describe('Authentication', () => {
  test.describe('Sign in', () => {
    // Exercise the real sign-in form, so start with no stored session.
    test.use({ storageState: { cookies: [], origins: [] } });

    test('[AUTH-01] signs in with valid credentials and lands on the dashboard', async ({ page }) => {
      await signIn(page);
      await expect(page).toHaveURL(/dashboard/);
    });

    test('[AUTH-02] rejects invalid credentials and stays on the auth page', async ({ page }) => {
      await page.goto('/auth');

      await page.getByRole('textbox', { name: 'Email' }).fill('not-a-real-user@example.com');
      await page.getByRole('textbox', { name: 'Password' }).fill('definitely-wrong-password');
      await page.getByRole('button', { name: 'Sign In' }).click();

      await expect(authError(page)).toBeVisible();
      await expect(page).toHaveURL(/\/auth/);
    });

    test('[AUTH-03] offers a Sign Up tab alongside Sign In', async ({ page }) => {
      await page.goto('/auth');

      await expect(page.getByRole('tab', { name: 'Sign In', exact: true })).toBeVisible();
      await page.getByRole('tab', { name: 'Sign Up', exact: true }).click();

      await expect(page.getByPlaceholder('First Name')).toBeVisible();
      await expect(page.getByPlaceholder('Last Name')).toBeVisible();
    });
  });

  /**
   * Signing out is destructive to the WHOLE suite: the app calls
   * `supabase.auth.signOut()` without a scope, which revokes every refresh token
   * for the account — including the one auth.setup.ts saved for the other specs.
   *
   * These tests therefore sign in for themselves, and mint a replacement shared
   * session afterwards so the suite is order-independent.
   */
  test.describe('Sign out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });
    test.describe.configure({ mode: 'serial' });

    test.afterAll(async ({ browser }) => {
      const context = await browser.newContext();
      try {
        await restoreSharedSession(context);
      } finally {
        await context.close();
      }
    });

    test('[AUTH-04] signs out and returns to the auth page', async ({ page, dashboard }) => {
      await signIn(page);

      await dashboard.logoutButton.click();
      await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
    });

    test('[AUTH-05] blocks dashboard access once signed out', async ({ page, dashboard }) => {
      await signIn(page);

      await dashboard.logoutButton.click();
      await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();

      await page.goto('/dashboard');

      // An unauthenticated visitor must never reach the board.
      await expect(page.getByRole('tab', { name: 'Tender Board', exact: true })).toHaveCount(0);
    });
  });
});
