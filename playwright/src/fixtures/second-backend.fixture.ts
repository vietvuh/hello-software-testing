import { execFile, spawn, spawnSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { test as base, expect } from './api.fixture';

// A second backend with two allowed origins (TC-CORS-05). It is built from backend/ and then
// tested only over HTTP. A fixture, not `webServer`, so that a failure here stays in this test.
export const SECOND_BACKEND_ORIGINS = 'http://a.test, http://b.test';

const backendDir = path.join(import.meta.dirname, '../../../backend');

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

type WorkerFixtures = {
  /** Base URL of the second backend, or null when there is no Go to build it with. */
  secondBackendUrl: string | null;
};

export const test = base.extend<object, WorkerFixtures>({
  secondBackendUrl: [
    async ({}, use) => {
      if (spawnSync('go', ['version']).error) {
        // Never skip in CI: the case would disappear without anyone noticing.
        if (process.env.CI) throw new Error('TC-CORS-05 needs Go to build the second backend');
        await use(null);
        return;
      }

      // The temporary folder is also the working directory, so backend/.env is not read.
      const dir = await mkdtemp(path.join(tmpdir(), 'second-backend-'));
      try {
        const binary = path.join(dir, 'backend');
        await promisify(execFile)('go', ['build', '-o', binary, './cmd/backend'], {
          cwd: backendDir,
        });
        const port = await freePort();
        const server = spawn(binary, {
          cwd: dir,
          env: {
            ...process.env,
            PORT: String(port),
            CORS_ALLOWED_ORIGINS: SECOND_BACKEND_ORIGINS,
          },
        });
        let output = '';
        const collect = (chunk: Buffer) => (output += chunk.toString());
        server.stdout.on('data', collect);
        server.stderr.on('data', collect);
        try {
          const baseUrl = `http://localhost:${String(port)}`;
          await expect
            .poll(() => isUp(baseUrl), { message: 'second backend is up', timeout: 10_000 })
            .toBe(true)
            .catch((error: unknown) => {
              throw new Error(`Second backend did not start:\n${output}`, { cause: error });
            });
          await use(baseUrl);
        } finally {
          server.kill();
        }
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    },
    // The first build may download the Go toolchain and modules.
    { scope: 'worker', timeout: 180_000 },
  ],
});

export { expect };
