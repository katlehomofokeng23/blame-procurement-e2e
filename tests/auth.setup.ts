import { test as setup } from '@playwright/test';
import { signIn, persistSession } from './support/session';

/**
 * Signs in once and stores the session for every other spec.
 *
 * Note: storageState captures cookies + localStorage only. The dashboard keeps
 * its active tab in sessionStorage, which is NOT carried over — so every test
 * reliably starts on the default "Tender Board" tab.
 */
setup('authenticate', async ({ page, context }) => {
  await signIn(page);
  await persistSession(context);
});
