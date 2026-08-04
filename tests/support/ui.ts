import { Page, Locator, expect } from '@playwright/test';

/**
 * Role helpers.
 *
 * The app builds on shadcn/Radix. Two different primitives back its modals and
 * they expose DIFFERENT ARIA roles:
 *
 *   <Dialog>       → role="dialog"        (forms: Create Task, Move document, …)
 *   <AlertDialog>  → role="alertdialog"   (destructive confirms: Delete, …)
 *
 * `getByRole('dialog')` does NOT match an alertdialog. Mixing them up is what
 * made the previous suite report "the dialog container lacks a semantic role".
 */

/** A shadcn `<Dialog>` — form/content modals. */
export const dialog = (page: Page, name?: string | RegExp): Locator =>
  name ? page.getByRole('dialog', { name }) : page.getByRole('dialog');

/** A shadcn `<AlertDialog>` — destructive confirmation prompts. */
export const alertDialog = (page: Page, name?: string | RegExp): Locator =>
  name ? page.getByRole('alertdialog', { name }) : page.getByRole('alertdialog');

/** Either kind of modal — useful when a flow may raise one or the other. */
export const anyModal = (page: Page): Locator =>
  page.locator('[role="dialog"], [role="alertdialog"]');

/**
 * Radix tabs mark the selected trigger with aria-selected="true".
 * Tab labels frequently share prefixes ("Tasks" vs "All Tasks"), so every
 * lookup is exact by default.
 */
export const tab = (scope: Page | Locator, name: string): Locator =>
  scope.getByRole('tab', { name, exact: true });

export async function selectTab(scope: Page | Locator, name: string): Promise<void> {
  const target = tab(scope, name);
  await target.click();
  await expect(target).toHaveAttribute('aria-selected', 'true');
}

/**
 * Several dashboard tabs sit behind <PermissionGuard> or a feature flag and are
 * simply absent for users who lack the permission. Tests that target them ask
 * this first so a permission gap reads as "skipped", not "failed".
 */
export async function isTabPresent(scope: Page | Locator, name: string): Promise<boolean> {
  return (await tab(scope, name).count()) > 0;
}

/** Unique, greppable value for anything a test creates, so cleanup can find it. */
export const E2E_PREFIX = 'E2E';
export const uniqueLabel = (what: string): string =>
  `${E2E_PREFIX}-${what}-${Date.now()}`;
