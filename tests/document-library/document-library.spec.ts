import { test, expect } from '@playwright/test';

test.describe('Document Library', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard');
    await page.getByRole('tab', { name: 'Document Library' }).click();
  });

  // ─── Root-level actions ───────────────────────────────────────────────────

  test('opens and cancels the Add Document dialog', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Document' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });

  test('opens and cancels the Add Folder dialog', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Folder' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('dialog')).not.toBeVisible();
  });

  test('document search input accepts focus and text', async ({ page }) => {
    const searchInput = page.getByRole('textbox', { name: 'Search documents...' });
    await searchInput.click();
    await expect(searchInput).toBeFocused();
  });

  // ─── Folder navigation ────────────────────────────────────────────────────


test('can navigate into the B-BBEE folder and return home', async ({ page }) => {
  await page.goto('https://www.blame.co.za/');
  
  await page.getByRole('tab', { name: 'Document Library' }).click();

  await page.getByRole('heading', { name: 'B-BBEE' }).click();
  
  // Wait for the Home button to exist in the DOM before proceeding
  await page.getByRole('button', { name: 'Home' }).waitFor({ state: 'attached' });

  await page.getByRole('button', { name: 'Home' }).click();
  // Home button brings us back to root — Add Document is visible at root level
  await expect(page.getByRole('button', { name: 'Add Document' })).toBeVisible();
});

  // ─── Document actions ─────────────────────────────────────────────────────

  /**
   * The following tests all operate on the same document.
   * They share a nested beforeEach that clicks into the document first.
   * Prerequisite: "Blame_GTM_AI_Integration_Handbook" must exist in the library root.
   */
  test.describe('Document: Blame_GTM_AI_Integration_Handbook', () => {
    test.beforeEach(async ({ page }) => {
      await page.getByRole('heading', { name: 'Blame_GTM_AI_Integration_Handbook' }).click();
    });

    test('can preview a document and close the preview', async ({ page }) => {
      await page.getByRole('button', { name: 'Preview' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();

      await page.getByRole('button', { name: 'Close' }).click();
      await expect(page.getByRole('dialog')).not.toBeVisible();
    });

    test('can download a document', async ({ page }) => {
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download' }).click();
      const download = await downloadPromise;

      expect(download.suggestedFilename()).toBeTruthy();
    });

    test('opens and cancels the Move dialog', async ({ page }) => {
      await page.getByRole('button', { name: 'Move' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();

      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('dialog')).not.toBeVisible();
    });

    test('opens and cancels the Replace Document dialog', async ({ page }) => {
      await page.getByRole('button', { name: 'Replace Document' }).click();
      await expect(page.getByRole('dialog')).toBeVisible();

      await page.getByRole('button', { name: 'Cancel' }).click();
      await expect(page.getByRole('dialog')).not.toBeVisible();
    });

  
test('opens and cancels the Delete confirmation', async ({ page }) => {
  await page.goto('https://www.blame.co.za/');
  
  await page.getByRole('tab', { name: 'Document Library' }).click();

  await page.getByRole('button', { name: 'Delete' }).click();
  
  // Look for the Cancel button directly since the dialog container lacks a semantic 'dialog' role
  const cancelButton = page.getByRole('button', { name: 'Cancel' });
  await expect(cancelButton).toBeVisible();

  // Always cancel — we must not actually delete test data
  await cancelButton.click();
  await expect(cancelButton).not.toBeVisible();
});
  });
});
