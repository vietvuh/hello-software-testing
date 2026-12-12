// jsdom has no window.matchMedia. This stub answers `prefers-color-scheme` queries and lets
// a test switch the system scheme.
export type SystemColorScheme = 'light' | 'dark';

type Listener = (event: MediaQueryListEvent) => void;

interface Entry {
  query: string;
  mql: MediaQueryList;
  listeners: Set<Listener>;
}

let scheme: SystemColorScheme = 'light';
let entries: Entry[] = [];

function matches(query: string): boolean {
  const m = /prefers-color-scheme:\s*(light|dark)/.exec(query);
  return m ? m[1] === scheme : false;
}

function createMql(query: string): Entry {
  const listeners = new Set<Listener>();
  const entry = { query, listeners } as Entry;
  const mql = {
    media: query,
    onchange: null,
    get matches() {
      return matches(query);
    },
    addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
    addListener: (listener: Listener) => listeners.add(listener),
    removeListener: (listener: Listener) => listeners.delete(listener),
    dispatchEvent: () => true,
  } as unknown as MediaQueryList;
  entry.mql = mql;
  return entry;
}

function matchMediaStub(query: string): MediaQueryList {
  const entry = createMql(query);
  entries.push(entry);
  return entry.mql;
}

export function installMatchMedia(): void {
  scheme = 'light';
  entries = [];
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMediaStub,
  });
}

export function resetMatchMedia(): void {
  scheme = 'light';
  entries = [];
}

export function setSystemColorScheme(next: SystemColorScheme): void {
  scheme = next;
  for (const { query, mql, listeners } of entries) {
    const event = { matches: matches(query), media: query } as MediaQueryListEvent;
    for (const listener of listeners) listener(event);
    mql.onchange?.call(mql, event);
  }
}
