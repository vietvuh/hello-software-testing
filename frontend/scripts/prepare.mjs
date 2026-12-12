// Installs the Git hooks (Husky). Runs as the `prepare` script after `pnpm install`.
// The Git repository root is the parent of frontend/. Where it is absent (CI or a Docker
// build that copies only frontend/) the script does nothing, so the install still succeeds.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const huskyBin = fileURLToPath(new URL('../node_modules/husky/bin.js', import.meta.url));

if (!existsSync(`${repoRoot}.git`) || !existsSync(huskyBin)) {
  console.log('prepare: no ../.git or no husky, skipping Git hooks');
} else {
  // Run from the repo root so core.hooksPath becomes "frontend/.husky".
  const result = spawnSync(process.execPath, [huskyBin, 'frontend/.husky'], {
    cwd: repoRoot,
    stdio: 'inherit',
  });
  if (result.status !== 0) console.warn('prepare: husky failed, Git hooks not installed');
}
