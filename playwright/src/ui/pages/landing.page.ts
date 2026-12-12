import type { Locator, Page } from '@playwright/test';

/** The error sentence of the landing page (DEC-28). */
export const WELCOME_ERROR =
  'The welcome message is not available right now. Please try again later.';

export class LandingPage {
  readonly main: Locator;
  readonly heading: Locator;
  readonly loading: Locator;
  readonly errorAlert: Locator;
  readonly images: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole('main');
    this.heading = this.main.getByRole('heading', { level: 1 });
    this.loading = this.main.getByRole('status', { name: 'Loading content' });
    this.errorAlert = this.main.getByRole('alert');
    this.images = this.main.getByRole('img');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }
}
