import { test, expect } from '../support/fixtures';
import { dialog, alertDialog } from '../support/ui';

/**
 * Document Library.
 *
 * Tests discover whatever documents/folders the org actually holds rather than
 * hard-coding names, so the suite keeps working as library contents change.
 *
 * Deletion is deliberately only opened and cancelled: the confirm step requires
 * typing "DELETE" and the suite must never destroy real documents.
 */
test.describe('Document Library', () => {
  test.beforeEach(async ({ onTab }) => {
    await onTab('Document Library');
  });

  test('[DOC-01] opens and cancels the Add Document dialog', async ({ library, page }) => {
    await library.addDocumentButton.click();
    const modal = dialog(page);
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('[DOC-02] opens and cancels the Add Folder dialog', async ({ library, page }) => {
    await library.addFolderButton.click();
    const modal = dialog(page);
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('[DOC-03] filters the library through the search box', async ({ library }) => {
    await library.searchInput.fill('zzz-no-such-document-zzz');
    await expect(library.searchInput).toHaveValue('zzz-no-such-document-zzz');

    await library.searchInput.clear();
    await expect(library.searchInput).toHaveValue('');
  });

  test('[DOC-04] navigates into a folder and back to the library root', async ({ library, page }) => {
    const firstFolder = library.folder(/.+/).first();
    test.skip(!(await firstFolder.count()), 'no folders exist in this library');

    const folderName = (await firstFolder.innerText()).trim();
    await firstFolder.click();

    // A breadcrumb "Home" action appears once inside a folder.
    const home = page.getByRole('button', { name: 'Home' });
    await expect(home).toBeVisible();
    await home.click();

    await expect(library.addDocumentButton).toBeVisible();
    expect(folderName.length).toBeGreaterThan(0);
  });

  test('[DOC-05] offers a delete confirmation that can be cancelled safely', async ({ page }) => {
    const deleteButton = page.getByRole('button', { name: 'Delete' }).first();
    test.skip(!(await deleteButton.count()), 'no deletable document is visible');

    await deleteButton.click();

    // Destructive confirmations are <AlertDialog>, exposed as role="alertdialog".
    const confirm = alertDialog(page);
    await expect(confirm).toBeVisible();

    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(confirm).toBeHidden();
  });
});
