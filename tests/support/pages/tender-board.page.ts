import { Page, Locator, expect } from '@playwright/test';
import { selectTab } from '../ui';

/**
 * The Kanban board inside the dashboard's Tender Board tab
 * (src/components/KanbanBoard.tsx).
 *
 * Board type defaults to 'tenders'. The board-type switcher is hidden entirely
 * while the archived view is on (`!showArchived`).
 */
export class TenderBoardPage {
  constructor(private readonly page: Page) {}

  static readonly BOARD_TYPES = ['Tenders', 'Tasks', 'Suppliers'] as const;

  showBoard(type: (typeof TenderBoardPage.BOARD_TYPES)[number]): Promise<void> {
    return selectTab(this.page, type);
  }

  /** Placeholder text is board-specific — see KanbanBoard.tsx. */
  searchInput(type: 'tenders' | 'tasks'): Locator {
    return this.page.getByPlaceholder(
      type === 'tenders' ? 'Search tenders...' : 'Search tasks by name or description...',
    );
  }

  /**
   * The inline clear (X) button, rendered inside the search field's wrapper only
   * while the field holds a value. It carries no accessible name, so it is
   * located relative to the input it belongs to.
   */
  clearSearchButton(type: 'tenders' | 'tasks'): Locator {
    return this.searchInput(type).locator('..').getByRole('button');
  }

  get createTaskButton(): Locator {
    return this.page.getByRole('button', { name: 'Create Task' });
  }

  // ─── Tasks board ─────────────────────────────────────────────────────────

  /** 'Board' (default) or 'All Tasks'. */
  showTaskView(view: 'Board' | 'All Tasks'): Promise<void> {
    return selectTab(this.page, view);
  }

  /**
   * `showDone` initialises to false, so the control reads "Show done" on a
   * fresh load and flips to "Done shown" once enabled.
   */
  doneToggle(shown = false): Locator {
    return this.page.getByRole('button', {
      name: shown ? 'Done shown' : 'Show done',
      exact: true,
    });
  }

  /** Assignee <Select>; placeholder "All members". */
  get memberFilter(): Locator {
    return this.page.getByRole('combobox').filter({ hasText: /All members|member/i }).first();
  }

  async openTasksBoard(): Promise<void> {
    await this.showBoard('Tasks');
    await expect(this.createTaskButton).toBeVisible();
  }
}
