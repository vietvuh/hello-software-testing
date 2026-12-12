// Checks that frontend versions are pinned and documented. Not part of the app bundle.
// Run: pnpm check:pins
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const errors = [];

// 1. package.json: no ^ or ~ in dependency versions.
const pkg = JSON.parse(read('package.json'));
const installed = {};
for (const group of ['dependencies', 'devDependencies', 'optionalDependencies']) {
  for (const [name, version] of Object.entries(pkg[group] ?? {})) {
    installed[name] = version;
    if (/^[\^~]/.test(version)) {
      errors.push(`package.json ${group}: ${name} uses range "${version}", pin an exact version`);
    }
  }
}

// 2. .nvmrc is exactly 26.
const nvmrc = read('.nvmrc').trim();
if (nvmrc !== '26') errors.push(`.nvmrc is "${nvmrc}", expected "26"`);

// 3. tech.md: Stack table is present and every Pinned versions row has an exact version.
const tech = read('design/tech.md');
const section = (title) => {
  const match = tech.match(new RegExp(`^## ${title}\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'));
  return match ? match[1] : '';
};
const rows = (text) =>
  text
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    )
    .filter((cells) => !cells.every((cell) => /^-+$/.test(cell)))
    .slice(1); // drop header

if (rows(section('Stack')).length === 0) errors.push('design/tech.md: Stack table not found');

const pinned = rows(section('Pinned versions'));
if (pinned.length === 0) errors.push('design/tech.md: Pinned versions table not found');
const pinnedByPackage = {};
for (const [tool, pkgCell, version] of pinned) {
  if (!/^\d+\.\d+\.\d+/.test(version ?? '')) {
    errors.push(`design/tech.md: "${tool}" has no exact version (found "${version ?? ''}")`);
    continue;
  }
  const name = pkgCell.match(/^`([^`]+)`/)?.[1];
  if (name) pinnedByPackage[name] = version.match(/^\d+\.\d+\.\d+/)[0];
}

// 4. Installed packages match the documented pins.
for (const [name, version] of Object.entries(installed)) {
  if (pinnedByPackage[name] === undefined) {
    errors.push(`design/tech.md: no pinned version for installed package ${name}`);
  } else if (pinnedByPackage[name] !== version) {
    errors.push(
      `${name}: package.json has ${version}, design/tech.md pins ${pinnedByPackage[name]}`,
    );
  }
}

if (errors.length > 0) {
  console.error(`Pin check failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
console.log('Pin check passed.');
