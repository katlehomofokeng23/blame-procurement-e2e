import { Page, BrowserContext, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export const AUTH_FILE = 'playwright/.auth/user.json';

/**
 * Toasts render their message twice — once as visible text and once inside an
 * aria-live status region for screen readers — so any match must be narrowed.
 */
export const authError = (page: Page) =>
  page.getByText(/invalid login credentials/i).first();

/** Drives the sign-in form and waits for the dashboard to become interactive. */
export async function signIn(page: Page, email?: string, password?: string): Promise<void> {
  const user = email ?? process.env.TEST_EMAIL;
  const pass = password ?? process.env.TEST_PASSWORD;

  expect(user, 'TEST_EMAIL must be set in .env').toBeTruthy();
  expect(pass, 'TEST_PASSWORD must be set in .env').toBeTruthy();

  await page.goto('/auth');
  await page.getByRole('textbox', { name: 'Email' }).fill(user!);
  await page.getByRole('textbox', { name: 'Password' }).fill(pass!);
  await page.getByRole('button', { name: 'Sign In' }).click();

  // Report rejected credentials as such instead of as a navigation timeout.
  await expect
    .poll(
      async () =>
        (await authError(page).isVisible().catch(() => false))
          ? 'rejected'
          : /dashboard/.test(page.url())
            ? 'signed-in'
            : 'pending',
      { timeout: 30_000, message: 'waiting for sign-in to resolve' },
    )
    .toBe('signed-in');

  await expect(page.getByRole('tab', { name: 'Tender Board', exact: true })).toBeVisible();
}

/** Writes the context's cookies/localStorage to the shared auth file. */
export async function persistSession(context: BrowserContext): Promise<void> {
  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
  await context.storageState({ path: AUTH_FILE });
}

/**
 * Signs in again and republishes the shared session file.
 *
 * The app calls `supabase.auth.signOut()` with no scope argument, which defaults
 * to a GLOBAL sign-out: every refresh token for the account is revoked, not just
 * this browser's. Any spec that logs out therefore invalidates the session that
 * `auth.setup.ts` saved for all the other specs. Whoever logs out must mint a
 * fresh session afterwards so the rest of the suite is unaffected by run order.
 */
export async function restoreSharedSession(context: BrowserContext): Promise<void> {
  const page = await context.newPage();
  try {
    await signIn(page);
    await persistSession(context);
  } finally {
    await page.close();
  }
}
