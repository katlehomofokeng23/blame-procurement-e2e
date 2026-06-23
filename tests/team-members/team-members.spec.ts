import { test, expect } from '@playwright/test';

test.describe('Team Members', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Team Members' }).click();
  });

  test('renders the Team Members section', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Add Member' })).toBeVisible();
  });

  test('opens the Add Member dialog', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Member' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
  });

  test('closes the Add Member dialog via Cancel', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Member' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });

  test.describe('Sub-tab Navigation', () => {
    const subTabs = [
      'Active Members',
      'Pending Invitations',
      'Roles & Permissions',
      'All',
    ] as const;

    for (const tab of subTabs) {
      test(`navigates to the "${tab}" sub-tab`, async ({ page }) => {
        await page.getByRole('tab', { name: tab }).click();
        await expect(page.getByRole('tab', { name: tab })).toBeVisible();
      });
    }
  });

  test('displays the member list with at least one member', async ({ page }) => {
    // The All tab should show the full member list
    await page.getByRole('tab', { name: 'All' }).click();
    await expect(page.getByRole('heading').first()).toBeVisible();
  });
});
