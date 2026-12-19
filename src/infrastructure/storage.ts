/**
 * Safely resolves browser localStorage without throwing in restricted privacy modes
 * or non-browser runtimes where global localStorage may be undefined or uninitialized.
 */
export function resolveBrowserStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const candidate: Storage | undefined = window.localStorage;
    if (
      typeof candidate === 'object' &&
      typeof candidate.getItem === 'function' &&
      typeof candidate.setItem === 'function' &&
      typeof candidate.removeItem === 'function'
    ) {
      return candidate;
    }
    return null;
  } catch {
    return null;
  }
}
