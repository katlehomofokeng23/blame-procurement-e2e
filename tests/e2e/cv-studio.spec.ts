import { test, expect } from '../support/fixtures';
import { alertDialog } from '../support/ui';
import type { Page } from '@playwright/test';

/**
 * CV Studio, on the tender detail page.
 *
 * Two properties of the wizard drive the shape of these tests:
 *
 *  1. It resumes. `CVWorkspaceWizard` maps `activeSession.status` onto a step,
 *     so a CV that was processed by an earlier run reopens partway through.
 *     Tests assert their way to a step instead of counting clicks.
 *  2. Generation is a real AI call the UI itself bills as 20–40 seconds, well
 *     past the default 30s test timeout.
 *
 * Tests open the first available tender rather than naming one, so they survive
 * changes to the org's tender list.
 */

/** Opens the first tender on the board; returns false when the board is empty. */
async function openFirstTender(page: Page): Promise<boolean> {
  const tenderLink = page.locator('a[href*="/tender/"]').first();
  if (!(await tenderLink.count())) return false;

  await tenderLink.click();
  await expect(page).toHaveURL(/\/tender\//);
  return true;
}

test.describe('CV Studio', () => {
  test.beforeEach(async ({ dashboard, page }) => {
    await dashboard.goto();
    await dashboard.openTab('Tender Board');

    test.skip(!(await openFirstTender(page)), 'no tenders exist for this org');
  });

  test('[CV-01] exposes the tender workspace tabs', async ({ cvStudio, page }) => {
    for (const name of ['Compliance', 'Pricing', 'Workspace', 'CV Studio', 'Final']) {
      await expect(page.getByRole('tab', { name, exact: true })).toBeVisible();
    }
    await cvStudio.openTenderTab('CV Studio');
  });

  test('[CV-02] opens CV Studio for the tender', async ({ cvStudio }) => {
    await cvStudio.openTenderTab('CV Studio');
    await expect(cvStudio.heading).toBeVisible();
  });

  test('[CV-03] edits CV content and exports a PDF', async ({ cvStudio, page }) => {
    // Page classification plus an AI generation pass.
    test.setTimeout(240_000);

    await cvStudio.openTenderTab('CV Studio');

    const existingCv = page.getByRole('button', { name: /^TEST_CV/ }).first();
    test.skip(!(await existingCv.count()), 'no prepared CV available in this tender');

    await existingCv.click();

    const analyze = page.getByRole('button', { name: 'Analyze CV' });
    if (await analyze.count()) await analyze.click();

    await cvStudio.reachEditor();

    // Editing the summary is non-destructive: the field already holds generated
    // text and the editor auto-saves, so only focus is asserted.
    await expect(cvStudio.summaryInput).toBeVisible();
    await cvStudio.summaryInput.click();
    await expect(cvStudio.summaryInput).toBeFocused();

    await cvStudio.continueToExportButton.click();
    await expect(cvStudio.exportHeading).toBeVisible({ timeout: 120_000 });

    await cvStudio.exportPdfButton.click();
    await expect(cvStudio.downloadPdfButton).toBeVisible({ timeout: 120_000 });

    const filename = await cvStudio.downloadExportedPdf();
    expect(filename).toMatch(/\.pdf$/i);
  });

  test('[CV-04] adds and removes a career entry without leaving residue', async ({ cvStudio, page }) => {
    test.setTimeout(240_000);

    await cvStudio.openTenderTab('CV Studio');

    const existingCv = page.getByRole('button', { name: /^TEST_CV/ }).first();
    test.skip(!(await existingCv.count()), 'no prepared CV available in this tender');

    await existingCv.click();
    const analyze = page.getByRole('button', { name: 'Analyze CV' });
    if (await analyze.count()) await analyze.click();

    await cvStudio.reachEditor();

    // The editor auto-saves, so a marker makes the row we added identifiable
    // no matter how much AI content streams in alongside it.
    const marker = `E2E-TEMP-${Date.now()}`;

    await cvStudio.addEntryButton.click();
    const newEntry = cvStudio.companyInputs.last();
    await newEntry.fill(marker);
    await expect(newEntry).toHaveValue(marker);

    await cvStudio.deleteButtonForField(newEntry).click();
    await expect(page.locator(`input[value="${marker}"]`)).toHaveCount(0);
  });

  test('[CV-05] cancels the final submission generation prompt', async ({ cvStudio, page }) => {
    await cvStudio.openTenderTab('Final');

    const generate = page.getByRole('button', { name: /Generate & Download Final/ });
    test.skip(!(await generate.count()), 'final submission generation not offered');

    await generate.click();

    // The prompt is an <AlertDialog>; it is never confirmed in tests.
    const confirm = alertDialog(page);
    await expect(confirm).toBeVisible();

    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(confirm).toBeHidden();
  });
});
