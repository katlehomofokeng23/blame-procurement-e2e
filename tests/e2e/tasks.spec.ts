import { test, expect } from '../support/fixtures';
import { dialog, tab } from '../support/ui';

test.describe('Tasks board', () => {
  test.beforeEach(async ({ dashboard, board }) => {
    await dashboard.goto();
    await dashboard.openTab('Tender Board');
    await board.openTasksBoard();
  });

  // ─── Create task ─────────────────────────────────────────────────────────

  test('[TSK-01] opens the Create New Task dialog', async ({ board, page }) => {
    await board.createTaskButton.click();
    await expect(dialog(page, /Create New Task/)).toBeVisible();
  });

  test('[TSK-02] dismisses the Create New Task dialog without saving', async ({ board, page }) => {
    await board.createTaskButton.click();
    const modal = dialog(page, /Create New Task/);
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  // ─── Search ──────────────────────────────────────────────────────────────

  test('[TSK-03] accepts a task search term and reports a result count', async ({ board, page }) => {
    const search = board.searchInput('tasks');
    await search.fill('zzz-no-such-task-zzz');

    // KanbanBoard renders "Found N task(s) matching ..." beneath the input.
    await expect(page.getByText(/Found \d+ tasks? matching/)).toBeVisible();
  });

  test('[TSK-04] clears the search term with the inline clear button', async ({ board, page }) => {
    const search = board.searchInput('tasks');
    await search.fill('temporary search');
    await expect(page.getByText(/Found \d+ tasks? matching/)).toBeVisible();

    // The clear button only renders while the field has a value.
    await board.clearSearchButton('tasks').click();

    await expect(search).toHaveValue('');
    await expect(page.getByText(/Found \d+ tasks? matching/)).toHaveCount(0);
  });

  // ─── Board / All Tasks views ─────────────────────────────────────────────

  test('[TSK-05] defaults to the Board view', async ({ page }) => {
    await expect(tab(page, 'Board')).toHaveAttribute('aria-selected', 'true');
  });

  test('[TSK-06] switches between Board and All Tasks', async ({ board }) => {
    await board.showTaskView('All Tasks');
    await board.showTaskView('Board');
  });

  // ─── Done visibility ─────────────────────────────────────────────────────

  test('[TSK-07] toggles completed tasks in and out of view', async ({ board }) => {
    // showDone starts false, so the control offers to show them.
    await expect(board.doneToggle(false)).toBeVisible();

    await board.doneToggle(false).click();
    await expect(board.doneToggle(true)).toBeVisible();

    await board.doneToggle(true).click();
    await expect(board.doneToggle(false)).toBeVisible();
  });

  // ─── Assignee filter ─────────────────────────────────────────────────────

  test('[TSK-08] opens the member filter and offers "All members"', async ({ board, page }) => {
    await board.memberFilter.click();

    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible();
    await expect(listbox.getByRole('option', { name: 'All members' })).toBeVisible();

    await page.keyboard.press('Escape');
  });

  test('[TSK-09] keeps "All members" as the default filter', async ({ board }) => {
    await expect(board.memberFilter).toContainText('All members');
  });
});
