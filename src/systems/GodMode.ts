declare global {
  interface Window {
    __godMode__: boolean;
  }
}

if (typeof window !== 'undefined' && typeof window.__godMode__ === 'undefined') {
  window.__godMode__ = true;
}

export function isGodMode(): boolean {
  return typeof window !== 'undefined' && window.__godMode__ === true;
}
