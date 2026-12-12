import type { Locator, Page } from '@playwright/test';

export class AppShellPage {
  readonly main: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole('main');
  }

  async goto(hashPath: string): Promise<void> {
    await this.page.goto(`/#${hashPath}`);
  }

  heading(name: string): Locator {
    return this.main.getByRole('heading', { name });
  }
}
