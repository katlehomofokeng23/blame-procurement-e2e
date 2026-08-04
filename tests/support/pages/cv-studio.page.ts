import { Page, Locator, expect } from '@playwright/test';
import { selectTab } from '../ui';

/**
 * CV Studio, embedded in the tender detail page's "CV Studio" tab
 * (src/components/cv-workspace/CVWorkspaceWizard.tsx).
 *
 * Wizard order: upload → review-pages → auto-generate → edit-cv → export.
 *
 * The wizard RESUMES: a useEffect maps `activeSession.status` onto the current
 * step, so re-running against a CV that was already processed lands mid-flow
 * rather than at the start. Tests therefore drive to a step by asserting what
 * that step shows instead of assuming a fixed number of clicks.
 */
export class CVStudioPage {
  constructor(private readonly page: Page) {}

  /** Tender detail tabs — icon+label on desktop, icon-only under 768px. */
  static readonly TENDER_TABS = ['Compliance', 'Pricing', 'Workspace', 'CV Studio', 'Final'] as const;

  openTenderTab(name: (typeof CVStudioPage.TENDER_TABS)[number]): Promise<void> {
    return selectTab(this.page, name);
  }

  get heading(): Locator {
    return this.page.getByRole('heading', { name: 'CV Studio', level: 2 });
  }

  // ─── Step: review pages ──────────────────────────────────────────────────

  get classifyHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Classify Pages' });
  }

  get continueButton(): Locator {
    return this.page.getByRole('button', { name: 'Continue', exact: true });
  }

  // ─── Step: edit CV ───────────────────────────────────────────────────────

  get editorHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Edit CV Content' });
  }

  get summaryInput(): Locator {
    return this.page.getByPlaceholder('Professional summary highlighting experience, expertise, and relevance...');
  }

  get addEntryButton(): Locator {
    return this.page.getByRole('button', { name: 'Add Entry' });
  }

  get addResponsibilityButton(): Locator {
    return this.page.getByRole('button', { name: 'Add Responsibility' });
  }

  /** Career Overview rows: Date / Company / Position + an unlabelled trash button. */
  get companyInputs(): Locator {
    return this.page.getByPlaceholder('Company');
  }

  get responsibilityInputs(): Locator {
    return this.page.getByPlaceholder('Describe the responsibility');
  }

  /**
   * The trash buttons in the editor carry no accessible name, so anchor on the
   * field they sit beside and walk up to the shared row container.
   */
  deleteButtonForField(field: Locator): Locator {
    return field.locator('xpath=ancestor::div[.//button][1]').getByRole('button').last();
  }

  get continueToExportButton(): Locator {
    // Rendered at both the top and bottom of the form.
    return this.page.getByRole('button', { name: 'Continue to Export' }).first();
  }

  // ─── Step: export ────────────────────────────────────────────────────────

  get exportHeading(): Locator {
    return this.page.getByRole('heading', { name: 'Export CV as PDF' });
  }

  get exportPdfButton(): Locator {
    return this.page.getByRole('button', { name: 'Export PDF' });
  }

  get downloadPdfButton(): Locator {
    return this.page.getByRole('button', { name: 'Download PDF' });
  }

  /**
   * CVExportStep hands the file over with a synchronous `window.open('', '_blank')`
   * followed by `w.location.href = downloadUrl` (mobile-safe pattern). The
   * download therefore fires on the POPUP, not on this page — unless the browser
   * streams it inline, in which case it fires here. Accept whichever arrives.
   */
  async downloadExportedPdf(): Promise<string> {
    const onThisPage = this.page.waitForEvent('download', { timeout: 60_000 }).catch(() => null);
    const viaPopup = this.page
      .waitForEvent('popup', { timeout: 60_000 })
      .then((popup) => popup.waitForEvent('download', { timeout: 60_000 }))
      .catch(() => null);

    await this.downloadPdfButton.click();

    const download = await Promise.race([onThisPage, viaPopup]);
    expect(download, 'expected the export to produce a PDF download').toBeTruthy();
    return download!.suggestedFilename();
  }

  /**
   * Advance from wherever the wizard resumed to the editor step.
   * Generation is an AI call the UI itself advertises as 20–40s.
   */
  async reachEditor(): Promise<void> {
    if (await this.classifyHeading.isVisible().catch(() => false)) {
      await this.continueButton.click();
    }
    await expect(this.editorHeading).toBeVisible({ timeout: 120_000 });
  }
}
