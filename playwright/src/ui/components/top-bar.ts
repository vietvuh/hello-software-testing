import type { Locator, Page } from '@playwright/test';

export class TopBar {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('banner');
  }

  // "Login" renders as a link today (RouterLink); accept a button too, so either passes.
  login(): Locator {
    return this.root
      .getByRole('link', { name: 'Login' })
      .or(this.root.getByRole('button', { name: 'Login' }));
  }
}
