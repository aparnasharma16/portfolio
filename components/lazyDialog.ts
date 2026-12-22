'use client';

import { showToast } from '@/components/Toast';
import { lazy, useEffect, type ComponentType } from 'react';

type DialogProps = { open: boolean; onClose: () => void };

/** Stands in for a dialog whose code didn't arrive: says so on each try, and closes again. */
function DialogUnavailable({ open, onClose }: DialogProps) {
  useEffect(() => {
    if (!open) return;
    showToast('Couldn’t load that. Reload the page to try again', 'error');
    onClose();
  }, [open, onClose]);
  return null;
}

/**
 * `lazy` for the on-demand dialogs (search, terminal). A chunk can fail to load (offline, or
 * a tab left open across a deploy); without this, that error would replace the whole page.
 */
export function lazyDialog(load: () => Promise<{ default: ComponentType<DialogProps> }>) {
  return lazy(() => load().catch(() => ({ default: DialogUnavailable })));
}
