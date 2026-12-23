// Keeps the page still while a finger draws, slices or steers. Phones otherwise drag the whole page along with the finger.
export function holdStill(el) {
  const stop = e => { if (e.cancelable && !(e.type === 'touchstart' && e.target.closest?.('button:not(.flying):not(.balloon), a, input'))) e.preventDefault(); };
  for (const t of ['touchstart', 'touchmove', 'gesturestart']) el.addEventListener(t, stop, { passive: false });
  for (const t of ['dragstart', 'selectstart', 'contextmenu']) el.addEventListener(t, e => e.preventDefault());
}
