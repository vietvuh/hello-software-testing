import type { Page } from '@playwright/test';

// Auth0 Universal Login. Auth0 owns this page, so ids are used; adjust to the tenant's template.
export class Auth0LoginPage {
  constructor(private readonly page: Page) {}

  async login(username: string, password: string): Promise<void> {
    const submit = this.page.getByRole('button', { name: /^(continue|log in)$/i });
    const passwordField = this.page.locator('#password');

    await this.page.locator('#username').fill(username);
    // "Identifier first" tenants ask for the password on a second page.
    if (!(await passwordField.isVisible())) await submit.click();
    await passwordField.waitFor();
    // Not fill(): Playwright writes the typed value into its reports and error messages.
    await passwordField.evaluate((input: HTMLInputElement, value) => {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }, password);
    await submit.click();
  }

  /** Auth0 may ask for consent the first time for an app on localhost. */
  async acceptConsentIfAsked(loggedIn: Promise<unknown>): Promise<void> {
    const accept = this.page.getByRole('button', { name: 'Accept' });
    const asked = await Promise.race([
      loggedIn.then(() => false),
      accept.waitFor().then(
        () => true,
        () => false,
      ),
    ]);
    if (asked) await accept.click();
  }
}
