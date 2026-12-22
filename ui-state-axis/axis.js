// ui-state-axis checks, injected into a page.
// g: does the screen shape match the declared state axis?
// h: do table columns stay put when you click each step or chip?
// Uses generic selectors only, so it works on any design system.
// Declaration is read from the first of:
//   <meta name="ui-state-axis" content="..."> , [data-state-axis] ,
//   a "ui-state-axis: ..." comment in the first 6000 chars of a same-origin script.
// Values: ordered, unordered, none (Korean 순서 있음, 순서 없음, 없음 also accepted).
window.__AXIS = (() => {
  const vis = e => !!e.offsetParent;
  const STEP = '[aria-current="step"], [data-step]';
  const CHIP = '[role="tablist"] [role="tab"], [data-state-chip]';
  const NORM = { ordered: 'ordered', unordered: 'unordered', none: 'none', '순서 있음': 'ordered', '순서 없음': 'unordered', '없음': 'none' };
  const steps = () => [...document.querySelectorAll(STEP)].filter(vis);
  const chips = () => [...document.querySelectorAll(CHIP)].filter(vis);
  const table = () => [...document.querySelectorAll('table')].find(t => vis(t) && t.querySelector('thead th'));
  async function declared() {
    const m = document.querySelector('meta[name="ui-state-axis"]');
    if (m) return { ax: NORM[m.content.trim()], src: 'meta' };
    const d = document.querySelector('[data-state-axis]');
    if (d) return { ax: NORM[d.dataset.stateAxis.trim()], src: 'data-state-axis' };
    for (const s of [...document.scripts].reverse()) {
      if (!s.src || new URL(s.src).origin !== location.origin) continue;
      try {
        const t = (await (await fetch(s.src)).text()).slice(0, 6000);
        const x = t.match(/(?:ui-state-axis:|상태 축)\s*(unordered|ordered|none|순서 있음|순서 없음|없음)/);
        if (x) return { ax: NORM[x[1]], src: s.src.split('/').pop().split('?')[0] };
      } catch (e) {}
    }
    return { ax: null, src: null };
  }
  async function g() {
    const hasT = !!table(), st = steps().length > 0, ch = chips().length > 0;
    const { ax, src } = await declared();
    if (!hasT && !ax) return { n: 0, why: 'not a list screen' };
    if (!ax) return { n: 1, why: 'no declaration: run check.py --draft to get the spec questions' };
    if (ax === 'ordered' && !st) return { n: 1, why: 'declared ordered but no stepper (' + src + ')' };
    if (ax === 'unordered' && st) return { n: 1, why: 'declared unordered but has a stepper (' + src + ')' };
    if (ax === 'none' && (st || ch)) return { n: 1, why: 'declared none but has a stepper or chips (' + src + ')' };
    return { n: 0, why: ax + ' (' + src + ')' };
  }
  async function h() {
    const head = () => { const t = table(); if (!t) return null; const H = [...t.querySelectorAll('thead th')]; return { k: H.map(x => x.textContent.trim()).join('|'), x: H.map(x => Math.round(x.getBoundingClientRect().left)) }; };
    const B = () => [...steps(), ...chips()].filter(b => !b.closest('a[href]'));
    const at = location.href, rows = [], n = B().length;
    for (let i = 0; i < n; i++) {
      const b = B()[i]; if (!b) break;
      const lab = b.textContent.trim().slice(0, 16); b.click();
      await new Promise(r => setTimeout(r, 250));
      if (location.href !== at) break;
      const x = head(); if (x) rows.push([lab, x]);
    }
    // Compare only tables with the same header text (a step that shows a different table is skipped).
    let max = 0, who = ''; const G = {};
    rows.forEach(r => (G[r[1].k] = G[r[1].k] || []).push(r));
    Object.values(G).forEach(ok => ok[0][1].x.forEach((_, j) => { const c = ok.map(r => r[1].x[j]); const d = Math.max(...c) - Math.min(...c); if (d > max) { max = d; who = ok.find(r => r[1].x[j] === Math.max(...c))[0]; } }));
    return { n: max > 1 ? 1 : 0, max, who };
  }
  // For --draft: the state labels a screen shows (steps, chips, status column values) and its current shape.
  async function labels() {
    const clean = e => { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); const parts = []; let n; while ((n = w.nextNode())) { const t = n.textContent.replace(/\s+/g, ' ').trim(); if (t && !/^[\d,.]+$/.test(t)) parts.push(t); } return parts.join(' ').replace(/^\d+\.?\s+/, '').replace(/\s+[\d,]+$/, '').trim(); };
    const ALL = /^(all|전체)$/i;
    const st = steps().map(clean).filter(Boolean);
    const ch = chips().map(clean).filter(x => x && !ALL.test(x));
    let col = [];
    const t = table();
    if (t) {
      const H = [...t.querySelectorAll('thead th')].map(h => h.textContent.trim());
      const j = H.findIndex(h => /status|stage|state|상태|단계/i.test(h));
      if (j >= 0) col = [...new Set([...t.querySelectorAll('tbody tr')].map(r => (r.children[j] || {}).textContent || '').map(x => x.trim()).filter(x => x && x.length < 24))].slice(0, 12);
    }
    const { ax } = await declared();
    return { table: !!t, steps: st, chips: ch, col, shape: st.length ? 'steps' : ch.length ? 'chips' : 'none', declared: ax };
  }
  return { g, h, declared, labels };
})();
