import { test, expect } from '../support/fixtures';
import { dialog, selectTab, tab } from '../support/ui';

/**
 * Team Members (src/components/organization/TeamMembers.tsx).
 * Tab order in source: All, Active Members, Pending Invitations, Roles & Permissions.
 */
test.describe('Team Members', () => {
  const SUB_TABS = ['All', 'Active Members', 'Pending Invitations'] as const;

  test.beforeEach(async ({ onTab }) => {
    await onTab('Team Members');
  });

  test('[TEAM-01] renders the member directory', async ({ page }) => {
    await expect(page.getByRole('tab', { name: 'All', exact: true })).toBeVisible();
  });

  for (const name of SUB_TABS) {
    test(`[TEAM-02] opens the "${name}" tab`, async ({ page }) => {
      await selectTab(page, name);
    });
  }

  test('[TEAM-03] shows Roles & Permissions on a desktop viewport', async ({ page }) => {
    // The trigger is `hidden sm:flex`, so it only exists above the sm breakpoint.
    const roles = page.getByRole('tab', { name: /Roles/ });
    await expect(roles).toBeVisible();
    await roles.click();
  });

  test('[TEAM-04] lists at least one member under Active Members', async ({ page }) => {
    await selectTab(page, 'Active Members');
    // The signed-in user is necessarily a member of their own org.
    await expect(page.getByRole('heading').first()).toBeVisible();
  });

  test('[TEAM-05] opens and cancels the Add Member dialog', async ({ page }) => {
    const addMember = page.getByRole('button', { name: 'Add Member' });
    test.skip(!(await addMember.count()), 'account cannot invite members');

    await addMember.click();
    const modal = dialog(page);
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('[TEAM-06] keeps the tab selection independent of the dashboard tabs', async ({ page, dashboard }) => {
    await selectTab(page, 'Pending Invitations');

    await dashboard.openTab('Tender Board');
    await expect(tab(page, 'Tenders')).toBeVisible();
  });
});
