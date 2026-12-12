import type { Locator, Page } from '@playwright/test';

export class ConfigErrorPage {
  readonly alert: Locator;
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.alert = page.getByRole('alert');
    this.heading = this.alert.getByRole('heading', { name: 'Configuration error' });
  }

  // Searches the whole page: the error screen has no `main` role, so a lookup inside `main`
  // would match nothing and an "is absent" check would always pass.
  appHeading(name: string | RegExp): Locator {
    return this.page.getByRole('heading', { name, exact: true });
  }
}
