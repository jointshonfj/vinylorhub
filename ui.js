// Vinylor Hub — drobná vylepšení ovládání, která nesahají do logiky aplikace:
//  • krátké výběry (2–4 možnosti) se zobrazí jako přepínací lišta (skutečný <select> zůstane skrytý a drží hodnotu),
//  • dlouhé formuláře s víc sekcemi (Nastavení) se rozdělí do záložek, ať se nemusí scrollovat.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

function segmentize(sel) {
  if (sel.dataset.seg || sel.multiple || sel.size > 1 || sel.closest('table, .no-seg') || sel.classList.contains('of-who') || /^(ua|mv|ojSupF|ojKind|ojPay)/.test(sel.id)) return;
  const opts = [...sel.options];
  if (opts.length < 2 || opts.length > 4 || opts.some(o => o.text.length > 24)) return;
  sel.dataset.seg = '1';
  const bar = document.createElement('div');
  bar.className = 'seg seg-sel'; bar.setAttribute('role', 'group');
  if (sel.getAttribute('aria-label') || sel.title) bar.setAttribute('aria-label', sel.getAttribute('aria-label') || sel.title);
  opts.forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.textContent = o.text; b.dataset.v = o.value; bar.append(b); });
  const sync = () => $$('button', bar).forEach((b, i) => {
    const on = b.dataset.v === sel.value; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    b.disabled = sel.disabled || opts[i].disabled;
  });
  bar.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    sel.value = b.dataset.v;
    sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
    sync();
  };
  sel.addEventListener('change', sync);
  new MutationObserver(sync).observe(sel, { attributes: true, attributeFilter: ['disabled'] });
  sel.style.display = 'none'; sel.after(bar); sync();
}

function tabify(form) {
  if (form.dataset.tabs) return;
  const secs = $$(':scope > section.panel', form);
  if (secs.length < 3) return;
  form.dataset.tabs = '1';
  const bar = document.createElement('div'); bar.className = 'seg tabs-bar'; bar.setAttribute('role', 'tablist');
  const names = secs.map(s => { const h = s.querySelector('.panel-h'); const c = h.cloneNode(true); $$('.sub', c).forEach(x => x.remove()); return c.textContent.trim(); });
  const key = 'vh_tab_' + (form.id || 'f');
  let cur = Number(sessionStorage.getItem(key)); if (!(cur >= 0 && cur < secs.length)) cur = 0;
  const show = i => {
    cur = i; try { sessionStorage.setItem(key, String(i)); } catch {}
    secs.forEach((s, j) => { s.hidden = j !== i; if (j === i) { s.classList.remove('tab-in'); void s.offsetWidth; s.classList.add('tab-in'); } });
    $$('button', bar).forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', String(j === i)); });
  };
  names.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = n; b.onclick = () => show(i); bar.append(b); });
  secs[0].before(bar); show(cur);
}

let queued = false;
function enhance() {
  queued = false;
  $$('#main select:not([data-seg]), .modal select:not([data-seg])').forEach(segmentize);
  $$('#main form#sf:not([data-tabs])').forEach(tabify);
}
new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(enhance); } }).observe(document.body, { childList: true, subtree: true });
enhance();
