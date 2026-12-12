import type { Locator, Page } from '@playwright/test';

export class AppShellPage {
  readonly main: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole('main');
  }

  async goto(hashPath: string): Promise<void> {
    await this.page.goto(`/#${hashPath}`);
  }

  /** Resolves after two animation frames, so anything already being rendered is on screen. */
  async waitForRender(): Promise<void> {
    await this.page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        }),
    );
  }

  /** Computed background color of the page, for example `rgb(20, 18, 24)`. */
  async backgroundColor(): Promise<string> {
    return this.page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  }

  heading(name: string): Locator {
    return this.main.getByRole('heading', { name });
  }
}
