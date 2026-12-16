// The membrane is displaced only in depth. Its orthographic UVs remain exact.
export function surfacePoint(x: number, y: number, rect: DOMRect) {
  return { x: (x - rect.left) / rect.width, y: 1 - (y - rect.top) / rect.height };
}

export function isBackground(target: EventTarget | null) {
  return (
    target instanceof Element &&
    !target.closest(
      'a,button,input,textarea,select,label,summary,form,nav,header,footer,[contenteditable],[role="button"],[role="menu"],[role="dialog"],dialog,[data-radix-popper-content-wrapper]'
    )
  );
}
