import type { Locator, Page } from '@playwright/test';

export class ProfilePage {
  readonly heading: Locator;
  /** The name on the card. */
  readonly name: Locator;
  /** The picture, the initials or the person icon. */
  readonly picture: Locator;
  readonly main: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole('main');
    this.heading = this.main.getByRole('heading', { level: 1, name: 'Profile' });
    this.name = this.main.getByRole('heading', { level: 2 });
    this.picture = this.main.getByRole('img', { name: 'Profile picture' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/profile');
  }

  /** The value of a row of the card, found by its label. */
  value(label: 'Email' | 'Nickname' | 'User ID' | 'Session expires'): Locator {
    return this.main.getByRole('group', { name: label, exact: true });
  }
}
