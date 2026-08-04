import { Page, Locator } from '@playwright/test';

/**
 * Document Library (src/components/document/DocumentLibrary.tsx, reached via the
 * dashboard tab — note the legacy src/components/DocumentLibrary.tsx is unused).
 *
 * Deleting a document opens an <AlertDialog> that additionally requires typing
 * "DELETE" to arm the confirm button. Tests must never complete that flow.
 */
export class DocumentLibraryPage {
  constructor(private readonly page: Page) {}

  get addDocumentButton(): Locator {
    return this.page.getByRole('button', { name: 'Add Document' });
  }

  get addFolderButton(): Locator {
    return this.page.getByRole('button', { name: 'Add Folder' });
  }

  /** Rendered by src/components/document/DocumentSearchFilter.tsx. */
  get searchInput(): Locator {
    return this.page.getByPlaceholder('Search documents...');
  }

  /** Folder tiles render their name as a heading. */
  folder(name: string | RegExp): Locator {
    return this.page.getByRole('heading', { name });
  }

  /** Any folder tile — lets tests work with whatever data the org actually has. */
  get anyFolder(): Locator {
    return this.page.locator('[class*="cursor-pointer"]').filter({
      has: this.page.getByRole('heading'),
    });
  }

  get cancelButton(): Locator {
    return this.page.getByRole('button', { name: 'Cancel' });
  }
}
