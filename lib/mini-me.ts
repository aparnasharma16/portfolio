import { wardrobe } from '@/components/miniMeWardrobe';
import { useSyncExternalStore } from 'react';

/**
 * Mini-me's shared state, used by the avatar (`MiniMe`), the ⌘K palette, and the terminal:
 * her outfit (`changeOutfit`: she twirls into it), whether she's hidden, her size, and
 * requests for a trick.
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
  if (isMiniMeHidden()) setMiniMeHidden(false);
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

/*
 * Hidden and size: remembered per browser (localStorage), so a visitor who sent her away
 * or resized her keeps that choice on later visits.
 */

const HIDDEN_KEY = 'mini-me-hidden';
const SIZE_KEY = 'mini-me-size';
/** Her sizes, as a scale on the drawing. */
export const miniMeSizes = [
  { name: 'small', scale: 0.8 },
  { name: 'medium', scale: 1 },
  { name: 'large', scale: 1.3 },
] as const;
export type MiniMeSize = (typeof miniMeSizes)[number]['name'];
const DEFAULT_SIZE = 1;

const prefs = { hidden: false, size: DEFAULT_SIZE, loaded: false };
const prefListeners = new Set<() => void>();

function loadPrefs() {
  if (prefs.loaded || typeof window === 'undefined') return;
  prefs.loaded = true;
  try {
    prefs.hidden = localStorage.getItem(HIDDEN_KEY) === '1';
    const size = miniMeSizes.findIndex((s) => s.name === localStorage.getItem(SIZE_KEY));
    if (size >= 0) prefs.size = size;
  } catch {
    // Storage blocked: defaults for this visit.
  }
}

function savePref(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage blocked: the change still applies to this page view.
  }
  prefListeners.forEach((listener) => listener());
}

function subscribePrefs(listener: () => void) {
  prefListeners.add(listener);
  return () => prefListeners.delete(listener);
}

export function isMiniMeHidden() {
  loadPrefs();
  return prefs.hidden;
}

/** Send her away, or bring her back. */
export function setMiniMeHidden(hidden: boolean) {
  loadPrefs();
  if (prefs.hidden && !hidden) justShown = true;
  prefs.hidden = hidden;
  savePref(HIDDEN_KEY, hidden ? '1' : null);
}

let justShown = false;
/** True once after she's brought back, so she can say hello instead of the usual line. */
export function consumeJustShown() {
  const was = justShown;
  justShown = false;
  return was;
}

export function useMiniMeHidden() {
  // Server render: hidden, so she never flashes in for a visitor who sent her away.
  return useSyncExternalStore(subscribePrefs, isMiniMeHidden, () => true);
}

/** Her size: an index into `miniMeSizes`. */
export function getMiniMeSize() {
  loadPrefs();
  return prefs.size;
}

export function setMiniMeSize(index: number) {
  loadPrefs();
  prefs.size = Math.max(0, Math.min(miniMeSizes.length - 1, index));
  savePref(SIZE_KEY, prefs.size === DEFAULT_SIZE ? null : miniMeSizes[prefs.size].name);
  // Resizing her while she's away would show nothing: bring her back too.
  if (prefs.hidden) setMiniMeHidden(false);
  return miniMeSizes[prefs.size].name;
}

export function useMiniMeSize() {
  return useSyncExternalStore(subscribePrefs, getMiniMeSize, () => DEFAULT_SIZE);
}

/** Ask her for a trick (a random move or hobby). Brings her back if she was hidden. */
let onTrick: (() => void) | null = null;
// Asked while she was away: she does it as soon as she's back.
let trickPending = false;
export function requestTrick() {
  if (isMiniMeHidden()) setMiniMeHidden(false);
  if (onTrick) onTrick();
  else trickPending = true;
}
export function handleTrickRequests(handler: () => void) {
  onTrick = handler;
  if (trickPending) {
    trickPending = false;
    handler();
  }
  return () => {
    if (onTrick === handler) onTrick = null;
  };
}

/** Send her away: she waves goodbye first if she's on the page. */
let onHide: (() => void) | null = null;
export function requestHide() {
  if (onHide) onHide();
  else setMiniMeHidden(true);
}
export function handleHideRequests(handler: () => void) {
  onHide = handler;
  return () => {
    if (onHide === handler) onHide = null;
  };
}
