import { test, expect } from '../support/fixtures';

/**
 * Tender Sourcing (src/components/tender-sourcing/TenderSourcing.tsx).
 *
 * The keyword UI here is the org's saved keyword set with Clear All / Select All
 * toggles. The "Manage Keywords" + "Enter keyword..." flow that older recordings
 * captured belongs to onboarding (src/components/onboarding/OnboardingKeywords.tsx),
 * not to this screen.
 */
test.describe('Tender Sourcing', () => {
  test.beforeEach(async ({ onTab }) => {
    await onTab('Tender Sourcing');
  });

  test('[SRC-01] shows the tender search box', async ({ page }) => {
    await expect(
      page.getByPlaceholder('Search tenders e.g. software, construction, consulting...'),
    ).toBeVisible();
  });

  test('[SRC-02] reports totals for found and shortlisted tenders', async ({ page }) => {
    await expect(page.getByText('Total Found')).toBeVisible();
    await expect(page.getByText('Shortlisted', { exact: true }).first()).toBeVisible();
  });

  test('[SRC-03] accepts a search term', async ({ page }) => {
    const search = page.getByPlaceholder('Search tenders e.g. software, construction, consulting...');

    await search.fill('software');
    await expect(search).toHaveValue('software');
  });

  test('[SRC-04] toggles the saved keyword filters off and on', async ({ page }) => {
    const clearAll = page.getByRole('button', { name: 'Clear All' });
    const selectAll = page.getByRole('button', { name: 'Select All' });

    test.skip(
      !(await clearAll.count()) && !(await selectAll.count()),
      'this org has no saved sourcing keywords',
    );

    if (await clearAll.count()) {
      // All keywords active → clearing them should offer Select All instead.
      await clearAll.click();
      await expect(selectAll).toBeVisible();
      await selectAll.click();
      await expect(clearAll).toBeVisible();
    } else {
      await selectAll.click();
      await expect(clearAll).toBeVisible();
    }
  });

  test('[SRC-05] paginates results when there are any', async ({ page }) => {
    const pagination = page.getByText(/Showing \d+ to \d+ of/);
    test.skip(!(await pagination.count()), 'no sourced tenders to paginate');

    await expect(pagination).toBeVisible();
  });
});
