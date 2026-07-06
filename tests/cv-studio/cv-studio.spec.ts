import { test, expect } from '@playwright/test';

/**
 * CV Studio tests depend on specific tenders and CVs existing in the system:
 * - Tender: 'T/ICT/01/05/2025/2026'  (for the Analyze CV flow)
 * - Tender: 'NCCQ34 PROCUREMENT OF CLOUD-...' (for the Edit & Export flow)
 * - CV in Document Library: 'TEST_CV2 2026/03/...' and 'TEST_CV1'
 *
 * If those records are absent the relevant tests will fail — that is intentional,
 * as it signals that prerequisite data needs to be present in the environment.
 */

test.describe('CV Studio', () => {
  test.describe('Analyze CV from a Tender', () => {
    test('[CV-01] can navigate to CV Studio, select a CV from Document Library, and start analysis', async ({ page }) => {
      await page.goto('/dashboard');
      await page.getByRole('tab', { name: 'Tenders' }).click();

      // Open a specific tender
      await page.getByRole('link', { name: 'T/ICT/01/05/2025/2026' }).first().click();
      await page.getByRole('tab', { name: 'CV Studio' }).click();

      // Navigate to Document Library to pick a CV
      await page.getByRole('button').nth(1).click();
      await page.getByRole('tab', { name: 'Document Library' }).click();
      await page.getByRole('button', { name: 'CV Studio' }).click();

      // Search for the CV
      const cvSearch = page.getByRole('textbox', { name: 'Search documents...' });
      await cvSearch.fill('TEST_CV');
      await page.getByRole('button', { name: 'TEST_CV2 2026/03/' }).click();

      // Trigger analysis
      await page.getByRole('button', { name: 'Analyze CV' }).click();

      await expect(page.getByText('CV Content').first()).toBeVisible();

      // Proceed past the analysis step
      await page.getByRole('button', { name: 'Continue' }).click();
    });
  });

  test('[CV-02] can edit CV content and export as PDF', async ({ page }) => {
    // The AI "Generating tender-aligned CV" step takes 20-40s on its own,
    // so the default 30s test timeout is never enough for this flow
    test.setTimeout(180_000);

    // Aligned to relative dashboard path to prevent state/session dropping
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Tender Board' }).click();
    
    // Use .nth(2) to target the specific NCCQ34 card out of the 3 matches
    await page.getByRole('link', { name: 'NCCQ34 PROCUREMENT OF CLOUD-' }).nth(2).click();
    await page.getByRole('tab', { name: 'CV Studio' }).click();

    // Select a CV from the list using the exact snapshot name match
    await page.getByRole('button', { name: 'TEST_CV1 2026/03/03' }).click();

    // Transition from file selection view into the editor layout workspace
    await page.getByRole('button', { name: 'Analyze CV' }).click();

    // The workspace lands on the "Classify Pages" step, where Edit CV / Export
    // are disabled. Confirming the page tags via Continue unlocks the editor.
    await page.getByRole('button', { name: 'Continue' }).click();

    // Edit the professional summary — analysis is async, so allow extra time
    // for the editor to render after classification
    const summaryInput = page.getByRole('textbox', { name: 'Professional summary' });
    await expect(summaryInput).toBeVisible({ timeout: 60_000 });
    await summaryInput.click();
    await expect(summaryInput).toBeFocused();

    // AI-generated content streams into the editor asynchronously, so element
    // counts are unstable baselines. Instead, tag anything we add with a unique
    // marker value and assert on that marker — immune to concurrent updates.
    const marker = `E2E-DELETE-ME-${Date.now()}`;

    // Count occurrences of the marker across a set of input fields
    const markerCount = (fields: ReturnType<typeof page.getByRole>) => async () => {
      const values = await fields.evaluateAll(
        (els) => els.map((el) => (el as HTMLInputElement | HTMLTextAreaElement).value),
      );
      return values.filter((v) => v.includes('E2E-DELETE-ME')).length;
    };

    // Add an entry to Career Overview, tag it, then remove it.
    // 'Company' fields exist only in Career Overview. The editor auto-saves,
    // so cleanup is mandatory.
    await expect(page.getByRole('heading', { name: /Career Overview/ })).toBeVisible();
    const companyFields = page.getByRole('textbox', { name: 'Company' });

    await page.getByRole('button', { name: 'Add Entry' }).click();
    const newCompany = companyFields.last();
    await newCompany.fill(marker);
    await expect(newCompany).toHaveValue(marker);

    // Delete icon shares a row container with the Company field
    await newCompany.locator('..').getByRole('button').click();
    await expect.poll(markerCount(companyFields)).toBe(0);

    // Add a responsibility on the LAST work-experience entry (so the new
    // textbox is also last in the DOM), tag it, then remove it
    const respFields = page.getByRole('textbox', { name: 'Describe the responsibility' });
    await page.getByRole('button', { name: 'Add Responsibility' }).last().click();
    const newResp = respFields.last();
    await newResp.fill(marker);
    await expect(newResp).toHaveValue(marker);

    // Its delete icon lives in the header row directly above the textbox
    await newResp.locator('xpath=preceding-sibling::*[1]').getByRole('button').click();
    await expect.poll(markerCount(respFields)).toBe(0);

    // Go to export step — the button is duplicated top and bottom of the form,
    // and only one instance exists mid-render, so .first() covers both states
    await page.getByRole('button', { name: 'Continue to Export' }).first().click();

    // 'Export PDF' only generates the file server-side; the browser download
    // happens via the 'Download PDF' button that appears once generation is done
    await page.getByRole('button', { name: 'Export PDF' }).click();

    const downloadButton = page.getByRole('button', { name: 'Download PDF' });
    await expect(downloadButton).toBeVisible({ timeout: 60_000 });

    // The app opens an about:blank popup and redirects it to the signed file
    // URL; that navigation becomes a download (Content-Disposition), so the
    // download event fires on the POPUP page, not this one. Listen for both
    // paths: a direct download here, or a popup whose navigation downloads.
    const directDownload = page.waitForEvent('download', { timeout: 60_000 }).catch(() => null);
    const popupDownload = page
      .waitForEvent('popup', { timeout: 60_000 })
      .then((popup) => popup.waitForEvent('download', { timeout: 60_000 }))
      .catch(() => null);

    await downloadButton.click();

    const download = await Promise.race([directDownload, popupDownload]);

    expect(download, 'expected a PDF download (directly or via popup)').toBeTruthy();
    expect(download!.suggestedFilename()).toMatch(/\.pdf$/i);
  });

  test.describe('Create Submission Packs', () => {
    test('[CV-03] can navigate the Final tab and open the Create Packs workflow', async ({ page }) => {
      await page.goto('/dashboard');
      await page.getByRole('tab', { name: 'Tender Board' }).click();

      await page.getByRole('link', { name: 'NCCQ34 PROCUREMENT OF CLOUD-' }).nth(2).click();
      await page.getByRole('tab', { name: 'Final' }).click();

      // The heading for using tender documents should be visible
      await expect(page.getByRole('heading', { name: 'Use Tender Documents' })).toBeVisible();

      // Open create packs section
      await page.getByRole('button', { name: 'Create Packs' }).click();

      // Verify a pack creation area appears
      await expect(
        page.locator('div').filter({ hasText: /^Create Pack$/ }).first(),
      ).toBeVisible();
    });

    test('[CV-04] Generate & Download Final shows a confirmation and can be cancelled', async ({ page }) => {
      await page.goto('/dashboard');
      await page.getByRole('tab', { name: 'Tender Board' }).click();

      await page.getByRole('link', { name: 'NCCQ34 PROCUREMENT OF CLOUD-' }).nth(2).click();
      await page.getByRole('tab', { name: 'Final' }).click();

      await page.getByRole('button', { name: 'Generate & Download Final' }).click();
      
      // Target the Cancel button explicitly instead of relying on an absent 'dialog' role wrapper
      const cancelButton = page.getByRole('button', { name: 'Cancel' });
      await expect(cancelButton).toBeVisible();

      // Always cancel in tests — do not trigger actual generation
      await cancelButton.click();
      await expect(cancelButton).not.toBeVisible();
    });
  });
});