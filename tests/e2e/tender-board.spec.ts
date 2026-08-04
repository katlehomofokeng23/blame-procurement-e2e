import { test, expect } from '../support/fixtures';
import { TenderBoardPage } from '../support/pages/tender-board.page';
import { dialog, tab } from '../support/ui';

test.describe('Tender Board', () => {
  test.beforeEach(async ({ dashboard }) => {
    await dashboard.goto();
    await dashboard.openTab('Tender Board');
  });

  test('[TB-01] defaults to the Tenders board', async ({ page }) => {
    await expect(tab(page, 'Tenders')).toHaveAttribute('aria-selected', 'true');
  });

  for (const type of TenderBoardPage.BOARD_TYPES) {
    test(`[TB-02] switches to the ${type} board`, async ({ board }) => {
      await board.showBoard(type);
    });
  }

  test('[TB-03] visits every board type in sequence', async ({ board }) => {
    for (const type of TenderBoardPage.BOARD_TYPES) {
      await board.showBoard(type);
    }
  });

  test('[TB-04] shows a board-specific search placeholder', async ({ board }) => {
    await board.showBoard('Tenders');
    await expect(board.searchInput('tenders')).toBeVisible();

    await board.showBoard('Tasks');
    await expect(board.searchInput('tasks')).toBeVisible();
  });

  test('[TB-05] hides the search box on the Suppliers board', async ({ board, page }) => {
    await board.showBoard('Suppliers');
    await expect(page.getByPlaceholder(/^Search (tenders|tasks)/)).toHaveCount(0);
  });

  test('[TB-06] hides the board-type switcher while viewing archived tenders', async ({ dashboard, page }) => {
    await dashboard.archiveToggle(false).click();
    await expect(tab(page, 'Tasks')).toHaveCount(0);
  });

  test.describe('Create New Tender', () => {
    test('[TB-07] opens the Create New Tender dialog', async ({ dashboard, page }) => {
      await dashboard.createTenderButton.click();
      await expect(dialog(page, /Create New Tender/)).toBeVisible();
    });

    test('[TB-08] dismisses the Create New Tender dialog with Escape', async ({ dashboard, page }) => {
      await dashboard.createTenderButton.click();
      const modal = dialog(page, /Create New Tender/);
      await expect(modal).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(modal).toBeHidden();
    });
  });
});
