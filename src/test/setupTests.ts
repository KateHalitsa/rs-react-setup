import { vi, beforeEach, afterEach } from 'vitest';

export const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

beforeEach(() => {
  mockFetch.mockReset();
});

afterEach(() => {
  vi.clearAllMocks();
});
Object.defineProperty(window, 'scrollTo', {
  configurable: true,
  value: () => {},
});
