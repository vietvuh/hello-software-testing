import { expect, test, validConfig, welcomeMessage } from '../../../src/fixtures/ui.fixture';
import { relativeLuminance } from '../../../src/ui/color';

// TC-THEME-02 (the toggle) is Blocked and not automated: see the FT-2 test design.
test.describe('TC-THEME-01 the color scheme follows the system preference', () => {
  const rows = [
    { colorScheme: 'light', isLight: true },
    { colorScheme: 'dark', isLight: false },
  ] as const;

  for (const { colorScheme, isLight } of rows) {
    test(`TC-THEME-01 the color scheme follows the system preference: ${colorScheme} @e2e`, async ({
      page,
      configStub,
      helloStub,
      appShellPage,
    }) => {
      await configStub.set({ status: 200, body: validConfig });
      await helloStub.set({ status: 200, body: { message: welcomeMessage } });
      await page.emulateMedia({ colorScheme });

      await page.goto('/');
      await expect(appShellPage.heading(welcomeMessage)).toBeVisible();

      const luminance = relativeLuminance(await appShellPage.backgroundColor());
      expect(luminance > 0.5, `background luminance is ${String(luminance)}`).toBe(isLight);
    });
  }
});
