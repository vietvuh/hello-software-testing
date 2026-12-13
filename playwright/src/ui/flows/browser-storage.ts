import type { Page } from '@playwright/test';
import { env } from '../../config/env';

/** Everything the app's origin keeps in the browser, as one text. */
export async function browserStorage(page: Page): Promise<string> {
  const stored = await page.evaluate(async () => {
    const result = <T>(request: IDBRequest<T>) =>
      new Promise<T>((resolve, reject) => {
        request.onsuccess = () => {
          resolve(request.result);
        };
        request.onerror = () => {
          reject(new Error('IndexedDB could not be read'));
        };
      });
    const databases: unknown[] = [];
    for (const { name = '' } of await indexedDB.databases()) {
      const db = await result(indexedDB.open(name));
      for (const store of db.objectStoreNames) {
        const objects = db.transaction(store).objectStore(store);
        databases.push(await result(objects.getAllKeys()), await result(objects.getAll()));
      }
      db.close();
    }
    return {
      local: Object.entries(localStorage),
      session: Object.entries(sessionStorage),
      databases,
    };
  });
  const cookies = await page.context().cookies(env.appBaseUrl);
  return JSON.stringify({ ...stored, cookies });
}
