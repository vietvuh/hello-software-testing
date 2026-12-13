import type { Locator, Page } from '@playwright/test';

export class TopBar {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('banner');
  }

  /** The banner text without the Login label. The title has no role and no specified wording. */
  async titleText(): Promise<string> {
    const text = await this.root.innerText();
    return text.replace(/login/i, '').trim();
  }

  profile(): Locator {
    return this.root
      .getByRole('link', { name: 'Profile' })
      .or(this.root.getByRole('button', { name: 'Profile' }));
  }

  logout(): Locator {
    return this.root.getByRole('button', { name: 'Logout' });
  }

  // "Login" renders as a link today (RouterLink); accept a button too, so either passes.
  login(): Locator {
    return this.root
      .getByRole('link', { name: 'Login' })
      .or(this.root.getByRole('button', { name: 'Login' }));
  }
}
