// Stands in for region-preload.js: the area picker and the Stop bar report to the page around them.
window.region = {
  done: (rect) => window.frameElement?.dispatchEvent(new CustomEvent('region-done', { detail: rect })),
  cancel: () => window.frameElement?.dispatchEvent(new CustomEvent('region-cancel')),
  stop: () => window.frameElement?.dispatchEvent(new CustomEvent('region-stop')),
  discard: () => window.frameElement?.dispatchEvent(new CustomEvent('region-discard')),
  windows: async () => window.frameElement?.regionWindows?.() || [],   // what Window can pick: the page says
};

// The app only ever runs on a Mac; this page also opens on phones. The first bar drops its mark and
// hint where they don't fit, and a finger works as the mouse.
document.head.insertAdjacentHTML('beforeend', `<style>
  @media (max-width: 529px) { #choose.bar { min-width: 0; gap: 8px; padding-left: 5px; } #choose .mark, #choose .rule, #choose #hint { display: none; } }
  @media (max-width: 339px) { #choose.bar .mode { padding: 0 7px; } }
  html { touch-action: none; }
</style>`);
for (const [touch, mouse] of [['touchstart', 'mousedown'], ['touchmove', 'mousemove'], ['touchend', 'mouseup']]) {
  addEventListener(touch, (e) => {
    if (e.target.closest?.('.bar')) return;   // the buttons take ordinary taps
    e.preventDefault();
    const t = e.changedTouches[0];
    e.target.dispatchEvent(new MouseEvent(mouse, { clientX: t.clientX, clientY: t.clientY, button: 0, bubbles: true }));
  }, { passive: false });
}
