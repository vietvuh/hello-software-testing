import type { Locator, Page } from '@playwright/test';

export class ProfilePage {
  readonly heading: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('main').getByRole('heading', { level: 1, name: 'Profile' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/profile');
  }
}
