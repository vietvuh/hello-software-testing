import { expect } from '@playwright/test';
import type { TopBar } from '../components/top-bar';
import type { ConfigErrorPage } from '../pages/config-error.page';

/** The expected result of TC-CONFIG-05 to 08: the error screen and nothing of the app. */
export async function expectConfigError(errorPage: ConfigErrorPage, topBar: TopBar): Promise<void> {
  // Positive check first: the absence checks mean something only once the screen is up.
  await expect(errorPage.heading).toBeVisible();
  await expect(topBar.login()).toHaveCount(0);
  // The landing heading is the backend's message (DEC-28), so match how it starts.
  for (const name of [/^Welcome/, 'Login', 'Profile']) {
    await expect(errorPage.appHeading(name)).toHaveCount(0);
  }
}
