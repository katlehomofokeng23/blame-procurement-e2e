import { Page, Locator, expect } from '@playwright/test';
import { selectTab, isTabPresent, tab } from '../ui';

/**
 * The dashboard (src/pages/Index.tsx).
 *
 * Tab state lives in React state mirrored to sessionStorage — NOT the URL.
 * There is no `?view=` parameter; deep-linking to a tab is not supported, so
 * every navigation here goes through the tab list.
 */
export class DashboardPage {
  constructor(private readonly page: Page) {}

  /** Tabs always rendered for any member of an org. */
  static readonly ALWAYS_ON = ['Tender Board', 'Calendar'] as const;

  /**
   * Tabs wrapped in <PermissionGuard> or a feature flag. Present only when the
   * signed-in user holds the permission, so tests must probe before asserting.
   */
  static readonly GATED = [
    'Tender Sourcing',   // sourcing:search
    'Team Members',      // org:view_members
    'Document Library',  // documents:view
    'Company Profile',   // org:edit_profile
    'Analytics',         // org:view_analytics
    'HR',                // ledger:view + `hr` feature flag
    'CRM',               // `sales_pipeline` feature flag
  ] as const;

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
    // The org lookup gates the whole tab list; Tender Board is the one tab
    // every member sees, so it marks "dashboard is interactive".
    await expect(tab(this.page, 'Tender Board')).toBeVisible();
  }

  openTab(name: string): Promise<void> {
    return selectTab(this.page, name);
  }

  hasTab(name: string): Promise<boolean> {
    return isTabPresent(this.page, name);
  }

  // ─── Header controls ──────────────────────────────────────────────────────

  /**
   * Label flips between "View Archived" and "Viewing Archived" with the state.
   * Only rendered while the Tender Board tab is active.
   */
  archiveToggle(archived = false): Locator {
    return this.page.getByRole('button', {
      name: archived ? 'Viewing Archived' : 'View Archived',
      exact: true,
    });
  }

  get notificationsButton(): Locator {
    return this.page.getByRole('button', { name: 'Notifications' });
  }

  /** Icon-only button; named by its `title` attribute. Navigates to /settings. */
  get settingsButton(): Locator {
    return this.page.getByRole('button', { name: 'Settings', exact: true });
  }

  get logoutButton(): Locator {
    return this.page.getByRole('button', { name: 'Logout' });
  }

  get createTenderButton(): Locator {
    return this.page.getByRole('button', { name: 'Create New Tender' });
  }
}
