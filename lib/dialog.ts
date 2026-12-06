/**
 * Light dismiss (click the backdrop to close) where `<dialog closedby="any">` isn't
 * supported yet. Tests the pointer position, not the event target, since the dialog is
 * also the target for its own padding; press and release must both land outside.
 */
export function addLightDismissFallback(dialog: HTMLDialogElement) {
  if ('closedBy' in HTMLDialogElement.prototype) return () => {};
  const outside = (event: PointerEvent) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };
  let pressedOutside = false;
  const onDown = (event: PointerEvent) => (pressedOutside = outside(event));
  const onUp = (event: PointerEvent) => {
    if (pressedOutside && outside(event)) dialog.close();
  };
  dialog.addEventListener('pointerdown', onDown);
  dialog.addEventListener('pointerup', onUp);
  return () => {
    dialog.removeEventListener('pointerdown', onDown);
    dialog.removeEventListener('pointerup', onUp);
  };
}
