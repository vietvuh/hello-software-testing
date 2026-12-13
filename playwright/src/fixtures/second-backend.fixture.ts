import { execFile, spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { test as base, expect } from './api.fixture';

// Extra backends with their own settings (TC-CORS-05, TC-HELLO-02 to 04). The backend is built
// from backend/ and then tested only over HTTP. A fixture, not `webServer`, so that a failure
// here stays in the test that needs it.

const backendDir = path.join(import.meta.dirname, '../../../backend');

// Removed from the inherited environment, so that "not set" really is not set.
const SETTINGS = ['APP_NAME', 'CORS_ALLOWED_ORIGINS', 'AUTH0_DOMAIN', 'AUTH0_AUDIENCE'];

// The backend does not start without its Auth0 settings (TK-56). These cases send no token,
// so placeholders are enough and Auth0 is never contacted.
const AUTH0_PLACEHOLDERS = {
  AUTH0_DOMAIN: 'tenant.invalid',
  AUTH0_AUDIENCE: 'https://api.invalid',
};

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, () => {
      const address = server.address();
      server.close(() => {
        if (address && typeof address === 'object') resolve(address.port);
        else reject(new Error('No free port'));
      });
    });
  });
}

async function isUp(baseUrl: string): Promise<boolean> {
  try {
    return (await fetch(`${baseUrl}/backend/v0/health`)).ok;
  } catch {
    return false;
  }
}

async function start(binary: string, settings: Record<string, string>, servers: ChildProcess[]) {
  const port = await freePort();
  const inherited = Object.entries(process.env).filter(([name]) => !SETTINGS.includes(name));
  // The working directory is the temporary folder of the binary, so backend/.env is not read.
  const server = spawn(binary, {
    cwd: path.dirname(binary),
    env: {
      ...Object.fromEntries(inherited),
      ...AUTH0_PLACEHOLDERS,
      ...settings,
      PORT: String(port),
    },
  });
  servers.push(server);
  let output = '';
  const collect = (chunk: Buffer) => (output += chunk.toString());
  server.stdout.on('data', collect);
  server.stderr.on('data', collect);

  const baseUrl = `http://localhost:${String(port)}`;
  // The log line proves that the answer on this port comes from this process.
  await expect
    .poll(async () => output.includes('server listening') && (await isUp(baseUrl)), {
      message: 'second backend is up',
      timeout: 10_000,
    })
    .toBe(true)
    .catch((error: unknown) => {
      throw new Error(`Second backend did not start:\n${output}`, { cause: error });
    });
  return baseUrl;
}

type TestFixtures = {
  /** Starts a backend with these settings, returns its base URL and stops it after the test. */
  startBackend: (settings: Record<string, string>) => Promise<string>;
};

type WorkerFixtures = {
  /** Path of the built backend, or null when there is no Go to build it with. */
  backendBinary: string | null;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  backendBinary: [
    async ({}, use) => {
      if (spawnSync('go', ['version']).error) {
        // Never skip in CI: the cases would disappear without anyone noticing.
        if (process.env.CI) throw new Error('Go is needed to build the second backend');
        await use(null);
        return;
      }

      const dir = await mkdtemp(path.join(tmpdir(), 'second-backend-'));
      try {
        const binary = path.join(dir, 'backend');
        await promisify(execFile)('go', ['build', '-o', binary, './cmd/backend'], {
          cwd: backendDir,
        });
        await use(binary);
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    },
    // The first build may download the Go toolchain and modules.
    { scope: 'worker', timeout: 180_000 },
  ],

  startBackend: async ({ backendBinary }, use) => {
    const servers: ChildProcess[] = [];
    await use((settings) => {
      if (backendBinary === null) throw new Error('Go is not installed');
      return start(backendBinary, settings, servers);
    });
    for (const server of servers) server.kill();
  },
});

export { expect };
