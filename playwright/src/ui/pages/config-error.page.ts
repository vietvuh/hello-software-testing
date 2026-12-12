import type { Locator, Page } from '@playwright/test';

export class ConfigErrorPage {
  readonly alert: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    this.alert = page.getByRole('alert');
    this.heading = this.alert.getByRole('heading', { name: 'Configuration error' });
  }
}
