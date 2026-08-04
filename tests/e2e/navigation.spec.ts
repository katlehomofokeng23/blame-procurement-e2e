import { test, expect } from '../support/fixtures';
import { DashboardPage } from '../support/pages/dashboard.page';
import { tab } from '../support/ui';

/**
 * Dashboard tab navigation (src/pages/Index.tsx).
 *
 * Only "Tender Board" and "Calendar" render unconditionally; everything else is
 * wrapped in <PermissionGuard> or gated behind a feature flag, so the tab list
 * legitimately differs per account.
 *
 * There is no "SME Assistance" tab — the source disables it explicitly and keeps
 * the component only for the standalone /sme-assistance route, which is covered
 * separately below.
 */
test.describe('Dashboard navigation', () => {
  test.beforeEach(async ({ dashboard }) => {
    await dashboard.goto();
  });

  for (const name of DashboardPage.ALWAYS_ON) {
    test(`[NAV-01] "${name}" tab is always available and selectable`, async ({ dashboard, page }) => {
      await expect(tab(page, name)).toBeVisible();
      await dashboard.openTab(name);
    });
  }

  for (const name of DashboardPage.GATED) {
    test(`[NAV-02] "${name}" tab opens when the account has access`, async ({ dashboard }) => {
      test.skip(
        !(await dashboard.hasTab(name)),
        `"${name}" is gated off for this account`,
      );
      await dashboard.openTab(name);
    });
  }

  test('[NAV-03] defaults to the Tender Board tab on a fresh session', async ({ page }) => {
    // activeTab is seeded from sessionStorage, which a new context never carries.
    await expect(tab(page, 'Tender Board')).toHaveAttribute('aria-selected', 'true');
  });

  test('[NAV-04] keeps the selected tab across a reload', async ({ dashboard, page }) => {
    await dashboard.openTab('Calendar');
    await page.reload();

    // sessionStorage survives a reload within the same tab.
    await expect(tab(page, 'Calendar')).toHaveAttribute('aria-selected', 'true');
  });

  test('[NAV-05] does not render a disabled SME Assistance tab', async ({ page }) => {
    await expect(page.getByRole('tab', { name: 'SME Assistance' })).toHaveCount(0);
  });

  test('[NAV-06] SME Assistance is reachable at its own route', async ({ page }) => {
    await page.goto('/sme-assistance');
    await expect(page.getByRole('heading', { name: 'SME Assistance' }).first()).toBeVisible();
  });
});
