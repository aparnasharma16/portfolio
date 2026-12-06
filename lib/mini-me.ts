import { wardrobe } from '@/components/miniMeWardrobe';
import { useSyncExternalStore } from 'react';

/**
 * Mini-me's current outfit, shared by the avatar (`MiniMe`), the ⌘K palette, and the
 * terminal. Anything can ask her to change with `changeOutfit`; she twirls into it.
 */

const STORAGE_KEY = 'mini-me-outfit';
let current = 0;
const listeners = new Set<() => void>();
let onRequest: ((index: number) => void) | null = null;

const wrap = (index: number) => ((index % wardrobe.length) + wardrobe.length) % wardrobe.length;

export function getOutfitIndex() {
  return current;
}

/** Put the outfit on now (no twirl) and remember it for this visit. */
export function setOutfitIndex(index: number) {
  current = wrap(index);
  try {
    sessionStorage.setItem(STORAGE_KEY, String(current));
  } catch {
    // Storage blocked: she just won't remember between reloads.
  }
  listeners.forEach((listener) => listener());
}

/** The outfit from earlier in this visit, if there is one. */
export function storedOutfitIndex(): number | null {
  try {
    const value = Number(sessionStorage.getItem(STORAGE_KEY) ?? NaN);
    return Number.isFinite(value) ? wrap(value) : null;
  } catch {
    return null;
  }
}

/** Ask her to change: into `index`, or the next outfit. She twirls into it if she can. */
export function changeOutfit(index?: number) {
  const target = wrap(index ?? current + 1);
  if (onRequest) onRequest(target);
  else setOutfitIndex(target);
}

/** `MiniMe` handles change requests (so it can twirl); returns the unregister function. */
export function handleOutfitRequests(handler: (index: number) => void) {
  onRequest = handler;
  return () => {
    if (onRequest === handler) onRequest = null;
  };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useOutfitIndex() {
  return useSyncExternalStore(subscribe, getOutfitIndex, () => 0);
}
