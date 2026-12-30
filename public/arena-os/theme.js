// One theme for the whole site: System (follow the Mac) · Light · Dark.
// Kept in localStorage, so every page, and every demo framed inside a page, shows the same one.
// A pick lasts until macOS next changes appearance, then it's System again. It's saved with the system scheme it was
// made under ("dark@light"), so a change made while the site was closed counts too.
// Pages keep writing ordinary `@media (prefers-color-scheme: …)` CSS; when a theme is picked, this
// rewrites those media rules to always / never match, and puts them back for System.
// Any element with [data-theme-toggle] becomes the switch; a page without one shows none.
(() => {
  const KEY = 'theme', D = document, root = D.documentElement;
  // the Mac's own scheme: asked of the top page, since a frame can be told its embedder's colour-scheme instead
  let mq; try { mq = window.top.matchMedia('(prefers-color-scheme: dark)'); } catch { mq = matchMedia('(prefers-color-scheme: dark)'); }
  const sys = () => (mq.matches ? 'dark' : 'light');
  const read = () => {
    try { const t = window.top.pageTheme?.(); if (t) return t; } catch { /* framed by another site */ }   // the page has one of its own, for its frames too
    try {
      const saved = localStorage.getItem(KEY); if (!saved) return 'system';
      const [t, under] = saved.split('@');
      if ((t === 'light' || t === 'dark') && under === sys()) return t;
      localStorage.removeItem(KEY);                              // the Mac has changed since: forget the pick
    } catch { /* no storage */ }
    return 'system';
  };
  const name = (t) => t[0].toUpperCase() + t.slice(1);

  // every colour-scheme media rule, with its original text (the array keeps the rule objects alive)
  const rules = [];
  const scan = (list) => {
    for (const r of list) {
      if (r.media && /prefers-color-scheme/.test(r.media.mediaText) && !rules.some((x) => x.r === r)) rules.push({ r, text: r.media.mediaText });
      if (r.cssRules) scan(r.cssRules);
    }
  };
  const collect = () => { for (const s of D.styleSheets) { try { scan(s.cssRules); } catch { /* another origin's sheet */ } } };

  const apply = (t = read()) => {
    collect();
    if (t === 'system') { delete root.dataset.theme; root.style.colorScheme = ''; }
    else { root.dataset.theme = t; root.style.colorScheme = t; }
    for (const { r, text } of rules) {
      r.media.mediaText = t === 'system' ? text
        : text.replace(/\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/g, (_, s) => (s === t ? '(min-width: 0px)' : '(max-width: -1px)'));
    }
    D.querySelectorAll('[data-theme-toggle]').forEach((b) => { b.textContent = 'Theme: ' + name(t); });
    D.querySelectorAll('iframe').forEach((f) => { try { f.contentWindow.siteTheme?.apply(t); } catch { /* not ours */ } });
  };

  const set = (t) => {
    try { t === 'system' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, t + '@' + sys()); } catch { /* private mode: this page only */ }
    apply(t);
  };
  const order = ['system', 'light', 'dark'];
  const cycle = () => set(order[(order.indexOf(read()) + 1) % 3]);
  window.siteTheme = { apply, set, cycle, get: read };

  apply();                                                       // before the page paints: this runs right after its <style>
  addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) apply(); });   // another tab or the framing page changed it

  mq.addEventListener('change', () => apply());                  // macOS changed: drops the pick

  D.addEventListener('DOMContentLoaded', () => {
    const toggles = D.querySelectorAll('[data-theme-toggle]');
    const css = D.createElement('style');
    css.textContent = `:where([data-theme-toggle]) { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }`;
    D.head.append(css);
    toggles.forEach((b) => b.addEventListener('click', cycle));
    apply();                                                     // label the switches, and catch any sheet added since
  });
})();
