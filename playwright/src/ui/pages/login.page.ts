import type { Locator, Page } from '@playwright/test';

/** The message of every failed login (DEC-33). */
export const LOGIN_FAILED = 'Login did not complete. Please try again.';

export class LoginPage {
  readonly heading: Locator;
  // The top bar has a Login control too, so look inside the page content.
  readonly loginButton: Locator;
  readonly errorAlert: Locator;
  readonly images: Locator;

  constructor(private readonly page: Page) {
    const main = page.getByRole('main');
    this.heading = main.getByRole('heading', { level: 1, name: 'Login' });
    this.loginButton = main.getByRole('button', { name: 'Login' });
    this.errorAlert = main.getByRole('alert');
    this.images = main.getByRole('img');
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/login');
  }

  async startLogin(): Promise<void> {
    await this.loginButton.click();
  }
}
