/* Blood Isles language layer.
   English is the source text everywhere. For another language, lang-<code>.js fills I18N.pack:
   - data: names and texts for the KIND, RACE, ULT, GOODS and CLS tables, applied once core.js has loaded
   - text: exact English strings shown on screen and their translation
   - re:   [RegExp, replacement string or function] for strings with numbers or names in them
   - html: whole blocks of markup to swap, keyed by element id (the Rules, for example)
   On screen text is translated as it is drawn, through a MutationObserver. */
const I18N = (() => {
  let lang = 'en'; try { lang = localStorage.getItem('isles-lang') || (/^th/i.test(navigator.language) ? 'th' : 'en') } catch { }
  const I = { lang, pack: null, missing: new Set(), names: ['en', 'th'], label: { en: 'English', th: 'ไทย' } };
  I.set = l => { try { localStorage.setItem('isles-lang', l) } catch { } location.reload() };
  const ATTR = ['title', 'placeholder', 'aria-label', 'alt'];
  I.t = s => { const P = I.pack; if (!P || s == null) return s; const t = String(s).trim(); if (!t || !/[A-Za-z]/.test(t)) return s;
    let o = P.text[t]; if (o === undefined) for (const [r, f] of P.re) { const m = t.match(r); if (m) { o = typeof f === 'function' ? f(...m) : t.replace(r, f); break } }
    if (o === undefined) { I.missing.add(t); return s } return String(s).replace(t, o) };
  const skip = el => el && (el.closest?.('script,style,[data-noi18n]'));
  const doText = n => { if (skip(n.parentElement)) return; const o = I.t(n.data); if (o !== n.data) n.data = o };
  const doEl = el => { if (skip(el)) return; for (const a of ATTR) if (el.hasAttribute?.(a)) { const v = el.getAttribute(a), o = I.t(v); if (o !== v) el.setAttribute(a, o) } if (el.id && I.pack.html[el.id] && !el.dataset.i18n) { el.dataset.i18n = 1; el.innerHTML = I.pack.html[el.id] } };
  const walk = root => { if (root.nodeType === 3) return doText(root); if (root.nodeType !== 1) return; doEl(root); const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n) };
  I.data = () => { const D = I.pack?.data; if (!D) return; const T = { KIND, RACE, ULT, GOODS, ...(typeof CLS !== 'undefined' ? { CLS } : {}) }; /* CLS: Lord Ascendancy paths */ for (const tb in D) { const X = T[tb]; if (!X) continue; for (const k in D[tb]) if (X[k]) Object.assign(X[k], D[tb][k]) } I.pack.after?.() };
  I.start = () => { const P = I.pack; if (!P) return; document.documentElement.lang = I.lang; if (P.title) document.title = P.title; walk(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') doText(m.target); else if (m.type === 'attributes') doEl(m.target); else m.addedNodes.forEach(walk) } }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR }) };
  /* the language picker: on the title screen and in Settings */
  I.picker = () => { const mk = () => { const d = document.createElement('div'); d.className = 'lang'; d.setAttribute('data-noi18n', ''); d.innerHTML = I.names.map(l => `<button class="bt s${l === I.lang ? ' on' : ''}" data-lang="${l}">${I.label[l]}</button>`).join(''); return d };
    document.getElementById('start')?.firstElementChild?.append(mk()); const m = document.getElementById('music'); if (m) { const row = document.createElement('div'); row.className = 'op'; row.innerHTML = `<span style="width:auto">${I.lang === 'th' ? 'ภาษา' : 'Language'}</span>`; row.setAttribute('data-noi18n', ''); row.append(mk()); m.querySelector('h2')?.after(row) }
    document.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== I.lang) I.set(b.dataset.lang) }) };
  return I;
})();
