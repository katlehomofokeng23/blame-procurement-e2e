import { test as base, expect } from '@playwright/test';
import { DashboardPage } from './pages/dashboard.page';
import { TenderBoardPage } from './pages/tender-board.page';
import { GoalsPanel } from './pages/goals-panel.page';
import { DocumentLibraryPage } from './pages/document-library.page';
import { CVStudioPage } from './pages/cv-studio.page';

type Fixtures = {
  dashboard: DashboardPage;
  board: TenderBoardPage;
  goals: GoalsPanel;
  library: DocumentLibraryPage;
  cvStudio: CVStudioPage;
  /** Dashboard already open on the given tab. */
  onTab: (name: string) => Promise<void>;
};

export const test = base.extend<Fixtures>({
  dashboard: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  board: async ({ page }, use) => {
    await use(new TenderBoardPage(page));
  },
  goals: async ({ page }, use) => {
    await use(new GoalsPanel(page));
  },
  library: async ({ page }, use) => {
    await use(new DocumentLibraryPage(page));
  },
  cvStudio: async ({ page }, use) => {
    await use(new CVStudioPage(page));
  },

  /**
   * Opens the dashboard and switches to `name`, skipping the test when that tab
   * is gated away from the signed-in user. A missing permission is a property of
   * the account under test, not a defect, so it should not read as a failure.
   */
  onTab: async ({ dashboard }, use) => {
    await use(async (name: string) => {
      await dashboard.goto();
      test.skip(
        !(await dashboard.hasTab(name)),
        `"${name}" tab is not available to this account (permission or feature flag)`,
      );
      await dashboard.openTab(name);
    });
  },
});

export { expect };
