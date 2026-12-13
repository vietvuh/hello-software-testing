import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import playwright from 'eslint-plugin-playwright';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // Generated output, never linted.
  { ignores: ['playwright-report/', 'test-results/', 'results/', '.auth/'] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      // Type-aware rules read tsconfig.json from this folder, whatever the working directory.
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // Relaxed: Playwright fixtures are written `async ({}, use) => ...`, which has an empty
      // object pattern. Only object patterns in parameters are allowed; other uses still fail.
      'no-empty-pattern': ['error', { allowObjectPatternsAsParameters: true }],
    },
  },
  // Relaxed: eslint.config.mjs is not in tsconfig.json `include`, so it has no type information.
  { files: ['**/*.mjs'], ...tseslint.configs.disableTypeChecked },
  // Playwright rules (for example missing await) apply to test files only.
  // eslint-plugin-playwright 2.12.2 exports this config as 'flat/recommended'.
  { ...playwright.configs['flat/recommended'], files: ['tests/**/*.ts'] },
  // Relaxed: expectNotFound and expectConfigError (the assertions/ folders) wrap the expect
  // calls, so expect-expect must count them as assertions.
  {
    files: ['tests/**/*.ts'],
    rules: {
      'playwright/expect-expect': [
        'warn',
        {
          assertFunctionNames: [
            'expectNotFound',
            'expectConfigError',
            'expectNoCorsAllowHeaders',
            'expectTokenRequired',
            'expectIllegalToken',
          ],
        },
      ],
    },
  },
  // Must stay last: turns off formatting rules that conflict with Prettier.
  prettier,
);
