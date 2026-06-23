import { test, expect } from '@playwright/test';

/**
 * CV Studio tests depend on specific tenders and CVs existing in the system:
 *   - Tender: 'T/ICT/01/05/2025/2026'  (for the Analyze CV flow)
 *   - Tender: 'NCCQ34 PROCUREMENT OF CLOUD-...' (for the Edit & Export flow)
 *   - CV in Document Library: 'TEST_CV2 2026/03/...' and 'TEST_CV1'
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

  test.describe('Edit and Export CV', () => {
    test('[CV-02] can edit CV content and export as PDF', async ({ page }) => {
      await page.goto('/dashboard');
      await page.getByRole('tab', { name: 'Tender Board' }).click();

      // Open the target tender
      await page.getByRole('link', { name: 'NCCQ34 PROCUREMENT OF CLOUD-' }).nth(2).click();
      await page.getByRole('tab', { name: 'CV Studio' }).click();

      // Select a CV from the list
      await page.getByText('TEST_CV1').nth(1).click();

      // Verify drag-to-reorder buttons are present
      await expect(
        page.getByRole('button', { name: 'Drag to reorder or move to' }).first(),
      ).toBeVisible();

      // Edit the professional summary
      const summaryInput = page.getByRole('textbox', { name: 'Professional summary' });
      await summaryInput.click();
      await expect(summaryInput).toBeFocused();

      // Add a work entry
      await page.getByRole('button', { name: 'Add Entry' }).click();

      // Remove the entry we just created (inline delete icon)
      await page.locator('div:nth-child(3) > .grid > .flex.gap-1 > .inline-flex').click();

      // Add a responsibility to the first existing entry
      await page.getByRole('button', { name: 'Add Responsibility' }).first().click();

      // Remove the responsibility (inline delete icon for the 6th item)
      await page.locator('div:nth-child(6) > .flex.items-start > .inline-flex').click();

      // Go to export step
      await page.getByRole('button', { name: 'Continue to Export' }).nth(1).click();

      // Export the PDF
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export PDF' }).click();
      const download = await downloadPromise;

      expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
    });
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
      await expect(page.getByRole('dialog')).toBeVisible();

      // Always cancel in tests — do not trigger actual generation
      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('dialog')).not.toBeVisible();
    });
  });
});
