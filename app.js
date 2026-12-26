/* FirstClub Discover — app logic (vanilla JS, hash routing). */
'use strict';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const J = a => a.join('');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = n => '₹' + Number(n).toLocaleString('en-IN');
const disc = p => p.mrp > p.price ? Math.round((p.mrp - p.price) / p.mrp * 100) : 0;
const fmtK = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n);
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const day = s => new Date(s + 'T00:00:00');
const fmtD = s => day(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TODAY = new Date();
const TREND_MIN = 650; // demo "orders this week" needed before we call something Trending

const PM = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
const BM = Object.fromEntries(BRANDS.map(b => [b.id, b]));
const BRAND_BY_NAME = Object.fromEntries(BRANDS.map(b => [b.name, b]));
const CM = Object.fromEntries(CAMPAIGNS.map(c => [c.id, c]));
const COLL = Object.fromEntries(COLLECTIONS.map(c => [c.id, c]));
const VM = Object.fromEntries(VIDEOS.map(v => [v.id, v]));

function campStatus(c) {
  const end = new Date(day(c.end).getTime() + 864e5);
  if (TODAY < day(c.start)) return 'upcoming';
  if (TODAY >= end) return 'ended';
  return 'active';
}
const activeFeatured = () => CAMPAIGNS.filter(c => c.featured && campStatus(c) === 'active');
const activeSeasonal = () => CAMPAIGNS.filter(c => c.seasonal && campStatus(c) === 'active');
const initials = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

/* ---------- icons ---------- */
const I = {
  back: '<path d="M15 18l-6-6 6-6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  bookmark: '<path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', sort: '<path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor" stroke="none"/>',
  vol: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  mute: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M23 9l-6 6M17 9l6 6"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
  chev: '<path d="M9 18l6-6-6-6"/>', check: '<path d="M20 6L9 17l-5-5"/>', cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', minus: '<path d="M5 12h14"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', larrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>', bag: '<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>'
};
const ic = (n, s = 22, fill = false) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- images (lazy, graceful fallback) ---------- */
function fbTile(emoji, cls = '', tint = '') {
  return `<div class="fb ${cls}" aria-hidden="true"${tint ? ` style="--tint:${tint}"` : ''}><span>${emoji || '🛒'}</span></div>`;
}
function imgTag(id, alt, emoji, cls = '', w = 480, extra = '', eager = false) {
  if (!id) return fbTile(emoji, cls);
  return `<img class="${cls}" src="${U(id, w, extra)}" alt="${esc(alt)}" ${eager ? '' : 'loading="lazy"'} decoding="async" draggable="false" data-emoji="${emoji || ''}" onerror="imgFail(this)">`;
}
const missingProductPhoto = p => `<span class="product-photo-missing" role="img" aria-label="${esc(p.name)}">Photo unavailable</span>`;
const pimg = (p, w = 360) => p.cutout ? `<img src="${p.cutout}" alt="${esc(p.name)}" style="object-fit:contain;padding:4%" draggable="false">` : p.img ? imgTag(p.img, p.name, p.emoji, '', w) : missingProductPhoto(p);
window.imgFail = el => { el.outerHTML = fbTile(el.dataset.emoji, el.className); };

/* ---------- state (persisted per viewer) ---------- */
const DEF = () => ({ user: null, onboarded: false, prefs: null, addr: 0, pay: 'upi', upiApp: 'gpay', upiId: '', card: null, wallet: 0, walletActivity: [], myAddrs: [], tmpAddr: null, cart: {}, liked: {}, saved: { offers: [], videos: [], collections: [] }, recent: { campaigns: [], products: [], searches: [] }, read: {}, notify: {}, filter: 'foryou', aff: {}, muted: true, orders: [] });
// Real phone (installed app or mobile browser): use the phone's own status bar, hide the demo one used in the desktop iPhone frame.
const markReal = () => {
  const native = document.documentElement.classList.contains('native') || !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const touchDevice = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  document.documentElement.classList.toggle('real', native || touchDevice || !matchMedia('(min-width:600px) and (min-height:700px)').matches);
};
markReal(); addEventListener('resize', markReal);
let S = DEF();
try { const raw = JSON.parse(localStorage.getItem('fc-discover') || 'null'); if (raw) S = { ...DEF(), ...raw, saved: { ...DEF().saved, ...raw.saved }, recent: { ...DEF().recent, ...raw.recent } }; } catch (e) { /* storage unavailable */ }
Object.keys(S.cart).forEach(id => { if (!PM[id] || !PM[id].stock) delete S.cart[id]; });
if (S.user) ADDRESSES.forEach(a => { if (a.name === 'Demo Customer') a.name = S.user.name; });
const persist = () => { try { localStorage.setItem('fc-discover', JSON.stringify(S)); } catch (e) { } };
// Keep earlier video likes when moving them into Profile > Saved > Videos.
if (!S.videoLikesSavedV1) {
  S.saved.videos = [...new Set([...S.saved.videos, ...Object.keys(S.liked).filter(id => S.liked[id] && VM[id])])];
  S.saved.videos.forEach(id => { if (VM[id]) S.liked[id] = 1; });
  S.videoLikesSavedV1 = true; persist();
}
function pushRecent(k, id) { const a = S.recent[k].filter(x => x !== id); a.unshift(id); S.recent[k] = a.slice(0, 8); persist(); }
function bump(cat, n = 1) { S.aff[cat] = (S.aff[cat] || 0) + n; persist(); }
const aff = p => S.aff[p.cat] || 0;
const isSaved = (t, id) => S.saved[t].includes(id);
function toggleSaved(t, id) { const on = isSaved(t, id); S.saved[t] = on ? S.saved[t].filter(x => x !== id) : [id, ...S.saved[t]]; if (t === 'videos') { if (on) delete S.liked[id]; else S.liked[id] = 1; } persist(); return !on; }

/* ---------- elements ---------- */
const phone = $('#phone'), topEl = $('#top'), searchwrap = $('#searchwrap'), screen = $('#screen'), navEl = $('#nav'), cartbar = $('#cartbar'), overlay = $('#overlay'), toastEl = $('#toast');

/* ---------- cart ---------- */
const maxQty = p => Math.min(p.stock, 10);
const cartCount = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
const cartTotal = () => Object.entries(S.cart).reduce((s, [id, q]) => s + PM[id].price * q, 0);
function cartCtl(p, big = false) {
  const q = S.cart[p.id] || 0, a = `class="ctl${big ? ' big' : ''}" data-ctl="${p.id}" data-big="${big ? 1 : 0}"`;
  if (!p.stock) { const on = !!S.notify[p.id]; return `<div ${a}><button class="add notify ${on ? 'on' : ''}" data-act="notify" data-id="${p.id}" aria-pressed="${on}">${on ? (big ? '✓ We’ll notify you' : '✓ Notifying') : (big ? 'Notify me' : 'Notify')}</button></div>`; }
  if (!q) return `<div ${a}><button class="add" data-act="add" data-id="${p.id}" aria-label="Add ${esc(p.name)} to cart">${big ? 'Add to cart' : '<img src="assets/figma/card-plus.svg" alt="">'}</button></div>`;
  return `<div ${a}><div class="step"><button data-act="dec" data-id="${p.id}" aria-label="Decrease ${esc(p.name)} quantity">${big ? '−' : '<img src="assets/figma/ic-minus.svg" alt="">'}</button><span aria-live="polite">${q}${big ? ' in cart' : ''}</span><button data-act="inc" data-id="${p.id}" class="${q >= maxQty(p) ? 'max' : ''}" aria-label="Increase ${esc(p.name)} quantity">${big ? '+' : '<img src="assets/figma/ic-plus.svg" alt="">'}</button></div></div>`;
}
function refreshCtl(id) { $$(`[data-ctl="${id}"]`).forEach(n => { n.outerHTML = cartCtl(PM[id], n.dataset.big === '1'); }); $$('[data-cartcount]').forEach(n => { const c = cartCount(); n.textContent = c; n.hidden = !c; }); }
function setQty(id, q) { const p = PM[id]; q = Math.max(0, Math.min(q, maxQty(p))); if (q) S.cart[id] = q; else delete S.cart[id]; persist(); refreshCtl(id); updateCartBar(); if (curPath === '/cart') rerender(); }
const tapLock = {};

/* ---------- toast / sheets / dialogs ---------- */
let toastT, lastToastKey = '', lastToastAt = 0;
function dismissToast() { clearTimeout(toastT); toastEl.classList.remove('show'); toastEl.inert = true; lastToastKey = ''; lastToastAt = 0; }
// Message popup: a dark-green "island" that drops from the top, morphs open, and shows a check, thumbnail or icon.
const TZ_ICON = { ok: 'check', warn: 'info', out: 'minus', info: 'info' };
function toastKind(msg) {
  if (/couldn.t|isn.t|not supported|not available|unavailable|invalid|failed|can no longer|already packed|out of stock|^(only|enter|allow|maximum|choose|please)/i.test(msg)) return 'warn';
  if (/removed|cancelled|cleared/i.test(msg)) return 'out';
  if (/^(finding|listening|everything here)/i.test(msg)) return 'info';
  return 'ok';
}
function toast(msg, label, fn, o = {}) {
  if (!msg) return false;
  const kind = o.kind || toastKind(msg), title = o.title || msg, sub = o.sub || '';
  const action = !!label && typeof fn === 'function';
  const key = o.key || [kind, title, sub].join('|'), now = Date.now();
  // Repeated taps must not restart the same warning or confirmation animation.
  if (key === lastToastKey && (toastEl.classList.contains('show') || now - lastToastAt < 2500)) return false;
  lastToastKey = key; lastToastAt = now;
  const duration = action ? 6000 : kind === 'warn' ? 4500 : 2800;
  const icon = o.p ? `<span class="tz-th">${pimg(o.p, 120)}</span><i class="tz-ck">${ic('check', 12)}</i>` : `<span class="tz-gl">${ic(TZ_ICON[kind] || 'check', 18)}</span>`;
  toastEl.inert = false; toastEl.className = `toast tz tz-${kind}`;
  toastEl.style.setProperty('--toast-duration', duration + 'ms');
  toastEl.setAttribute('role', kind === 'warn' ? 'alert' : 'status');
  toastEl.setAttribute('aria-live', kind === 'warn' ? 'assertive' : 'polite');
  toastEl.setAttribute('aria-atomic', 'true');
  toastEl.innerHTML = `<span class="tz-ic">${icon}</span><span class="tz-tx"><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>${action ? `<button type="button" id="tact">${esc(label)} ${ic('arrow', 14)}</button>` : ''}<span class="tz-bar" aria-hidden="true"></span>`;
  void toastEl.offsetWidth; toastEl.classList.add('show');
  if (action) $('#tact').onclick = () => { dismissToast(); fn(); };
  clearTimeout(toastT); toastT = setTimeout(() => { toastEl.classList.remove('show'); toastEl.inert = true; }, duration);
  return true;
}
function savedRemovalToast(type, id, refresh) {
  toast('Removed from saved', 'Undo', () => { if (!isSaved(type, id)) toggleSaved(type, id); refresh?.(); }, { key: `saved-remove:${type}:${id}` });
}
let SH = null; // active sheet: {render, temp, onApply}
function openSheet(o) {
  dismissToast(); SH = o;
  overlay.innerHTML = `<div class="backdrop" data-act="bdclose"><div class="sheet${o.fullscreen ? ' sheet-fullscreen' : ''}" role="dialog" aria-modal="true" tabindex="-1" aria-label="${esc(o.title)}"><div class="grab"></div><div class="sh-h"><h3>${esc(o.title)}</h3><button class="sheet-close" data-act="sheetx" aria-label="Close">${ic('close', 20)}</button></div><div class="sh-b" id="shb">${o.render()}</div>${o.foot ? `<div class="sh-f">${o.foot}</div>` : ''}</div></div>`;
  const bd = overlay.firstChild;
  requestAnimationFrame(() => { if (overlay.firstChild !== bd) return; bd.classList.add('show'); const f = $('.sheet', bd); f && f.focus({ preventScroll: true }); phone.scrollTop = 0; });
}
/* Product details as a bottom sheet with the product-card arch on top (50–75% of the screen).
   The page behind is dimmed and blurred. Direct links to /product/:id still open the full page. */
const ARCH = `<svg class="ps-arch" viewBox="0 0 402 76" preserveAspectRatio="none" aria-hidden="true"><path d="M0 76V58C0 26 92 0 201 0S402 26 402 58V76Z" fill="#fff"/><path d="M118 30.5C140 16 169 8.5 201 8.5S262 16 284 30.5C290 34.5 287 42 279.5 42H122.5C115 42 112 34.5 118 30.5Z" fill="none" stroke="#E6E8E3" stroke-width="2"/></svg>`;
function openProductSheet(id) {
  const p = PM[id]; if (!p) return; dismissToast();
  pushRecent('products', id); bump(p.cat);
  const d = disc(p), b = BRAND_BY_NAME[p.brand], ci = CAT[p.cat] || {}, so = isSaved('offers', id);
  const stock = !p.stock ? ['bad', 'Out of stock'] : p.stock <= 8 ? ['warn', `Only ${p.stock} left`] : ['ok', 'In stock'];
  const long = (p.desc || '').length > 90;
  const photos = [...new Set([p.cutout, ...(p.gallery || [])].filter(Boolean))];
  overlay.innerHTML = `<div class="backdrop pbd" data-act="bdclose"><div class="psheet" role="dialog" aria-modal="true" aria-label="${esc(p.name)}">
    ${ARCH}<div class="ps-img">${pimg(p, 600)}</div>
    <button class="ps-x" data-act="psclose" aria-label="Close">${ic('close', 20)}</button>
    <div class="ps-body">
      ${photos.length > 1 ? `<div class="ps-gallery" role="group" aria-label="Product photos">${J(photos.map((src, i) => `<button data-act="psphoto" data-src="${esc(src)}" aria-label="View photo ${i + 1} of ${photos.length}" aria-pressed="${i === 0}"><img src="${esc(src)}" alt="" loading="lazy"></button>`))}</div>` : ''}
      <div class="ps-row1">${b ? `<button class="pbrand" data-go="/discover/brand/${b.id}">${esc(p.brand)} ›</button>` : `<span class="pbrand">${esc(p.brand)}</span>`}
        <span class="ps-acts">${d ? `<button class="ib sm ${so ? 'on' : ''}" data-act="pssave" data-id="${id}" aria-pressed="${so}" aria-label="${so ? 'Remove saved offer' : 'Save offer'}">${ic('heart', 19, so)}</button>` : ''}${shareBtn(p.name, `/product/${id}`)}</span></div>
      <div class="ps-row2"><div><h2>${esc(p.name)}</h2><span class="psize">${esc(p.size)}${p.tag ? ` · ${esc(p.tag)}` : ''}</span></div></div>
      <div class="price"><b>${inr(p.price)}</b>${d ? `<s>MRP ${inr(p.mrp)}</s><span class="offchip">${d}% OFF</span>` : '<small>MRP (incl. of all taxes)</small>'}</div>
      ${d ? `<p class="ps-save">You save ${inr(p.mrp - p.price)}</p>` : ''}
      <div class="ps-facts"><div class="ps-fact ${stock[0]}"><span>Availability</span><b>${stock[1]}</b></div><div class="ps-fact"><span>Delivery</span><b>${etaOf(p).replace('-', '–')} mins</b></div><div class="ps-fact"><span>Shelf life</span><b>${esc(ci.shelf || 'See pack')}</b></div></div>
      <div class="ps-block"><h3>About this product</h3><p class="ps-desc ${long ? 'clamp' : ''}">${esc(p.desc || 'A FirstClub favourite.')}</p>${long ? '<button class="ps-more" data-act="psmore">Read more</button>' : ''}</div>
      ${p.ingr ? `<div class="ps-block"><h3>Ingredients</h3><p>${esc(p.ingr)}</p></div>` : ''}
      <div class="ps-block ps-info"><h3>Product information</h3><div class="ps-specs"><div class="kv"><span>Brand</span><b>${esc(p.brand)}</b></div><div class="kv"><span>Category</span><b>${esc(p.cat)}</b></div><div class="kv"><span>Pack size</span><b>${esc(p.size)}</b></div></div></div>
    </div>
    <div class="ps-foot">${cartCtl(p, true)}</div>
  </div></div>`;
  const bd = overlay.firstChild;
  if (!(history.state && history.state.ps)) history.pushState({ ...(history.state || {}), ps: id }, '', location.href);
  requestAnimationFrame(() => { if (overlay.firstChild !== bd) return; bd.classList.add('show'); const f = $('.ps-x', bd); f && f.focus({ preventScroll: true }); });
}
const psOpen = () => !!$('.pbd', overlay);
function closeProductSheet() { if (history.state && history.state.ps) history.back(); else closeSheet(); }
function closeSheet(now) {
  const restore = SH?.videoRestore;
  if (SH?.walletFlow) walletAbort(); SH = null; DLG = null;
  const resume = () => { if (restore?.playing && V.active === restore.slide) { V.playing = true; V.active.classList.add('playing'); const pp = $('.vpp', V.active); pp.innerHTML = ic('pause', 22); pp.setAttribute('aria-label', 'Pause'); } };
  const b = overlay.firstChild; if (!b) { resume(); return; }
  if (now || REDUCED) { overlay.innerHTML = ''; resume(); return; }
  b.classList.remove('show'); setTimeout(() => { if (overlay.firstChild === b) { overlay.innerHTML = ''; resume(); } }, 220);
}
const reSheet = () => { const b = $('#shb'); if (b && SH) b.innerHTML = SH.render(); };
let DLG = null;
function confirmDlg(title, msg, ok, fn, cancelLabel = 'Cancel') {
  dismissToast();
  DLG = fn; SH = null;
  overlay.innerHTML = `<div class="backdrop center" data-act="bdclose"><div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlgt"><h3 id="dlgt">${esc(title)}</h3><p>${esc(msg)}</p><div class="dlg-b"><button class="btn ghost" data-act="sheetx">${esc(cancelLabel)}</button><button class="btn" data-act="dlgok">${esc(ok)}</button></div></div></div>`;
  const bd = overlay.firstChild;
  requestAnimationFrame(() => { if (overlay.firstChild !== bd) return; bd.classList.add('show'); $('[data-act=dlgok]', bd).focus({ preventScroll: true }); phone.scrollTop = 0; });
}
function optGroup(g, label, opts, multi) {
  const cur = SH.temp[g];
  return `<div class="og"><h4>${label}</h4><div class="ochips">${J(opts.map(([v, l]) => { const on = multi ? cur.includes(v) : cur === v; return `<button class="chip sm ${on ? 'on' : ''}" data-act="pick" data-g="${g}" data-v="${esc(v)}" data-m="${multi ? 1 : 0}" aria-pressed="${on}">${esc(l)}</button>`; }))}</div></div>`;
}

async function share(title, path) {
  const url = location.href.split('#')[0] + '#' + path;
  if (navigator.share) { try { await navigator.share({ title: 'FirstClub · ' + title, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  openSheet({ title: 'Share', render: () => `<p class="muted">Share “${esc(title)}” with friends.</p><div class="copybox"><input readonly value="${esc(url)}" id="shurl" aria-label="Link"><button class="btn sm" data-act="copy">Copy link</button></div>`, foot: `<button class="btn ghost" data-act="sheetx">Done</button>` });
}

/* ---------- router ---------- */
let curPath = '', curView = null; const SCROLL = {};
function go(path, replace = false) {
  if (curPath) SCROLL[curPath] = screen.scrollTop;
  const d = (history.state && history.state.d) || 0;
  if (replace) history.replaceState({ d }, '', '#' + path); else history.pushState({ d: d + 1 }, '', '#' + path);
  render(true);
}
function back() { if ((history.state && history.state.d) > 0) history.back(); else go('/discover', true); }
window.addEventListener('popstate', () => { if (psOpen()) { closeSheet(); return; } if (curPath) SCROLL[curPath] = screen.scrollTop; render(false); });
function rerender() { SCROLL[curPath] = screen.scrollTop; render(false); }

const ROUTES = () => [
  [/^\/discover$/, discoverScreen],
  [/^\/discover\/offers$/, offersScreen],
  [/^\/discover\/offers\/([\w-]+)$/, featuredOfferScreen],
  [/^\/discover\/trending$/, trendingScreen],
  [/^\/discover\/videos$/, videosScreen],
  [/^\/discover\/brands$/, brandsScreen],
  [/^\/discover\/collections$/, collectionsScreen],
  [/^\/discover\/campaigns$/, campaignsScreen],
  [/^\/discover\/campaign\/([\w-]+)$/, campaignScreen],
  [/^\/discover\/brand\/([\w-]+)\/campaign\/([\w-]+)$/, (brandId, campaignId) => campaignScreen(campaignId, brandId)],
  [/^\/discover\/video\/([\w-]+)\/shop$/, videoShopScreen],
  [/^\/discover\/video\/([\w-]+)$/, videoScreen],
  [/^\/discover\/brand\/([\w-]+)\/offers$/, brandOffersScreen],
  [/^\/discover\/brand\/([\w-]+)\/search$/, brandSearchScreen],
  [/^\/discover\/brand\/([\w-]+)$/, brandScreen],
  [/^\/discover\/collection\/([\w-]+)$/, collectionScreen],
  [/^\/discover\/search$/, searchScreen],
  [/^\/discover\/saved$/, savedScreen],
  [/^\/notifications$/, notifScreen],
  [/^\/product\/([\w-]+)$/, productScreen],
  [/^\/cart$/, cartScreen],
  [/^\/checkout$/, checkoutScreen],
  [/^\/cart\/location$/, locationScreen],
  [/^\/home$/, homeScreen],
  [/^\/home\/section\/([\w-]+)$/, homeSectionScreen],
  [/^\/profile$/, profileScreen],
  [/^\/login$/, loginScreen],
  [/^\/welcome$/, welcomeScreen],
  [/^\/start$/, startScreen2],
  [/^\/intro$/, storyScreen],
  [/^\/setup$/, setupScreen],
  [/^\/story$/, storyScreen],
  [/^\/quality$/, qualityScreen],
  [/^\/categories$/, categoriesScreen],
  [/^\/categories\/([\w-]+)$/, categoryListScreen],
  [/^\/cafe$/, cafeScreen],
  [/^\/cafe\/([\w-]+)$/, cafeListScreen],
  [/^\/orders$/, ordersScreen],
  [/^\/orders\/(\d+)\/track$/, trackScreen]
];

let lastTab = 'home';
function render(fresh) {
  const path = decodeURIComponent(location.hash.slice(1)) || '/home';
  // First run (and after logging out): start with the logo animation and onboarding.
  if (!S.onboarded && !OB_ROUTES.test(path)) { location.replace('#/welcome'); return; }
  if (path !== '/cart/location') LOC_BACK = ''; stopVideo(); stopCarousel(); stopHero(); stopHomeTop(); if (storyOpen) closeStory(true); stopCafe(); stopTrack(); stopStory(); closeSheet(true);
  if (path !== curPath) dismissToast(); // old messages don't follow you to a new page
  let view = null;
  for (const [re, fn] of ROUTES()) { const m = path.match(re); if (m) { view = fn(...m.slice(1)); break; } }
  if (!view) view = notFound();
  // Same Figma header (green fade + status bar + light search) on every page
  const autoTop = !view.topless && !view.immersive && !view.noTop;
  if (autoTop) {
    // Full search box only where a screen asks for one (searchBar); everywhere else just the status bar,
    // and the page header carries a search icon where searching makes sense.
    view.html = (view.searchBar ? pageTop(view.searchBar, view.searchExtra) : statusTopHTML()) + view.html;
    view.topless = true;
  }
  phone.classList.toggle('autotop', autoTop);
  phone.classList.toggle('stonly', (autoTop && !view.searchBar) || !!view.stonly);
  // Bottom navigation only on the five main tabs; every sub screen hides it.
  if (!/^\/(home|categories|cafe|discover|orders)?$/.test(path)) view.nav = false;
  curPath = path; curView = view;
  phone.classList.toggle('immersive', !!view.immersive);
  phone.classList.toggle('nonav', view.nav === false);
  phone.classList.toggle('topless', !!view.topless);
  { const c = $('#fcompact'); if (c) c.remove(); }
  topEl.classList.toggle('flat', !view.search);
  topEl.classList.toggle('home', false);
  searchwrap.innerHTML = view.search ? `<div class="search" role="search"><button class="sfield" data-go="/discover/search" aria-label="Search offers, brands, videos and more">${ic('search', 19)}<span>Search offers, brands, videos and more...</span></button><button class="mic" data-act="voicego" aria-label="Voice search">${ic('mic', 20)}</button></div>` : '';
  screen.className = 'screen' + (view.nav === false ? ' nonav' : '') + (path === '/cafe' ? ' cafe-screen' : '');
  screen.onscroll = null;
  screen.innerHTML = view.html;
  navEl.hidden = view.nav === false;
  // Pages without their own tab (cart, product, notifications, search) keep the tab you came from.
  const tab = view.tab || (/^\/discover(\/|$)/.test(path) && !/^\/discover\/(search|saved)$/.test(path) ? 'discover' : lastTab);
  lastTab = tab;
  navEl.innerHTML = navHTML(tab);
  updateCartBar();
  if (view.after) view.after();
  screen.scrollTop = fresh ? 0 : (SCROLL[path] || 0);
  document.title = (view.title ? view.title + ' · ' : '') + 'FirstClub';
  if (fresh && !view.immersive) screen.focus({ preventScroll: true });
}

/* Figma bottom navigation bar (3D icons cropped from the Figma sprite) */
const NAVI = { home: ['Home', 'nav-home.png'], categories: ['Categories', 'nav-categories.png'], discover: ['Discover', 'nav-discover.png'], orders: ['Orders', 'nav-orders.png'] };
const navHTML = active => {
  const it = k => `<button class="nb-i${k === active ? ' on' : ''}" data-go="/${k}" ${k === active ? 'aria-current="page"' : ''}><img src="assets/figma/${NAVI[k][1]}" alt="" aria-hidden="true"><span>${NAVI[k][0]}</span></button>`;
  return `<div class="nb"><img class="nb-bg" src="assets/figma/nav-bg.svg" alt="" aria-hidden="true"><div class="nb-row">${it('home')}${it('categories')}<span class="nb-gap"></span>${it('discover')}${it('orders')}</div>
    <button class="nb-cafe${active === 'cafe' ? ' on' : ''}" data-go="/cafe" ${active === 'cafe' ? 'aria-current="page"' : ''}><span class="nb-cup"><img src="assets/figma/nav-cafe.png" alt="" aria-hidden="true"><img class="nb-cup-fog" src="assets/figma/nav-cafe.png" alt="" aria-hidden="true"></span><span>Cafe</span></button></div>
    <div class="nb-ind" aria-hidden="true"><i></i></div>`;
};
const clockText = () => new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: false });

function cartSwipe() {
  const b = cartbar.querySelector('.cbv'); if (!b || b._sw) return; b._sw = 1;
  let x0 = 0, y0 = 0, t0 = 0, dx = 0, on = false, drag = false;
  b.addEventListener('pointerdown', e => { on = true; drag = false; dx = 0; x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); });
  b.addEventListener('pointermove', e => {
    if (!on) return; const mx = e.clientX - x0, my = e.clientY - y0;
    if (!drag && Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my)) { drag = true; try { b.setPointerCapture(e.pointerId); } catch (_) {} b.style.transition = 'none'; }
    if (!drag) return; e.preventDefault();
    dx = mx > 0 ? mx : mx / 4; b.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`; b.style.opacity = Math.max(.35, 1 - dx / 220);
  });
  const end = () => {
    if (!on) return; on = false; if (!drag) return;
    suppress = true; setTimeout(() => { suppress = false; }, 80);
    const fast = dx / Math.max(1, Date.now() - t0) > .5;
    b.style.transition = 'transform .28s cubic-bezier(.3,.7,.3,1), opacity .28s';
    if (dx > 56 || (fast && dx > 24)) { b.style.transform = 'translateX(130%) rotate(8deg)'; b.style.opacity = 0; setTimeout(() => { S.cartTuck = true; S.cartHint = true; persist(); updateCartBar(); }, 240); }
    else { b.style.transform = ''; b.style.opacity = ''; }
  };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  if (!S.cartHint && !REDUCED) { b.classList.add('cbv-hint'); S.cartHint = true; persist(); }
}
function updateCartBar() {
  const n = cartCount(), show = n > 0 && curView && curView.cartbar !== false && !curView.immersive && (curView.nav !== false || !/^\/(cart|checkout|cart\/location|product\/.*)$/.test(curPath));
  const th = Object.keys(S.cart).map(id => PM[id]).filter(Boolean).slice(-3).reverse();
  const tuck = !!S.cartTuck;
  cartbar.innerHTML = show ? (tuck ? `<button class="cbt" data-act="cartshow" aria-label="Show cart, ${n} item${n > 1 ? 's' : ''}"><span class="cbt-n">${n > 99 ? '99+' : n}</span>${ic('chev', 18)}</button>` : `<button class="cbv" data-go="/cart" aria-label="View cart, ${n} item${n > 1 ? 's' : ''}, ${inr(cartTotal())}"><span class="cbv-n">${n > 99 ? '99+' : n}</span><span class="cbv-fan">${J(th.map((p, i) => `<span style="--i:${i}">${pimg(p, 80)}</span>`))}</span><span class="cbv-hr"></span><b class="cbv-pr">${inr(cartTotal())}</b><span class="cbv-go">${ic('chev', 18)}</span></button>`) : '';
  cartbar.classList.toggle('tuck', show && tuck);
  if (show && tuck && n > (updateCartBar.n || 0)) { const t = cartbar.querySelector('.cbt'); t && t.classList.add('bump'); }
  updateCartBar.n = n;
  cartbar.classList.toggle('show', show);
  screen.classList.toggle('hascart', show);
  phone.classList.toggle('cartup', show);
  if (show && !S.cartTuck) cartSwipe();
}

/* ---------- shared building blocks ---------- */
const secH = (t, s, va, extra = '') => `<div class="sec-h"><div><h2>${t}</h2></div>${extra}${va ? `<button class="va" data-go="${va}">View All ${ic('chev', 15)}</button>` : ''}</div>`;
const hdr = (title, right = '', noBack = false) => `<header class="hdr${noBack ? ' noback' : ''}">${noBack ? '' : `<button class="bkb" data-act="back" aria-label="Back">${ic('larrow', 20)}</button>`}<h1>${esc(title)}</h1>${right}</header>`;
const cartIcon = () => { const c = cartCount(); return `<button class="ib" data-go="/cart" aria-label="Cart">${ic('cart', 21)}<span class="cntb" data-cartcount ${c ? '' : 'hidden'}>${c}</span></button>`; };
const shareBtn = (title, path) => `<button class="ib" data-act="share" data-title="${esc(title)}" data-path="${path}" aria-label="Share">${ic('share', 20)}</button>`;
const empty = (e, h, p, btn = '') => `<div class="empty"><div class="e" aria-hidden="true">${e}</div><h3>${h}</h3><p>${p}</p>${btn}</div>`;
const notFound = () => ({ html: hdr('Not found') + empty('🧭', 'This page isn’t available', 'It may have ended or been removed.', `<button class="btn" data-go="/discover">Back to Discover</button>`), title: 'Not found' });

/* Product card — built from the Figma "product card" components.
   o.variant: 'a' (cream seal, Bestsellers — default) | 'b' (green tag + red discount pill)
   o.mini: 136px card used in category listings. */
const FIG = 'assets/figma/';
function pcard(p, o = {}) {
  const d = disc(p), trending = o.trend && p.trend >= TREND_MIN, spon = !!o.sponsored;
  const v = o.variant === 'b' && !o.mini ? 'b' : 'a', mini = !!o.mini, cafe = p.cat === 'Cafe', combo = mini && !!p.combo;
  const tag = spon ? 'Sponsored' : o.tag ? o.tag : combo ? 'Bestseller' : trending ? 'Trending' : !o.notag ? tagOf(p) : '';
  const sub = combo ? p.combo : spon ? p.brand : cafe ? cafeCatName(p) : o.brand ? p.brand : (p.catLabel || CAT_LABEL[p.cat] || p.cat);
  const eta = etaOf(p);
  const base = mini ? (combo ? 'mini-base-a.svg' : 'mini-base-c.svg') : v === 'b' ? 'card-base-b.svg' : cafe ? 'card-base-cafe.svg' : 'card-base-a.svg';
  const visual = p.cutout ? `<img class="${p.photo ? (p.cat === 'Cafe' ? 'catalog-photo dish-photo' : 'catalog-photo') : ''}" src="${p.cutout}" alt="${esc(p.name)}" loading="lazy" draggable="false">`
    : p.img ? imgTag(p.img, p.name, p.emoji, 'photo', 360) : missingProductPhoto(p);
  const badge = !d ? '' : `<span class="fc-seal" aria-label="${d}% off"><img src="${FIG}card-seal.svg" alt=""><b>${d}%<br>OFF</b></span>`;
  // Same delivery footer on every card: scooter pill + green add button
  const etaHtml = `<span class="fc-eta" aria-label="Delivery in ${eta} minutes"><span class="sc"><img src="${FIG}scooter.png" alt=""></span><span>${eta}<br>mins</span></span>`;
  return `<article class="pcard fc fc-${v}${mini ? ' fc-mini' : ''}${combo ? ' fc-combo' : ''}${p.stock ? '' : ' is-oos'}">
    <div class="fc-top" data-go="/product/${p.id}" role="link" tabindex="0" aria-label="${esc(p.name)}, view details">
      <img class="fc-base" src="${FIG}${base}" alt="" aria-hidden="true">
      <div class="fc-col">
        <div class="fc-img">${visual}</div>
        <div class="fc-panel">
          <span class="fc-cat">${esc(sub)}</span>
          <div class="fc-namebox"><h3 class="fc-name">${esc(p.name)}</h3><span class="fc-size">${esc(p.size)}</span></div>
          <div class="fc-price"><b>${inr(p.price)}</b>${d ? `<s>${inr(p.mrp)}</s>` : ''}${d ? `<em>${inr(p.mrp - p.price)} OFF</em>` : ''}</div>
        </div>
        ${tag ? `<span class="fc-tag${spon ? ' spon' : ''}">${esc(tag)}</span>` : ''}
        ${badge}
        ${!p.stock ? '<span class="pc-oos">Out of stock</span>' : ''}
      </div>
    </div>
    <div class="fc-foot">${etaHtml}${cartCtl(p)}</div></article>`;
}
// Scalloped seal behind the discount text
const SEAL = (() => {
  const n = 14, cx = 20, cy = 20, r = 16.6, R = 20, pt = (a, rad) => `${(cx + rad * Math.cos(a)).toFixed(2)} ${(cy + rad * Math.sin(a)).toFixed(2)}`;
  let d = 'M' + pt(0, r);
  for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a2 = (i + 1) / n * Math.PI * 2; d += ` Q${pt((a0 + a2) / 2, R + 1.4)} ${pt(a2, r)}`; }
  return `<svg viewBox="-1 -1 42 42" aria-hidden="true"><path d="${d}Z" fill="#F4EBD4" stroke="#0B6B3F" stroke-width="1.3"/></svg>`;
})();
function videoImage(v, width = 480) {
  const product = v.posterProduct && PM[v.posterProduct];
  if (product?.cutout) return `<img class="reel-product-poster" src="${esc(product.cutout)}" alt="${esc(v.title)}" style="--reel-tone:${esc(v.tone || '#EBEFE5')}" loading="lazy" decoding="async" draggable="false">`;
  return imgTag(v.img, v.title, v.emoji || '🎬', '', width);
}
const vcard = (v, rm) => `<article class="vcard" data-go="/discover/video/${v.id}" role="link" tabindex="0" aria-label="Play video: ${esc(v.title)}">${videoImage(v, 300)}<span class="vdur">${fmtT(v.dur)}</span><span class="vplay">${ic('play', 18)}</span><div class="vmeta"><h3>${esc(v.title)}</h3><span>${esc(v.creator)} · ${fmtK(v.views)} views</span></div>${rm ? `<button class="vrm" data-act="unsave" data-t="videos" data-id="${v.id}" aria-label="Remove from saved">${ic('close', 15)}</button>` : ''}</article>`;
const logo = b => `<span class="blogo" style="--bc:${b.color}" title="Placeholder monogram">${initials(b.name)}</span>`;
const bcard = b => `<article class="bcard" data-go="/discover/brand/${b.id}" role="link" tabindex="0" aria-label="${esc(b.name)} brand page" style="--bt:${b.tint};--bc:${b.color}"><div class="bimg">${b.img ? imgTag(b.img, b.name, b.emoji || PM[b.feature].emoji, '', 420) : fbTile(PM[b.feature].emoji, '', b.tint)}</div>${logo(b)}<div class="bbody"><h3>${esc(b.name)}</h3><p>${esc(b.desc)}</p>${b.label ? `<span class="pill ${b.sponsored ? 'spon' : ''}">${esc(b.label)}</span>` : ''}${b.isNew ? `<span class="pill">New launch</span>` : ''}</div></article>`;
const ccard = (c, rm) => `<article class="ccard" data-go="/discover/collection/${c.id}" role="link" tabindex="0" aria-label="${esc(c.title)} collection"><div class="cimg">${imgTag(c.img, c.title, '🧺', '', 600)}</div><div class="cbody"><h3>${esc(c.title)}</h3><p>${esc(c.subtitle)}</p><div style="display:flex;justify-content:space-between;align-items:center"><span class="vc">View Collection ${ic('chev', 15)}</span>${rm ? `<button class="btn sm ghost" data-act="unsave" data-t="collections" data-id="${c.id}">Remove</button>` : ''}</div></div></article>`;
const scard = c => `<article class="scard" data-go="/discover/campaign/${c.id}" role="link" tabindex="0" aria-label="${esc(c.title)}">${imgTag(c.img, c.title, c.emoji, '', 800)}<div class="shade"></div><div class="btxt"><span class="eyebrow">${esc(c.title)}</span><h3>${esc(c.headline)}</h3><p>${esc(c.subtitle)}</p><span class="sdate">Until ${fmtD(c.end)}</span><button class="cta" data-go="/discover/campaign/${c.id}">${esc(c.cta)} ${ic('chev', 15)}</button></div></article>`;
const mrow = (thumb, title, sub, path, tag) => `<button class="mrow" data-go="${path}"><span class="mthumb">${thumb}</span><span class="mtx"><b>${esc(title)}${tag ? `<span class="tag">${tag}</span>` : ''}</b><span>${esc(sub)}</span></span><span class="mchev">${ic('chev', 18)}</span></button>`;

/* ---------- product listing with sort + filter ---------- */
const SORTS = { rec: 'Recommended', pop: 'Popularity', plh: 'Price: Low to High', phl: 'Price: High to Low', disc: 'Discount: High to Low', new: 'Newest First' };
const OFFER_CHIPS = [['all', 'All Offers'], ['u99', 'Under ₹99'], ['d1030', '10%–30% OFF'], ['d3050', '30%–50% OFF'], ['bmsm', 'Buy More Save More'], ['limited', 'Limited Time']];
const LST = {};
const blankLst = () => ({ chip: 'all', sort: 'rec', disc: '', price: '', brands: [], cats: [], instock: '' });
const lst = k => LST[k] || (LST[k] = blankLst());
const fCount = st => (st.disc ? 1 : 0) + (st.price ? 1 : 0) + st.brands.length + st.cats.length + (st.instock ? 1 : 0);
const LSRC = {}, LIST_BRAND_SCOPE = {};
function applyList(list, st) {
  const r = list.filter(p => {
    const d = disc(p);
    if (st.chip === 'u99' && p.price >= 99) return false;
    if (st.chip === 'd1030' && !(d >= 10 && d <= 30)) return false;
    if (st.chip === 'd3050' && !(d > 30 && d <= 50)) return false;
    if (st.chip === 'bmsm' && p.offer !== 'bmsm') return false;
    if (st.chip === 'limited' && p.offer !== 'limited') return false;
    if (st.disc && d < +st.disc) return false;
    if (st.price === 'lt99' && p.price >= 99) return false;
    if (st.price === '100-299' && (p.price < 100 || p.price > 299)) return false;
    if (st.price === '99-299' && (p.price < 99 || p.price >= 300)) return false;
    if (st.price === '300' && p.price < 300) return false;
    if (st.brands.length && !st.brands.includes(p.brand)) return false;
    if (st.cats.length && !st.cats.includes(p.cat)) return false;
    if (st.instock && !p.stock) return false;
    return true;
  });
  const by = { pop: (a, b) => b.trend - a.trend, plh: (a, b) => a.price - b.price, phl: (a, b) => b.price - a.price, disc: (a, b) => disc(b) - disc(a), new: (a, b) => day(b.added) - day(a.added), rec: (a, b) => (b.stock > 0) - (a.stock > 0) };
  return [...r].sort(by[st.sort]);
}
function listing(key, products, o = {}) {
  LSRC[key] = products;
  const st = lst(key), r = applyList(products, st), fc = fCount(st);
  return `${o.chips ? `<div class="chips static" role="tablist" aria-label="Offer type">${J(OFFER_CHIPS.map(([v, l]) => `<button class="chip ${st.chip === v ? 'on' : ''}" role="tab" aria-selected="${st.chip === v}" data-act="lchip" data-key="${key}" data-v="${v}">${l}</button>`))}</div>` : ''}
  ${o.headerFilters ? '' : `<div class="tools"><button class="tbtn" data-act="sortsheet" data-key="${key}" aria-label="Sort, currently ${SORTS[st.sort]}">${ic('sort', 15)} ${SORTS[st.sort]}</button><button class="tbtn" data-act="filtersheet" data-key="${key}">${ic('filter', 15)} Filters${fc ? ` <span class="cnt">${fc}</span>` : ''}</button><span class="rcount">${r.length} item${r.length === 1 ? '' : 's'}</span></div>`}
  ${r.length ? `<div class="grid2">${J(r.map(p => pcard(p, { brand: true, sponsored: o.sponsored && SPONSORED.includes(p.id), trend: o.trend })))}</div>` : empty('🔍', 'No products match', 'Try removing a filter or choosing a different offer type.', `<button class="btn" data-act="clearlist" data-key="${key}">Clear filters</button>`)}`;
}
function sortSheet(key) {
  if (key === 'offers') return filterSheet(key, 'sort');
  const st = lst(key);
  openSheet({ title: 'Sort by', render: () => J(Object.entries(SORTS).map(([v, l]) => `<button class="opt ${st.sort === v ? 'on' : ''}" data-act="sortpick" data-key="${key}" data-v="${v}" aria-pressed="${st.sort === v}">${l}<span class="rd"></span></button>`)) });
}
function filterSheet(key, active = 'sort') {
  const st = lst(key), src = LSRC[key] || [];
  const brands = [...new Set(src.map(p => p.brand))].sort(), cats = [...new Set(src.map(p => p.cat))].sort();
  const brandScope = BM[LIST_BRAND_SCOPE[key]] || (key.startsWith('brand-offers-') ? BM[key.slice(13)] : key.startsWith('brand-') && BM[key.slice(6)]);
  const priceOptions = brandScope ? [['lt99', 'Under ₹99'], ['99-299', '₹99 – ₹299'], ['300', '₹300 & above']].filter(([value]) => src.some(p => value === 'lt99' ? p.price < 99 : value === '99-299' ? p.price >= 99 && p.price < 300 : p.price >= 300)) : [['lt99', 'Under ₹99'], ['100-299', '₹100 – ₹299'], ['300', '₹300 & above']];
  const discountOptions = [['10', '10% or more'], ['20', '20% or more'], ['30', '30% or more'], ['40', '40% or more']];
  if (brandScope || key.startsWith('camp-')) { discountOptions.unshift(['1', 'On offer']); }
  const groups = [
    { id: 'sort', label: 'Sort by', options: Object.entries(SORTS), all: null },
    { id: 'cats', label: 'Category', options: cats.map(c => [c, c]), all: 'All categories', multi: true },
    { id: 'brands', label: 'Brand', options: brands.map(b => [b, b]), all: 'All brands', multi: true },
    { id: 'price', label: 'Price', options: priceOptions, all: 'Any price' },
    { id: 'disc', label: 'Discount', options: brandScope ? discountOptions.filter(([value]) => src.some(p => disc(p) >= +value)) : discountOptions, all: 'Any discount' },
    { id: 'instock', label: 'Availability', options: [['1', 'In stock only']], all: 'All products' }
  ].filter(g => !brandScope || g.id !== 'brands' && (g.id !== 'cats' || cats.length > 0) && (g.id !== 'price' && g.id !== 'disc' || g.options.length > 0) && (g.id !== 'instock' || src.some(p => p.stock > 0)));
  const count = applyList(src, st).length;
  openSheet({
    title: 'Sort & filters', fullscreen: true, temp: JSON.parse(JSON.stringify(st)), active,
    facetGroups: groups, filterSource: src,
    render: () => {
      const t = SH.temp, selected = groups.find(g => g.id === SH.active) || groups[0];
      const choices = [...(selected.all ? [['', selected.all]] : []), ...selected.options];
      const picked = (g, value) => g.multi ? value ? t[g.id].includes(value) : !t[g.id].length : t[g.id] === value;
      const selectedCount = g => g.multi ? t[g.id].length : g.id === 'sort' ? Number(t.sort !== 'rec') : Number(!!t[g.id]);
      return `<div class="facet-workspace"><nav class="facet-sidebar" aria-label="Filter sections">${groups.map(g => `<button data-act="facetsection" data-g="${g.id}" aria-pressed="${selected.id === g.id}" aria-controls="facet-options"><span>${esc(g.label)}</span>${selectedCount(g) ? `<b>${selectedCount(g)}</b>` : ''}</button>`).join('')}</nav><section class="facet-panel" id="facet-options" aria-labelledby="facet-heading"><h4 id="facet-heading">${esc(selected.label)}</h4><div class="facet-options" role="${selected.multi ? 'group' : 'radiogroup'}" aria-label="${esc(selected.label)}">${choices.map(([value, label]) => `<button class="facet-choice${picked(selected, value) ? ' selected' : ''}" role="${selected.multi ? 'checkbox' : 'radio'}" aria-checked="${picked(selected, value)}" data-act="facetpick" data-g="${selected.id}" data-v="${esc(value)}"><span class="facet-check${selected.multi ? '' : ' radio'}" aria-hidden="true">${picked(selected, value) && selected.multi ? ic('check', 12) : ''}</span><span>${esc(label)}</span></button>`).join('')}</div></section></div>`;
    },
    foot: `<div class="facet-footer-summary"><b id="facet-match-count" role="status" aria-live="polite">${count} products</b><button data-act="sheetclear">Clear all</button></div><button class="btn" data-act="sheetapply">Done</button>`,
    onClear: t => { Object.assign(t, blankLst()); updateFacetCount(); },
    onApply: t => { LST[key] = t; rerender(); }
  });
  $('.sheet').classList.add('sheet-facets');
}
function updateFacetCount() {
  const count = $('#facet-match-count');
  if (count && SH?.filterSource) { const n = applyList(SH.filterSource, SH.temp).length; count.textContent = n + ' product' + (n === 1 ? '' : 's'); }
}

/* ---------- DISCOVER FEED ---------- */
const FILTERS = [['foryou', 'For You'], ['all', 'All'], ['offers', 'Offers'], ['campaigns', 'Live campaigns'], ['videos', 'Videos'], ['brands', 'Brands'], ['collections', 'Collections'], ['sponsored', 'Sponsored']];
let feedLoaded = false, VF = [];
const unread = () => NOTIFS.filter(n => !S.read[n.id]).length;
const liveDeals = () => PRODUCTS.filter(p => disc(p) > 0).length;

function discoverScreen() {
  const u = unread();
  const html = `<h1 class="sr-only">Discover</h1>
    <div class="chips dchips" id="fchips" role="tablist" aria-label="Filter Discover">${J(FILTERS.map(([v, l]) => `<button class="chip ${S.filter === v ? 'on' : ''}" role="tab" aria-selected="${S.filter === v}" data-act="filter" data-v="${v}">${l}</button>`))}</div>
    <div id="feed">${feedLoaded ? safeFeed() : skeleton()}</div>`;
  return { html, search: true, stonly: true, searchBar: 'Search offers, brands and videos...', searchExtra: `<button class="fs-bell" data-go="/notifications" aria-label="Notifications${u ? `, ${u} unread` : ''}">${ic('bell', 20)}${u ? `<span class="dotbadge">${u}</span>` : ''}</button>`, tab: 'discover', title: 'Discover', after: () => { if (!feedLoaded) setTimeout(() => { feedLoaded = true; if (curPath === '/discover') { $('#feed').innerHTML = safeFeed(); mountFeed(); } }, 450); else mountFeed(); } };
}
const skeleton = () => `<div class="pad" aria-busy="true" aria-label="Loading"><div class="sk" style="height:18px;width:50%;margin:24px 0 12px"></div><div class="sk" style="height:190px;border-radius:20px"></div><div class="sk" style="height:18px;width:45%;margin:28px 0 12px"></div><div style="display:flex;gap:12px">${'<div class="sk" style="height:250px;width:154px;flex:none"></div>'.repeat(3)}</div></div>`;
function safeFeed() {
  try { return buildFeed(S.filter); }
  catch (e) { console.error(e); return empty('⚠️', 'Something went wrong', 'We couldn’t load Discover right now.', `<button class="btn" data-act="retry">Try again</button>`); }
}
function buildFeed(f) {
  const fy = f === 'foryou';
  const parts = {
    foryou: () => [discoverOfferBanners(), offersSec(true), videosSec(VIDEOS.slice(0, 6), true), brandsSec(), collectionsSec(true), sponsoredSec(), trendingSec(), seasonalSec(), moreSec()],
    all: () => [discoverOfferBanners(), offersSec(false), videosSec(VIDEOS.slice(0, 6)), brandsSec(), collectionsSec(), sponsoredSec(), trendingSec(), seasonalSec(), moreSec()],
    offers: () => [discoverOfferBanners(), offerGridSec(), seasonalSec()],
    campaigns: () => [campaignCardsSection(activeCampaigns(), '', true) || empty('📅', 'No live campaigns right now', 'Check back for new campaigns.')],
    videos: () => [videoGridSec()],
    brands: () => [brandListSec()],
    collections: () => [collectionGridSec()],
    sponsored: () => [sponsoredGridSec()]
  }[f || 'foryou'] || (() => []);
  const html = J(parts());
  return html.trim() ? html : empty('🔎', 'Nothing here yet', 'There’s no content for this filter right now. Check back soon.', `<button class="btn" data-act="filter" data-v="all">Show everything</button>`);
}
const personalHint = () => `<p class="hint" style="padding-top:2px">✨ ${Object.keys(S.aff).length ? 'Ordered using what you’ve viewed and added' : 'Popular picks to get you started'}</p>`;

const OFFER_BANNER_TOPICS = [
  { id: 'dry-fruits', title: 'Nuts & dry fruit favourites', tint: '#EDFFD2', glow: '#D0F593', match: p => p.cat === 'Dry Fruits & Nuts' },
  { id: 'fresh-picks', title: 'Fresh fruit & veg', tint: '#E0F5E4', glow: '#B6E8BD', match: p => p.cat === 'Fruits & Vegetables' },
  { id: 'dairy', title: 'Fill your fridge with favourites', tint: '#E0F1FF', glow: '#BADEF4', match: p => p.cat === 'Dairy & Eggs' },
  { id: 'coffee-tea', title: 'Your daily coffee & tea ritual', tint: '#F5E8DB', glow: '#E6CDB3', match: p => /\b(coffee|cappuccino|latte|espresso|tea|chai|matcha)\b/i.test(p.name) },
  { id: 'bakery', title: 'Fresh bakes & little treats', tint: '#FFF0D8', glow: '#F5D796', match: p => p.cat === 'Bakery' || p.cat === 'Cafe' && ['croissants', 'cookies', 'desserts', 'buns'].includes(p.cafe) }
];
function offerBannerData() {
  return OFFER_BANNER_TOPICS.map(topic => {
    const products = PRODUCTS.filter(p => topic.match(p) && p.stock > 0 && p.cutout && disc(p) > 0).sort((a, b) => disc(b) - disc(a) || b.trend - a.trend);
    const photos = [], seen = new Set();
    for (const product of products) { if (!seen.has(product.cutout)) { photos.push(product); seen.add(product.cutout); } if (photos.length === 2) break; }
    return { ...topic, products, photos, discount: products.length ? disc(products[0]) : 0 };
  }).filter(topic => topic.products.length && topic.photos.length);
}
function discoverFestiveBanner(offer, i, total) {
  const tone = ['pine', 'cranberry', 'vanilla', 'ice', 'cocoa'][i % 5], p = offer.photos[0], discount = disc(p);
  return `<article class="product-offer-banner cafe-festive festive-${tone}" data-offer-id="${offer.id}" data-go="/discover/offers/${offer.id}" role="link" tabindex="0" aria-label="${esc(offer.title)}, ${esc(p.name)}, ${inr(p.price)}, ${discount}% off, banner ${i + 1} of ${total}"><span class="festive-stars" aria-hidden="true">✦ <i>✧</i> ✦</span><span class="festive-ornaments" aria-hidden="true"><i></i><i></i></span><span class="festive-eyebrow">CHRISTMAS OFFERS</span><strong>${esc(offer.title)}</strong><span class="festive-sub">On selected in-stock products</span><span class="festive-art">${pimg(p)}</span><span class="festive-saving"><b>${discount}%</b><small>OFF</small></span><span class="festive-footer"><span><small>${esc(p.name)}</small><b>${inr(p.price)} <s>${inr(p.mrp)}</s></b></span><span class="festive-cta">Shop offers ${ic('arrow', 15)}</span></span></article>`;
}
function productOfferBanners(context) {
  const banners = offerBannerData(); if (!banners.length) return '';
  return `<section class="offer-banner-section ${context === 'home' ? 'f-sec' : 'sec'}" data-offer-context="${context}" aria-label="${context === 'home' ? 'Offers for you' : 'Featured offers'}"><div class="offer-banner-heading"><h2>${context === 'home' ? 'Offers for you' : 'Featured offers'}</h2><button data-go="/discover/offers">View All</button></div><div class="offer-track" aria-label="Product offer banners">${banners.map((offer, i) => context === 'discover' ? discoverFestiveBanner(offer, i, banners.length) : `<article class="product-offer-banner" data-offer-id="${offer.id}" data-go="/discover/offers/${offer.id}" role="link" tabindex="0" aria-label="${esc(offer.title)}, up to ${offer.discount}% off, banner ${i + 1} of ${banners.length}" style="--offer-tint:${offer.tint};--offer-glow:${offer.glow}"><div class="offer-banner-copy"><div class="offer-discount"><small>UP TO</small><strong>${offer.discount}%</strong><b>OFF</b></div><div><h3>${esc(offer.title)}</h3><p>On selected in-stock products</p></div></div><div class="offer-banner-products">${offer.photos.map(p => `<img src="${esc(p.cutout)}" alt="${esc(p.name)}" loading="lazy" decoding="async" draggable="false">`).join('')}</div><span class="offer-banner-cta">Shop offers ${ic('arrow', 19)}</span></article>`).join('')}</div><div class="offer-pager" role="group" aria-label="Choose an offer banner">${banners.map((offer, i) => `<button type="button" data-offer-index="${i}" aria-label="Show ${esc(offer.title)}, banner ${i + 1} of ${banners.length}" aria-current="${i === 0}"></button>`).join('')}</div></section>`;
}
const discoverOfferBanners = () => productOfferBanners('discover');
function featuredOfferScreen(id) {
  const offer = offerBannerData().find(o => o.id === id); if (!offer) return notFound();
  const key = 'featured-offer-' + id, st = lst(key), count = fCount(st) + Number(st.sort !== 'rec');
  return { title: offer.title, html: hdr(offer.title, `<button class="ib facet-toolbar-icon" data-act="filtersheet" data-key="${key}" aria-label="Sort and filter these offers">${ic('filter', 20)}${count ? `<span class="facet-toolbar-count">${count}</span>` : ''}</button>`) + `<section class="sec">${listing(key, offer.products, { headerFilters: true })}</section>` };
}
let offerBannerCleanups = [];
function stopOfferBanners() { offerBannerCleanups.forEach(cleanup => cleanup()); offerBannerCleanups = []; }
function initOfferBanners() {
  stopOfferBanners();
  $$('.offer-banner-section').forEach(root => {
    const track = $('.offer-track', root), slides = [...track.children], dots = $$('[data-offer-index]', root);
    if (!slides.length) return;
    let current = 0, visible = false, lastInteraction = 0;
    const step = () => slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
    const paint = index => { current = Math.max(0, Math.min(slides.length - 1, index)); dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current))); };
    const show = (index, smooth = true) => { const i = (index + slides.length) % slides.length; paint(i); track.scrollTo({ left: i * step(), behavior: smooth && !REDUCED ? 'smooth' : 'auto' }); };
    const onScroll = () => paint(Math.round(track.scrollLeft / Math.max(1, step())));
    const interact = () => { lastInteraction = Date.now(); };
    const dotHandlers = dots.map((dot, i) => { const click = () => { interact(); show(i); }; dot.addEventListener('click', click); return click; });
    track.addEventListener('scroll', onScroll, { passive: true }); root.addEventListener('pointerdown', interact, { passive: true });
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting && entries[0].intersectionRatio >= .25; }, { root: screen, threshold: .25 }); observer.observe(root);
    const resize = new ResizeObserver(() => show(current, false)); resize.observe(track);
    const timer = !REDUCED && slides.length > 1 ? setInterval(() => { if (visible && !document.hidden && root.isConnected && !root.contains(document.activeElement) && Date.now() - lastInteraction > 6000) show(current + 1); }, 5000) : 0;
    offerBannerCleanups.push(() => { clearInterval(timer); observer.disconnect(); resize.disconnect(); track.removeEventListener('scroll', onScroll); root.removeEventListener('pointerdown', interact); dots.forEach((dot, i) => dot.removeEventListener('click', dotHandlers[i])); });
  });
}
function featuredSec(list, t = 'Featured for You', s = 'Discover something special today.') {
  if (!list.length) return '';
  return `<section class="sec" aria-roledescription="carousel" aria-label="${t}">${secH(t, s)}
    <div class="carousel" id="car">${J(list.map((c, i) => `<article class="banner" data-go="/discover/campaign/${c.id}" role="link" tabindex="0" aria-label="${esc(c.title)}: ${esc(c.headline)}">${imgTag(c.img, c.title, c.emoji, '', 800, '', i === 0)}<div class="shade"></div><div class="btxt"><span class="eyebrow">${esc(c.title)}</span><h3>${esc(c.headline)}</h3><p>${esc(c.subtitle)}</p><button class="cta" data-go="/discover/collection/${c.collection}">${esc(c.cta)} ${ic('chev', 15)}</button></div></article>`))}</div>
    <div class="dots" id="cdots">${J(list.map((c, i) => `<button class="dot ${i ? '' : 'on'}" data-act="dot" data-i="${i}" aria-label="Show banner ${i + 1} of ${list.length}"></button>`))}</div></section>`;
}
function offersSec(personal) {
  let ps = OFFER_IDS.map(id => PM[id]);
  if (personal) ps = [...ps].sort((a, b) => aff(b) - aff(a));
  return `<section class="sec">${secH('Today’s Best Offers', 'Deals worth discovering.', '/discover/offers')}<div class="hs">${J(ps.map(p => pcard(p)))}</div></section>`;
}
function videosSec(list, personal) {
  if (personal) { const sc = v => v.products.reduce((s, id) => s + aff(PM[id]), 0); list = [...list].sort((a, b) => sc(b) - sc(a)); }
  return `<section class="sec">${secH('Watch & Discover', 'Quick inspiration. Delicious discoveries.', '/discover/videos')}<div class="hs">${J(list.map(v => vcard(v)))}</div></section>`;
}
const brandsSec = () => `<section class="sec">${secH('Brand Spotlight', 'Discover brands you will love.', '/discover/brands')}<div class="hs" style="padding-bottom:10px">${J(BRANDS.filter(b => !b.isNew).map(bcard))}</div></section>`;
function collectionsSec(personal) {
  let cs = COLLECTIONS.filter(c => c.curated);
  if (personal) { const sc = c => c.products.reduce((s, id) => s + aff(PM[id]), 0); cs = [...cs].sort((a, b) => sc(b) - sc(a)); }
  return `<section class="sec">${secH('Curated Just for You', 'Handpicked collections for every mood.', '/discover/collections')}<div class="hs">${J(cs.map(c => ccard(c)))}</div></section>`;
}
const adInfoBtn = `<button class="va" data-act="adinfo" style="color:var(--tx2)">${ic('info', 15)} About ads</button>`;
const sponsoredSec = () => `<section class="sec">${secH('Sponsored Picks', 'Special recommendations from our brand partners.', '', adInfoBtn)}<div class="hs">${J(SPONSORED.map(id => pcard(PM[id], { sponsored: true, notag: true })))}</div></section>`;
function trendingSec() {
  const ps = PRODUCTS.filter(p => p.trend >= TREND_MIN).sort((a, b) => b.trend - a.trend).slice(0, 8);
  if (!ps.length) return '';
  return `<section class="sec">${secH('Trending Now', 'Popular picks everyone’s discovering.', '/discover/trending')}<div class="grid2">${J(ps.map(p => pcard(p, { trend: true, notag: true })))}</div></section>`;
}
function seasonalSec() {
  const act = activeSeasonal(), up = CAMPAIGNS.filter(c => c.seasonal && campStatus(c) === 'upcoming').sort((a, b) => day(a.start) - day(b.start));
  if (!act.length && !up.length) return '';
  return `<section class="sec">${secH('Seasonal Specials', 'Celebrate every occasion with something special.')}${act.length ? J(act.map(scard)) : ''}${up.length ? `<p class="upnote">Coming up: ${esc(up[0].title)} from ${fmtD(up[0].start)}${up.length > 1 ? ` · ${up.length - 1} more later` : ''}</p>` : ''}</section>`;
}
function moreSec() {
  const rows = [];
  VIDEOS.slice(6).forEach(v => rows.push(mrow(videoImage(v, 120), v.title, `Video · ${fmtT(v.dur)} · ${v.creator}`, `/discover/video/${v.id}`)));
  BRANDS.filter(b => b.isNew).forEach(b => rows.push(mrow(`<span style="color:${b.color}">${initials(b.name)}</span>`, b.name, b.desc, `/discover/brand/${b.id}`, 'NEW')));
  const acts = [];
  S.recent.campaigns.slice(0, 3).forEach(id => CM[id] && acts.push(`<button class="rchip" style="padding-right:13px" data-go="/discover/campaign/${id}">🕘 ${esc(CM[id].title)}</button>`));
  S.recent.products.filter(id => PM[id] && disc(PM[id])).slice(0, 3).forEach(id => acts.push(`<button class="rchip" style="padding-right:13px" data-go="/product/${id}">🏷️ ${esc(PM[id].name)}</button>`));
  S.saved.collections.slice(0, 2).forEach(id => COLL[id] && acts.push(`<button class="rchip" style="padding-right:13px" data-go="/discover/collection/${id}">🔖 ${esc(COLL[id].title)}</button>`));
  return `<section class="sec">${secH('More to Explore', 'Fresh videos, new launches and your recent activity.')}<div class="mlist">${J(rows)}</div>
    <div class="grp" style="padding-top:16px"><h3>Your activity</h3><button data-go="/discover/saved">See saved</button></div>
    ${acts.length ? `<div class="actchips">${J(acts)}</div>` : `<p class="hint">Campaigns and offers you view, and collections you save, will show up here.</p>`}</section>`;
}
function offerGridSec() {
  const ps = PRODUCTS.filter(p => disc(p) >= 15).sort((a, b) => disc(b) - disc(a)).slice(0, 8);
  return `<section class="sec">${secH('Top Discounts', 'The biggest savings right now.', '/discover/offers')}<div class="grid2">${J(ps.map(p => pcard(p, { brand: true })))}</div><div class="pad" style="margin-top:14px"><button class="btn ghost block" data-go="/discover/offers">See all offers</button></div></section>`;
}
function videoGridSec() {
  const vs = VF.length ? VIDEOS.filter(v => VF.includes(v.cat)) : VIDEOS;
  const fbtn = `<button class="tbtn" data-act="videofilter">${ic('filter', 15)} Filter${VF.length ? ` <span class="cnt">${VF.length}</span>` : ''}</button>`;
  return `<section class="sec">${secH('Watch & Discover', `${vs.length} videos · quick inspiration.`, '', fbtn)}${vs.length ? `<div class="vgrid">${J(vs.map(v => vcard(v)))}</div>` : empty('🎬', 'No videos match', 'Try a different video type.', `<button class="btn" data-act="vfclear">Clear filter</button>`)}</section>`;
}
const brandListSec = () => `<section class="sec">${secH('Brand Spotlight', 'Discover brands you will love.')}<div class="blist">${J(BRANDS.filter(b => !b.isNew).map(bcard))}</div></section><section class="sec">${secH('New Brand Launches', 'Just arrived on FirstClub.')}<div class="blist">${J(BRANDS.filter(b => b.isNew).map(bcard))}</div></section>`;
const collectionGridSec = () => `<section class="sec">${secH('Curated Just for You', 'Handpicked collections for every mood.')}<div class="clist">${J(COLLECTIONS.filter(c => c.curated).map(c => ccard(c)))}</div></section>`;
function sponsoredGridSec() {
  const sb = BRANDS.find(b => b.sponsored);
  return `<section class="sec">${secH('Sponsored Picks', 'Paid placements from our brand partners.', '', adInfoBtn)}<div class="grid2">${J(SPONSORED.map(id => pcard(PM[id], { sponsored: true, notag: true })))}</div></section>
  ${sb ? `<section class="sec">${secH('Sponsored Brand', 'Featured by a brand partner.')}<div class="blist">${bcard(sb)}</div></section>` : ''}`;
}

/* carousel */
let carTimer = 0, carObs = null;
function stopCarousel() { clearInterval(carTimer); carTimer = 0; stopOfferBanners(); }
function mountFeed() {
  initOfferBanners();
  const car = $('#car'); if (!car) return;
  const items = [...car.children], dots = $$('#cdots .dot');
  const setDot = i => dots.forEach((d, j) => d.classList.toggle('on', i === j));
  car.addEventListener('scroll', () => { const w = items[0].offsetWidth + 10; setDot(Math.round(car.scrollLeft / w)); }, { passive: true });
  const stop = () => stopCarousel();
  car.addEventListener('pointerdown', stop, { once: true }); car.addEventListener('focusin', stop, { once: true });
  if (!REDUCED && items.length > 1) carTimer = setInterval(() => {
    if (document.hidden || curPath !== '/discover') return;
    const w = items[0].offsetWidth + 10, i = (Math.round(car.scrollLeft / w) + 1) % items.length;
    car.scrollTo({ left: items[i].offsetLeft - 16, behavior: 'smooth' });
  }, 5000);
}

/* ---------- LISTING SCREENS ---------- */
const searchIconBtn = `<button class="ib" data-go="/discover/search" aria-label="Search">${ic('search', 20)}</button>`;
function offersScreen() {
  const ps = PRODUCTS.filter(p => disc(p) > 0), st = lst('offers'), activeCount = fCount(st) + Number(st.sort !== 'rec') + Number(st.chip !== 'all');
  return { title: 'All Offers', html: hdr('All Offers', searchIconBtn + `<button class="ib facet-toolbar-icon" data-act="filtersheet" data-key="offers" aria-label="Sort and filter offers${activeCount ? `, ${activeCount} active` : ''}">${ic('filter', 20)}${activeCount ? `<span class="facet-toolbar-count">${activeCount}</span>` : ''}</button>`) + listing('offers', ps, { chips: true, headerFilters: true }) };
}
function trendingScreen() {
  const ps = PRODUCTS.filter(p => p.trend >= TREND_MIN);
  if (!lst('trending').sort || lst('trending').sort === 'rec') lst('trending').sort = 'pop';
  return { title: 'Trending Now', html: hdr('Trending Now', searchIconBtn) + `<p class="hint" style="padding-bottom:8px">Ranked by orders this week. Only products above ${fmtK(TREND_MIN)} weekly orders are labelled Trending.</p>` + listing('trending', ps, { trend: true }) };
}
function videosScreen() {
  return { title: 'Videos', html: hdr('Watch & Discover', searchIconBtn + `<button class="ib" data-act="videofilter" aria-label="Filter videos">${ic('filter', 20)}</button>`) + videoGridSec().replace('class="sec"', 'class="sec" style="padding-top:4px"') };
}
const brandsScreen = () => ({ title: 'Brands', html: hdr('All Brands', searchIconBtn) + brandListSec() });
const collectionsScreen = () => ({ title: 'Collections', html: hdr('Collections', searchIconBtn) + collectionGridSec() });

/* ---------- CAMPAIGN ---------- */
const activeCampaigns = () => CAMPAIGNS.filter(c => campStatus(c) === 'active');
function campaignProducts(c) {
  // Related collections are recommendations, not campaign membership.
  const ids = [...new Set(COLL[c.collection]?.products || [])];
  return ids.map(id => PM[id]).filter(Boolean);
}
const campaignsForBrand = id => activeCampaigns().filter(c => campaignProducts(c).some(p => p.brand === BM[id]?.name));
function campaignCardsSection(campaigns, brandId = '', grid = false) {
  if (!campaigns.length) return '';
  const brand = BM[brandId], heading = brand ? 'Campaigns featuring ' + esc(brand.name) : 'Live campaigns';
  return `<section class="sec campaign-section" aria-label="${heading}">${secH(heading, '', !brand && !grid ? '/discover/campaigns' : '')}<div class="${grid ? 'campaign-grid' : 'hs campaign-cards'}">${J(campaigns.map(c => {
    const products = campaignProducts(c), brands = new Set(products.map(p => p.brand)), matched = brand ? products.filter(p => p.brand === brand.name).length : products.length;
    const path = brand ? '/discover/brand/' + brandId + '/campaign/' + c.id : '/discover/campaign/' + c.id;
    return `<article class="campaign-card" data-campaign="${c.id}" data-go="${path}" role="link" tabindex="0" aria-label="${esc(c.title)}${brands.size > 1 ? ', multiple brands' : ''}"><div class="campaign-card-image">${imgTag(c.img, c.title, c.emoji, '', 600)}<span>${brands.size > 1 ? 'Multiple brands' : 'Brand campaign'}</span></div><div class="campaign-card-info"><h3>${esc(c.title)}</h3><p>${esc(c.headline)}</p><div><small>${matched} ${brand ? esc(brand.name) + ' ' : ''}product${matched === 1 ? '' : 's'}</small>${ic('arrow', 16)}</div></div></article>`;
  }))}</div></section>`;
}
function campaignsScreen() {
  const live = activeCampaigns();
  return { title: 'Live campaigns', html: hdr('Live campaigns', searchIconBtn) + (live.length ? campaignCardsSection(live, '', true) : empty('📅', 'No live campaigns right now', 'Check Discover again for upcoming campaigns.', '<button class="btn" data-go="/discover">Explore Discover</button>')) };
}
function campaignScreen(id, brandId = '') {
  const c = CM[id], brand = BM[brandId]; if (!c || brandId && !brand) return notFound();
  const coll = COLL[c.collection]; if (!coll) return notFound();
  const allProducts = campaignProducts(c), prods = brand ? allProducts.filter(p => p.brand === brand.name) : allProducts;
  if (brand && !prods.length) return notFound();
  pushRecent('campaigns', id);
  const st = campStatus(c), key = 'camp-' + id + (brand ? '-brand-' + brandId : '');
  if (brand) { LIST_BRAND_SCOPE[key] = brandId; lst(key).brands = []; }
  const related = [coll, ...(c.related || []).map(x => COLL[x])].filter(Boolean);
  const vtxt = st === 'active' ? `🗓️ Valid ${fmtD(c.start)} – ${fmtD(c.end)}` : st === 'upcoming' ? `⏳ Starts ${fmtD(c.start)}` : `This campaign ended on ${fmtD(c.end)}`;
  return {
    title: c.title,
    html: hdr(c.title, brand ? st === 'active' ? brandFilterButton(brandId, key) : '' : searchIconBtn + shareBtn(c.title, '/discover/campaign/' + c.id) + cartIcon()) +
      `<div class="cbanner">${imgTag(c.img, c.title, c.emoji, '', 900, '', true)}<div class="shade"></div><div class="cb-txt"><span class="eyebrow">${esc(c.title)}</span><h2>${esc(c.headline)}</h2></div></div>
      <div class="pad"><p class="lead">${esc(c.desc)}</p>${brand ? `<div class="campaign-brand-context"><b>Showing ${esc(brand.name)} products</b><p>${new Set(allProducts.map(p => p.brand)).size > 1 ? 'This campaign features multiple brands. You’re viewing this brand’s participating products.' : 'You’re viewing this brand’s participating products.'}</p><button data-act="campaignfull" data-id="${id}">Explore full campaign ${ic('arrow', 16)}</button></div>` : ''}<div class="validity ${st}">${vtxt}</div>
      <details class="terms"><summary>Terms & conditions</summary><ul>${J((c.terms || []).map(t => `<li>${esc(t)}</li>`))}</ul></details>
      ${st === 'active' ? `<div class="arow"><button class="btn" data-act="scrollto" data-target="camp-products">Shop now</button><button class="btn ghost" data-act="campaignoffers" data-key="${key}">See offers</button></div>` : ''}</div>
      ${!brand ? `<section class="sec">${secH('Featured collections')}<div class="hs">${J(related.map(x => ccard(x)))}</div></section>` : ''}
      ${st === 'active' ? `<section class="sec" id="camp-products">${secH(brand ? 'Shop ' + esc(brand.name) + ' in this campaign' : 'Shop the campaign')}${listing(key, prods, { headerFilters: !!brand })}</section>` : `<section class="sec">${empty(st === 'upcoming' ? '⏳' : '📅', st === 'upcoming' ? 'Not started yet' : 'Campaign has ended', st === 'upcoming' ? 'Products will appear here when the campaign starts.' : 'Take a look at what’s live right now.', '<button class="btn" data-go="/discover">Explore Discover</button>')}</section>`}`
  };
}

/* ---------- COLLECTION ---------- */
function collectionScreen(id) {
  const c = COLL[id]; if (!c) return notFound();
  const prods = c.products.map(p => PM[p]), oos = prods.filter(p => !p.stock), saved = isSaved('collections', id);
  return {
    title: c.title,
    html: hdr(c.title, searchIconBtn + shareBtn(c.title, `/discover/collection/${id}`) + cartIcon()) +
      `<div class="cbanner" style="height:180px">${imgTag(c.img, c.title, '🧺', '', 900, '', true)}<div class="shade"></div><div class="cb-txt"><span class="eyebrow">Collection</span><h2>${esc(c.title)}</h2></div></div>
      <div class="pad"><p class="lead">${esc(c.desc)}</p>
      <div class="arow"><button class="btn ${saved ? 'soft' : 'ghost'}" data-act="savecoll" data-id="${id}" aria-pressed="${saved}">${ic('bookmark', 17, saved)} ${saved ? 'Saved' : 'Save Collection'}</button><button class="btn ghost" data-act="share" data-title="${esc(c.title)}" data-path="/discover/collection/${id}">${ic('share', 17)} Share</button></div>
      ${oos.length ? `<p class="note">Add All isn’t available: ${oos.map(p => esc(p.name)).join(', ')} ${oos.length > 1 ? 'are' : 'is'} out of stock.</p>` : `<button class="btn block" style="margin-top:8px" data-act="addall" data-id="${id}">${ic('cart', 17)} Add All to Cart</button>`}</div>
      <section class="sec">${listing('coll-' + id, prods)}</section>`
  };
}

/* ---------- BRAND ---------- */
const BRAND_QUERIES = {};
const brandProducts = id => PRODUCTS.filter(p => p.brand === BM[id]?.name);
function brandListState(id) { const st = lst('brand-' + id); st.brands = []; return st; }
function brandFilterButton(id, key = 'brand-' + id) {
  const b = BM[id], st = key === 'brand-' + id ? brandListState(id) : lst(key), count = fCount(st) + Number(st.sort !== 'rec');
  return `<button class="ib facet-toolbar-icon" data-act="filtersheet" data-key="${esc(key)}" aria-label="Sort and filter ${esc(b.name)} products${count ? ', ' + count + ' active' : ''}">${ic('filter', 20)}${count ? `<span class="facet-toolbar-count">${count}</span>` : ''}</button>`;
}
function brandScreen(id) {
  const b = BM[id]; if (!b) return notFound();
  const prods = brandProducts(id), offers = prods.filter(p => disc(p) > 0);
  brandListState(id);
  const campaigns = campaignsForBrand(id);
  return {
    title: b.name,
    html: hdr(b.name, `<button class="ib" data-go="/discover/brand/${id}/search" aria-label="Search ${esc(b.name)} products">${ic('search', 20)}</button>` + brandFilterButton(id)) +
      `<div style="--bt:${b.tint};--bc:${b.color}"><div class="bhero">${b.img ? imgTag(b.img, b.name, PM[b.feature]?.emoji, '', 900, '', true) : fbTile(PM[b.feature]?.emoji, '', b.tint)}</div>
      <div class="bhead">${logo(b)}<div><h2>${esc(b.name)}</h2>${b.sponsored ? '<span class="pill spon" style="margin-top:2px">Sponsored brand</span>' : ''}</div></div>
      <div class="pad"><p class="lead">${esc(b.desc)}</p></div>
      ${offers.length && b.promo ? `<section class="sec"><div class="promo" data-act="brandoffers" data-id="${id}" role="button" tabindex="0"><div><h3>${esc(b.promo.title)}</h3><p>${esc(b.promo.sub)}</p></div><span class="cta">Shop offers</span></div></section>` : ''}</div>
      ${campaignCardsSection(campaigns, id)}
      <section class="sec" id="brand-all">${secH('All ' + esc(b.name) + ' products', prods.length + ' products from this brand')}${listing('brand-' + id, prods, { sponsored: true, headerFilters: true })}</section>`
  };
}
function brandOffersScreen(id) {
  const b = BM[id]; if (!b) return notFound();
  const key = 'brand-offers-' + id, products = brandProducts(id).filter(p => disc(p) > 0);
  const st = lst(key); st.brands = [];
  const count = applyList(products, st).length, announce = curPath !== '/discover/brand/' + id + '/offers';
  return {
    title: b.name + ' offers',
    html: hdr(b.name + ' offers', brandFilterButton(id, key)) + `<section class="sec">${listing(key, products, { sponsored: true, headerFilters: true })}</section>`,
    after: () => { if (announce) toast(count + ' discounted product' + (count === 1 ? '' : 's') + ' from ' + b.name, '', null, { kind: 'info', key: 'brand-offers-count:' + id }); }
  };
}
function brandSearchProducts(id) {
  const query = (BRAND_QUERIES[id] || '').trim();
  return brandProducts(id).filter(p => !query || has(p.name + ' ' + p.brand + ' ' + p.cat + ' ' + p.size + ' ' + (p.tags || []).join(' '), query));
}
function brandSearchResults(id) {
  const products = brandSearchProducts(id), count = applyList(products, brandListState(id)).length;
  const content = listing('brand-' + id, products, { headerFilters: true });
  const noMatch = !products.length && (BRAND_QUERIES[id] || '').trim();
  return `<p class="brand-search-count" role="status" aria-live="polite">${count} product${count === 1 ? '' : 's'} from ${esc(BM[id].name)}</p>` + (noMatch ? empty('🔍', 'No matching products', `Try another product name within ${esc(BM[id].name)}.`, `<button class="btn" data-act="brandsearchclear" data-id="${id}">Clear search</button>`) : content);
}
function brandSearchScreen(id) {
  const b = BM[id]; if (!b) return notFound();
  const query = BRAND_QUERIES[id] || '', focusSearch = curPath !== '/discover/brand/' + id + '/search';
  return {
    title: 'Search ' + b.name,
    html: hdr(b.name, brandFilterButton(id)) + `<div class="brand-search-bar"><div class="sinput" role="search" aria-label="Search within ${esc(b.name)}">${ic('search', 18)}<input id="brand-query" type="search" inputmode="search" enterkeyhint="search" placeholder="Search ${esc(b.name)} products" aria-label="Search ${esc(b.name)} products" autocomplete="off" value="${esc(query)}"><button class="search-action" data-act="brandsearchclear" data-id="${id}" aria-label="Clear brand search" ${query ? '' : 'hidden'}>${ic('close', 16)}</button></div><p>Searching only ${esc(b.name)}</p></div><div id="brand-search-results">${brandSearchResults(id)}</div>`,
    after: () => {
      const input = $('#brand-query');
      const refresh = () => { if (!input.isConnected || curPath !== '/discover/brand/' + id + '/search') return; BRAND_QUERIES[id] = input.value; $('[data-act="brandsearchclear"]').hidden = !input.value; $('#brand-search-results').innerHTML = brandSearchResults(id); };
      input.addEventListener('input', refresh);
      input.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); refresh(); input.blur(); } });
      if (focusSearch) input.focus({ preventScroll: true });
    }
  };
}

/* ---------- PRODUCT ---------- */
// Delivery time varies per product (stable for each id): fresh items are quickest, cafe items include prep time.
const hashId = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const ETA_FAST = ['8-12', '10-14', '10-15', '12-16', '12-18'], ETA_STD = ['12-18', '14-20', '15-20', '18-24', '20-25'], ETA_CAFE = ['15-20', '18-22', '20-25', '22-28', '25-30'];
const etaOf = p => p.eta || (() => { const l = p.cat === 'Cafe' ? ETA_CAFE : (p.cat === 'Fruits & Vegetables' || p.cat === 'Dairy & Eggs' || p.cat === 'Bakery') ? ETA_FAST : ETA_STD; return l[hashId(p.id) % l.length]; })();
// Every product gets a merchandising tag; explicit tags win.
const AUTO_TAGS = ['Bestseller', 'Trending', 'New arrival', 'Top rated', 'Value pick', 'Fresh today', 'Popular', 'Must try'];
const tagOf = p => p.tag || (p.cat === 'Cafe' && !p.combo ? ['Bestseller', 'Freshly made', 'Must try', 'Chef’s pick', 'Popular', 'New on menu'][hashId(p.id) % 6] : AUTO_TAGS[hashId(p.id) % AUTO_TAGS.length]);
const cafeCatName = p => p.combo || (CAFE_CATS.find(c => c.id === p.cafe) || {}).name || 'Cafe';
function productScreen(id) {
  const p = PM[id]; if (!p) return notFound();
  pushRecent('products', id); bump(p.cat);
  const d = disc(p), b = BRAND_BY_NAME[p.brand], ci = CAT[p.cat] || {}, so = isSaved('offers', id);
  const gal = p.cutout ? [`<img src="${p.cutout}" alt="${esc(p.name)}" style="object-fit:contain;padding:8%;background:radial-gradient(circle at 50% 55%,#fff,#F6F2E6 75%)" draggable="false">`, ...(p.img && !p.photo ? [imgTag(p.img, p.name, p.emoji, '', 800)] : [])] : p.img ? [imgTag(p.img, p.name, p.emoji, '', 800, '', true), imgTag(p.img, p.name + ' close-up', p.emoji, '', 800, '&crop=focalpoint&fp-x=.5&fp-y=.5&fp-z=1.7'), fbTile(p.emoji, '', ci.tint)] : [fbTile(p.emoji, '', ci.tint)];
  const similar = PRODUCTS.filter(x => x.id !== id && (x.cat === p.cat || x.brand === p.brand)).slice(0, 8);
  const stockFact = !p.stock ? `<div class="fact bad">Availability<b>Out of stock</b></div>` : p.stock <= 8 ? `<div class="fact warn">Availability<b>Only ${p.stock} left</b></div>` : `<div class="fact ok">Availability<b>In stock</b></div>`;
  return {
    title: p.name, nav: false, cartbar: false, statusTop: true,
    html: hdr('', (d ? `<button class="ib ${so ? 'on' : ''}" data-act="saveoffer" data-id="${id}" aria-pressed="${so}" aria-label="${so ? 'Remove saved offer' : 'Save offer'}">${ic('heart', 21, so)}</button>` : '') + shareBtn(p.name, `/product/${id}`) + cartIcon()) +
      `<div class="gal" id="gal" aria-label="Product images">${J(gal)}</div>${gal.length > 1 ? `<div class="dots" id="gdots">${J(gal.map((g, i) => `<button class="dot ${i ? '' : 'on'}" data-act="gdot" data-i="${i}" aria-label="Image ${i + 1}"></button>`))}</div>` : ''}
      <div class="pd">${b ? `<button class="pbrand" data-go="/discover/brand/${b.id}">${esc(p.brand)} ›</button>` : `<span class="pbrand">${esc(p.brand)}</span>`}
        <h2>${esc(p.name)}</h2><span class="psize">${esc(p.size)}</span>
        <div class="price"><b>${inr(p.price)}</b>${d ? `<s>MRP ${inr(p.mrp)}</s><span class="offchip">${d}% OFF</span>` : '<small>MRP (incl. of all taxes)</small>'}</div>
        ${d ? `<p class="note" style="margin-top:0;color:var(--g);font-weight:600">You save ${inr(p.mrp - p.price)}${p.tag ? ` · ${esc(p.tag)}` : ''}</p>` : ''}
        <div class="facts">${stockFact}<div class="fact">Delivery estimate<b>${etaOf(p).replace('-', '–')} mins</b></div></div>
        <div class="pblock"><h3>About this product</h3><p>${esc(p.desc || 'A FirstClub favourite.')}</p></div>
        <div class="pblock"><h3>Product information</h3><div class="kv"><span>Brand</span><b>${esc(p.brand)}</b></div><div class="kv"><span>Category</span><b>${esc(p.cat)}</b></div><div class="kv"><span>Pack size</span><b>${esc(p.size)}</b></div><div class="kv"><span>Shelf life</span><b>${esc(ci.shelf || 'See pack')}</b></div><div class="kv"><span>Max per order</span><b>${Math.min(10, Math.max(p.stock, 1))}</b></div></div>
        ${p.ingr ? `<div class="pblock"><h3>Ingredients</h3><p>${esc(p.ingr)}</p></div>` : ''}
        </div>
      ${similar.length ? `<section class="sec" style="padding-top:4px">${secH('Similar products')}<div class="hs">${J(similar.map(x => pcard(x)))}</div></section>` : ''}
      <div class="pbar"><div class="pp"><b>${inr(p.price)}</b>${d ? `<s>${inr(p.mrp)}</s>` : ''}</div>${cartCtl(p, true)}</div>`,
    after: () => {
      const g = $('#gal'), dots = $$('#gdots .dot'); if (!g || !dots.length) return;
      g.addEventListener('scroll', () => { const i = Math.round(g.scrollLeft / g.clientWidth); dots.forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
    }
  };
}

/* ---------- VIDEO VIEWER (demo playback) ---------- */
const V = { raf: 0, obs: null, active: null, playing: true, t: 0, last: 0 };
function vslide(v) {
  const liked = isSaved('videos', v.id), fol = !!(S.follow || {})[v.creator];
  return `<section class="vs" data-vid="${v.id}" data-dur="${v.dur}" aria-label="${esc(v.title)}">
    <div class="vs-media">${videoImage(v, 900)}</div>
    <button class="vs-tap" data-act="vtoggle" aria-label="Play or pause"></button>
    <div class="vs-big" aria-hidden="true">${ic('play', 30)}</div>
    <div class="vs-info">
      <button class="shopbtn" data-act="vproducts" data-id="${v.id}">${ic('bag', 18)}<span>Shop this video</span></button>
      <div class="cr"><span class="av" aria-hidden="true">${esc(v.creator[0])}</span><b>${esc(v.creator)}</b>
        <button class="vfol ${fol ? 'on' : ''}" data-act="vfollow" data-c="${esc(v.creator)}" aria-pressed="${fol}">${fol ? 'Following' : 'Follow'}</button></div>
      <h3>${esc(v.title)}</h3><p class="vcap">${esc(v.caption)}</p><p class="vviews">${fmtK(v.views)} views · ${fmtT(v.dur)}</p>
      <div class="vs-actions"><div class="rail" role="group" aria-label="Video actions">
        <button class="rb ${liked ? 'on' : ''}" data-act="vlike" data-id="${v.id}" aria-pressed="${liked}" aria-label="${liked ? 'Unlike and remove video from Saved' : 'Like and save video'}"><i>${ic('heart', 24, liked)}</i><span class="lc">${fmtK(v.likes + (liked ? 1 : 0))}</span></button>
        <button class="rb" data-act="vshare" data-id="${v.id}" aria-label="Share video"><i>${ic('share', 23)}</i><span>Share</span></button>
      </div></div>
      <div class="vplayer">
        <button class="vpp" data-act="vtoggle" aria-label="Pause">${ic('pause', 22)}</button>
        <div class="vprog" data-act="vseek" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="${v.dur}" aria-valuenow="0"><i></i><b></b></div>
        <span class="vrem" aria-label="Time remaining">-${fmtT(v.dur)}</span>
      </div>
    </div>
  </section>`;
}
function videoScreen(id) {
  if (!VM[id]) return notFound();
  const i = VIDEOS.findIndex(v => v.id === id);
  return { title: VM[id].title, nav: false, immersive: true, cartbar: false, html: `<div class="vv"><div class="vv-top"><div class="vv-status">${statusHTML()}</div><div class="vv-bar"><button class="vbtn" data-act="back" aria-label="Close video">${ic('close', 22)}</button><button class="vbtn vm" data-act="vmute" aria-label="${S.muted ? 'Unmute' : 'Mute'}">${ic(S.muted ? 'mute' : 'vol', 21)}</button></div></div><div class="vv-list" id="vlist">${J(VIDEOS.map(vslide))}</div></div>`, after: () => initViewer(i) };
}
function initViewer(i) {
  const list = $('#vlist'), slides = [...list.children];
  // Tap or drag on the progress bar to seek
  let seeking = null;
  const seekTo = e => { const s = seeking.closest('.vs'); if (s !== V.active) return; const r = seeking.getBoundingClientRect(); V.t = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * +s.dataset.dur; updSlide(); };
  list.addEventListener('pointerdown', e => { const p = e.target.closest('.vprog'); if (!p) return; seeking = p; p.setPointerCapture(e.pointerId); seekTo(e); e.preventDefault(); });
  list.addEventListener('pointermove', e => { if (seeking) seekTo(e); });
  list.addEventListener('pointerup', () => { seeking = null; });
  list.addEventListener('pointercancel', () => { seeking = null; });
  list.scrollTop = slides[i].offsetTop; activate(slides[i]);
  V.obs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && en.target !== V.active) activate(en.target); }), { root: list, threshold: 0.6 });
  slides.forEach(s => V.obs.observe(s));
  V.last = performance.now(); V.raf = requestAnimationFrame(tick);
}
function activate(sl) {
  if (V.active) V.active.classList.remove('playing');
  V.active = sl; V.t = 0; V.playing = true; sl.classList.add('playing'); { const pp = $('.vpp', sl); pp.innerHTML = ic('pause', 22); pp.setAttribute('aria-label', 'Pause'); } updSlide();
  const p = '/discover/video/' + sl.dataset.vid;
  if (curPath !== p) { dismissToast(); history.replaceState(history.state, '', '#' + p); curPath = p; }
  document.title = VM[sl.dataset.vid].title + ' · FirstClub';
}
function tick(now) {
  const dt = Math.min(1, (now - V.last) / 1000); V.last = now;
  if (V.active && V.playing && !document.hidden) { V.t += dt; if (V.t >= +V.active.dataset.dur) V.t = 0; updSlide(); }
  V.raf = requestAnimationFrame(tick);
}
function updSlide() { const s = V.active, d = +s.dataset.dur, pc = (V.t / d * 100) + '%'; $('.vprog i', s).style.width = pc; $('.vprog b', s).style.left = pc; $('.vrem', s).textContent = '-' + fmtT(Math.max(0, d - V.t)); $('.vprog', s).setAttribute('aria-valuenow', Math.floor(V.t)); }
function stopVideo() { cancelAnimationFrame(V.raf); V.raf = 0; if (V.obs) V.obs.disconnect(); V.obs = null; V.active = null; }
function videoShopScreen(id) {
  const v = VM[id]; if (!v) return notFound();
  return { title: 'Shop this video', html: hdr('Shop This Video', searchIconBtn + cartIcon()) + `<div class="mlist">${mrow(videoImage(v, 120), v.title, `Featured in this ${fmtT(v.dur)} video`, `/discover/video/${id}`)}</div><section class="sec">${secH('Featured products', `${v.products.length} items from the video`)}${listing('vshop-' + id, v.products.map(p => PM[p]))}</section>` };
}

/* Video actions stay in the viewer and pause playback while a sheet is open. */
function videoActionSheet(options) {
  const restore = SH?.videoRestore || { slide: V.active, playing: V.playing };
  if (V.active) { V.playing = false; V.active.classList.remove('playing'); const pp = $('.vpp', V.active); pp.innerHTML = ic('play', 22); pp.setAttribute('aria-label', 'Play'); }
  openSheet({ ...options, videoRestore: restore });
}
function setVideoLike(id) {
  const v = VM[id]; if (!v) return;
  const on = toggleSaved('videos', id);
  $$('.vs [data-act="vlike"]').filter(b => b.dataset.id === id).forEach(button => {
    button.classList.toggle('on', on); button.setAttribute('aria-pressed', String(on)); button.setAttribute('aria-label', on ? 'Unlike and remove video from Saved' : 'Like and save video');
    $('i', button).innerHTML = ic('heart', 24, on); $('.lc', button).textContent = fmtK(v.likes + (on ? 1 : 0));
  });
}
const videoShareURL = id => location.origin + location.pathname + '#/discover/video/' + encodeURIComponent(id);
function videoShareSheet(id) {
  const v = VM[id]; if (!v) return;
  videoActionSheet({ title: 'Share this video', render: () => `<div class="video-action-sheet"><div class="video-sheet-preview">${videoImage(v, 240)}<div><b>${esc(v.title)}</b><span>${esc(v.creator)}</span></div></div><p class="video-sheet-hint">Send a little inspiration to someone you know.</p><label class="video-link-label" for="video-share-url">Video link</label><input id="video-share-url" class="pm-in" readonly value="${esc(videoShareURL(id))}"><p id="video-share-feedback" class="video-share-feedback" role="status" aria-live="polite"></p><button class="btn block" data-act="vlinkcopy" data-id="${id}">${ic('share', 17)} Copy video link</button>${typeof navigator.share === 'function' ? `<button class="btn ghost block video-device-share" data-act="vdeviceshare" data-id="${id}">More sharing options</button>` : ''}</div>`, foot: '<button class="btn ghost" data-act="sheetx">Back to video</button>' });
}
async function videoCopyLink(id) {
  const input = $('#video-share-url'), feedback = $('#video-share-feedback'); if (!input || !feedback) return;
  try { if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(videoShareURL(id)); else { input.select(); if (!document.execCommand('copy')) throw Error('Clipboard unavailable'); } feedback.textContent = 'Link copied. You can paste it into any message.'; }
  catch { input.focus(); input.select(); feedback.textContent = 'Select and copy the link above to share this video.'; }
}
async function videoDeviceShare(id) {
  const v = VM[id]; if (!v || !navigator.share) return;
  try { await navigator.share({ title: v.title, text: v.caption, url: videoShareURL(id) }); }
  catch (error) { if (error.name !== 'AbortError' && $('#video-share-feedback')) $('#video-share-feedback').textContent = 'Sharing is unavailable. Copy the link instead.'; }
}
function videoProductsSheet(id) {
  const v = VM[id]; if (!v) return;
  const products = v.products.map(id => PM[id]).filter(Boolean);
  videoActionSheet({ title: 'Shop this video', fullscreen: true, render: () => `<div class="video-products-intro"><b>${esc(v.title)}</b><p>${products.length} featured products · Add your favourites to your cart.</p></div><div class="rows video-product-rows">${J(products.map(p => `<div class="row"><button class="video-product-info" data-act="vproduct" data-id="${p.id}"><span class="mthumb">${pimg(p, 160)}</span><span class="mtx"><b>${esc(p.name)}</b><span>${esc(p.size)}</span><strong>${inr(p.price)}</strong></span></button>${cartCtl(p)}</div>`))}</div>`, foot: '<button class="btn" data-go="/cart">View cart</button>' });
}

/* ---------- SEARCH ---------- */
const SQ = { q: '', type: 'all', voice: false };
const STYPES = [['all', 'All', '✨'], ['products', 'Products', '🛒'], ['offers', 'Offers', '🏷️'], ['brands', 'Brands', '🏪'], ['videos', 'Videos', '🎬'], ['campaigns', 'Campaigns', '📣'], ['collections', 'Collections', '🧺']];
const has = (hay, q) => { const h = hay.toLowerCase(); return q.toLowerCase().trim().split(/\s+/).filter(Boolean).every(w => h.includes(w)); };
function searchAll(q) {
  const live = CAMPAIGNS.filter(c => campStatus(c) === 'active');
  const all = !q.trim();
  const m = (o, s) => all || has(s, q);
  return {
    products: PRODUCTS.filter(p => m(p, `${p.name} ${p.brand} ${p.cat} ${(p.tags || []).join(' ')}`)),
    offers: PRODUCTS.filter(p => disc(p) && m(p, `${p.name} ${p.brand} ${p.cat} ${p.tag || ''} offer deal discount ${(p.tags || []).join(' ')}`)),
    brands: BRANDS.filter(b => m(b, `${b.name} ${b.desc}`)),
    videos: VIDEOS.filter(v => m(v, `${v.title} ${v.creator} ${v.brand || ''} ${v.caption} ${v.cat}`)),
    campaigns: live.filter(c => m(c, `${c.title} ${c.headline} ${c.subtitle} ${c.desc}`)),
    collections: COLLECTIONS.filter(c => c.curated && m(c, `${c.title} ${c.subtitle} ${c.desc}`))
  };
}
const sRow = {
  products: p => `<div class="row" data-act="sopen" data-path="/product/${p.id}"><span class="mthumb">${pimg(p, 120)}</span><span class="mtx"><b>${esc(p.name)}</b><span>${esc(p.brand)} · ${esc(p.size)} · ${inr(p.price)}</span></span>${cartCtl(p)}</div>`,
  offers: p => `<div class="row" data-act="sopen" data-path="/product/${p.id}"><span class="mthumb">${pimg(p, 120)}</span><span class="mtx"><b>${esc(p.name)}</b><span><b style="display:inline;color:var(--g)">${disc(p)}% OFF</b> · ${inr(p.price)} <s>${inr(p.mrp)}</s></span></span><span class="mchev">${ic('chev', 18)}</span></div>`,
  brands: b => `<div class="row" data-act="sopen" data-path="/discover/brand/${b.id}"><span class="mthumb" style="color:${b.color}">${initials(b.name)}</span><span class="mtx"><b>${esc(b.name)}</b><span>${esc(b.desc)}</span></span><span class="mchev">${ic('chev', 18)}</span></div>`,
  videos: v => `<div class="row" data-act="sopen" data-path="/discover/video/${v.id}"><span class="mthumb">${videoImage(v, 120)}</span><span class="mtx"><b>${esc(v.title)}</b><span>Video · ${fmtT(v.dur)} · ${esc(v.creator)}</span></span><span class="mchev">${ic('play', 16)}</span></div>`,
  campaigns: c => `<div class="row" data-act="sopen" data-path="/discover/campaign/${c.id}"><span class="mthumb">${imgTag(c.img, c.title, c.emoji, '', 120)}</span><span class="mtx"><b>${esc(c.title)}</b><span>${esc(c.headline)}</span></span><span class="mchev">${ic('chev', 18)}</span></div>`,
  collections: c => `<div class="row" data-act="sopen" data-path="/discover/collection/${c.id}"><span class="mthumb">${imgTag(c.img, c.title, '🧺', '', 120)}</span><span class="mtx"><b>${esc(c.title)}</b><span>Collection</span></span><span class="mchev">${ic('chev', 18)}</span></div>`
};
function searchBody() {
  const q = SQ.q.trim(), t = SQ.type;
  if (!q && t === 'all') {
    return `${S.recent.searches.length ? `<div class="grp"><h3>Recent searches</h3><button data-act="clearrecent">Clear all</button></div><div class="wrapchips">${J(S.recent.searches.map(s => `<span class="rchip"><button data-act="sterm" data-q="${esc(s)}">🕘 ${esc(s)}</button><button class="x" data-act="rmrecent" data-q="${esc(s)}" aria-label="Remove ${esc(s)}">${ic('close', 13)}</button></span>`))}</div>` : ''}
      <div class="grp"><h3>Popular searches</h3></div><div class="wrapchips">${J(POPULAR.map(s => `<button class="rchip" style="padding-right:13px" data-act="sterm" data-q="${esc(s)}">🔥 ${esc(s)}</button>`))}</div>
      <div class="grp"><h3>Browse by type</h3></div><div class="tiles">${J(STYPES.slice(1).map(([v, l, e]) => `<button class="tile" data-act="stype" data-v="${v}"><span>${e}</span>${l}</button>`))}</div>`;
  }
  const R = searchAll(q), groups = (t === 'all' ? STYPES.slice(1).map(x => x[0]) : [t]).filter(g => R[g].length);
  const sugg = q ? [...new Set([...BRANDS.map(b => b.name), ...Object.keys(CAT), ...CAMPAIGNS.filter(c => campStatus(c) === 'active').map(c => c.title), ...COLLECTIONS.filter(c => c.curated).map(c => c.title), ...PRODUCTS.map(p => p.name)])].filter(s => has(s, q) && s.toLowerCase() !== q.toLowerCase()).slice(0, 5) : [];
  if (!groups.length) return empty('🔍', q ? `No results for “${esc(q)}”` : 'Nothing here yet', 'Check the spelling or try one of these popular searches.', `<div class="wrapchips" style="justify-content:center;padding:0">${J(POPULAR.slice(0, 5).map(s => `<button class="rchip" style="padding-right:13px" data-act="sterm" data-q="${esc(s)}">${esc(s)}</button>`))}</div>`);
  return (sugg.length ? `<div class="grp" style="padding-top:6px"><h3>Suggestions</h3></div><div class="wrapchips">${J(sugg.map(s => `<button class="rchip" style="padding-right:13px" data-act="sterm" data-q="${esc(s)}">${ic('search', 13)} ${esc(s)}</button>`))}</div>` : '') +
    J(groups.map(g => { const label = STYPES.find(x => x[0] === g)[1], items = R[g], lim = t === 'all' ? 3 : 50; return `<div class="grp"><h3>${label} · ${items.length}</h3>${t === 'all' && items.length > lim ? `<button data-act="stype" data-v="${g}">See all</button>` : ''}</div><div class="rows">${J(items.slice(0, lim).map(sRow[g]))}</div>`; }));
}
const typeChips = () => J(STYPES.map(([v, l]) => `<button class="chip sm ${SQ.type === v ? 'on' : ''}" role="tab" aria-selected="${SQ.type === v}" data-act="stype" data-v="${v}">${l}</button>`));
document.addEventListener('click', e => {
  const el = e.target.closest('[data-go="/discover/search"]'); if (!el) return;
  const l = (el.getAttribute('aria-label') || '').trim();
  SQ.ph = /^search .+/i.test(l) && !/^search$/i.test(l) ? l.replace(/\.*$/, '') + '...' : '';
}, true);
function searchScreen() {
  return {
    title: 'Search', statusTop: true, html: `<header class="hdr"><button class="bkb" data-act="back" aria-label="Back">${ic('larrow', 20)}</button><div class="sinput">${ic('search', 18)}<input id="q" type="search" enterkeyhint="search" placeholder="${esc(SQ.ph || 'Search products, brands, offers and more...')}" autocomplete="off" aria-label="${esc(SQ.ph || 'Search')}" value="${esc(SQ.q)}"><button class="search-action" id="qclear" data-act="qclear" aria-label="Clear search" ${SQ.q ? '' : 'hidden'}>${ic('close', 16)}</button><button class="search-action" data-act="voice" aria-label="Voice search">${ic('mic', 18)}</button></div></header>
      <div class="chips" id="stypes" role="tablist" aria-label="Result type">${typeChips()}</div><div id="sres">${searchBody()}</div>`,
    after: () => {
      const q = $('#q'); let t;
      q.addEventListener('input', () => { SQ.q = q.value; $('#qclear').hidden = !q.value; clearTimeout(t); t = setTimeout(() => { $('#sres').innerHTML = searchBody(); }, 120); });
      q.addEventListener('keydown', e => { if (e.key === 'Enter') { commitSearch(q.value); q.blur(); } });
      if (!SQ.q) setTimeout(() => q.focus(), 50);
      if (SQ.voice) { SQ.voice = false; startVoice(); }
    }
  };
}
function commitSearch(v) { v = (v || '').trim(); if (!v) return; S.recent.searches = [v, ...S.recent.searches.filter(x => x.toLowerCase() !== v.toLowerCase())].slice(0, 6); persist(); }
function setQuery(v) { SQ.q = v; const q = $('#q'); if (q) { q.value = v; $('#qclear').hidden = !v; } $('#sres').innerHTML = searchBody(); }
function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, requestedAt = curPath;
  if (!SR) { toast('Voice search isn’t supported in this browser — type instead', '', null, { kind: 'warn' }); $('#q')?.focus(); return; }
  try {
    const r = new SR(); r.lang = 'en-IN';
    r.onresult = e => { if (curPath !== requestedAt || !$('#q')) return; dismissToast(); const text = e.results[0][0].transcript; setQuery(text); commitSearch(text); };
    r.onerror = () => { if (curPath === requestedAt) toast('Couldn’t hear that — try typing instead', '', null, { kind: 'warn' }); };
    r.onend = () => { if (curPath === requestedAt && lastToastKey === 'voice-listening') dismissToast(); };
    r.start(); toast('Listening… say a product, brand or offer', '', null, { kind: 'info', key: 'voice-listening' });
  } catch { toast('Voice search isn’t available right now', '', null, { kind: 'warn' }); }
}

/* ---------- SAVED ---------- */
let savedTab = 'offers';
function savedScreen() {
  const tabs = [['offers', 'Saved Offers'], ['videos', 'Saved Videos'], ['collections', 'Saved Collections']];
  const ids = S.saved[savedTab];
  let body;
  if (savedTab === 'offers') { const ps = ids.map(id => PM[id]).filter(Boolean); body = ps.length ? `<div class="rows">${J(ps.map(p => `<div class="row" data-go="/product/${p.id}"><span class="mthumb">${pimg(p, 120)}</span><span class="mtx"><b>${esc(p.name)}</b><span>${disc(p) ? `${disc(p)}% OFF · ` : ''}${inr(p.price)} · ${esc(p.size)}</span></span><button class="btn sm ghost" data-act="unsave" data-t="offers" data-id="${p.id}">Remove</button></div>`))}</div>` : empty('🏷️', 'No saved offers yet', 'Tap the heart on any offer’s product page to keep it here.', `<button class="btn" data-go="/discover/offers">Browse offers</button>`); }
  if (savedTab === 'videos') { const vs = ids.map(id => VM[id]).filter(Boolean); body = vs.length ? `<div class="vgrid">${J(vs.map(v => vcard(v, true)))}</div>` : empty('🎬', 'No saved videos yet', 'Tap the heart on a video to save it here.', `<button class="btn" data-go="/discover/videos">Watch videos</button>`); }
  if (savedTab === 'collections') { const cs = ids.map(id => COLL[id]).filter(Boolean); body = cs.length ? `<div class="clist">${J(cs.map(c => ccard(c, true)))}</div>` : empty('🧺', 'No saved collections yet', 'Save a collection to come back to it later.', `<button class="btn" data-go="/discover/collections">Explore collections</button>`); }
  return { statusTop: true, title: 'Saved', html: hdr('Saved') + `<div class="seg" role="tablist">${J(tabs.map(([v, l]) => `<button class="${savedTab === v ? 'on' : ''}" role="tab" aria-selected="${savedTab === v}" data-act="savedtab" data-v="${v}">${l.replace('Saved ', '')}${S.saved[v].length ? ` (${S.saved[v].length})` : ''}</button>`))}</div>${body}` };
}

/* ---------- NOTIFICATIONS ---------- */
function notifScreen() {
  const u = unread();
  return { statusTop: true, title: 'Notifications', html: hdr('Notifications', u ? `<button class="va" style="padding-right:10px" data-act="readall">Mark all read</button>` : '') + `<div class="rows">${J(NOTIFS.map(n => `<button class="nrow ${S.read[n.id] ? '' : 'unread'}" data-act="notif" data-id="${n.id}"><span class="nic">${n.icon}</span><span style="flex:1;min-width:0;padding-right:14px"><span class="ntype">${esc(n.type)}</span><b>${esc(n.title)}</b><p>${esc(n.body)}</p><small>${esc(n.ago)}</small></span>${S.read[n.id] ? '' : '<span class="udot" aria-label="Unread"></span>'}</button>`))}</div>` };
}

/* ---------- CART + TABS ---------- */
/* ---------- CHECKOUT: address + payment dropdowns, new-location map, payment flows ---------- */
const allAddrs = () => [...ADDRESSES, ...(S.myAddrs || [])];
const curAddr = () => (S.addr === -1 && S.tmpAddr) ? S.tmpAddr : (allAddrs()[S.addr] || ADDRESSES[0]);
const payOf = () => PAYMENTS.find(m => m.id === S.pay) || PAYMENTS[0];
const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', c: '#1A73E8', t: 'G' }, { id: 'phonepe', name: 'PhonePe', c: '#5F259F', t: 'Pe' },
  { id: 'paytm', name: 'Paytm', c: '#00BAF2', t: 'P' }, { id: 'bhim', name: 'BHIM', c: '#F47920', t: 'B' },
  { id: 'amazonpay', name: 'Amazon Pay', c: '#232F3E', t: 'a' }, { id: 'cred', name: 'CRED', c: '#111', t: 'C' }
];
const upiAppOf = () => UPI_APPS.find(a => a.id === S.upiApp);
// Reward is reserved until an order is successfully placed on this device.
const santaRewardKey = 'fc-santa-reward-v1';
const santaReward = () => { try { return localStorage.getItem(santaRewardKey) || ''; } catch { return S.santaReward || ''; } };
function setSantaReward(value) { S.santaReward = value; try { localStorage.setItem(santaRewardKey, value); } catch {} persist(); }
function santaPercent() {
  let saved; try { saved = localStorage.getItem('fc-santa-percent-v1'); } catch {}
  const n = Number(saved || S.santaPercent);
  if (Number.isInteger(n) && n >= 5 && n <= 90) return n;
  // Preserve previously accepted 10% gifts; draw once for new customers.
  const percent = santaReward() ? 10 : 5 + Math.floor(Math.random() * 86);
  S.santaPercent = percent; try { localStorage.setItem('fc-santa-percent-v1', String(percent)); } catch {} persist();
  return percent;
}
const santaCode = () => 'SANTA' + santaPercent();
const santaDiscount = () => santaReward() === 'claimed' ? Math.round(cartTotal() * santaPercent()) / 100 : 0;
const orderTotal = () => Math.round((cartTotal() - santaDiscount() + (cartTotal() >= 199 ? 0 : 25)) * 100) / 100;
const CASH_LIMIT = 5000;
let CO_OPEN = '';
// What the payment row shows when collapsed
function paySummary() {
  const m = payOf();
  if (m.id === 'upi') return S.upiApp === 'id' && S.upiId ? `UPI ID · ${S.upiId}` : upiAppOf() ? `UPI · ${upiAppOf().name}` : 'UPI · choose an app';
  if (m.id === 'card') return S.card ? `${S.card.brand} •••• ${S.card.last4}` : 'Card · add card details';
  if (m.id === 'wallet') return `Wallet · Balance ${inr(S.wallet || 0)}`;
  return 'Cash on delivery';
}
// null when the chosen method can be used for this order, else the reason
function payProblem() {
  const m = payOf(), t = orderTotal();
  if (m.id === 'upi' && !(S.upiApp === 'id' ? S.upiId : upiAppOf())) return 'Choose a UPI app or enter your UPI ID';
  if (m.id === 'card' && !S.card) return 'Add your card details to pay by card';
  if (m.id === 'wallet' && (S.wallet || 0) < t) return `Add ${inr(t - (S.wallet || 0))} to your wallet to pay with it`;
  if (m.id === 'cod' && t > CASH_LIMIT) return `Cash on delivery is available up to ${inr(CASH_LIMIT)}`;
  return null;
}
const addrRow = (a, val, on) => `<button class="dd-opt${on ? ' on' : ''}" data-act="addrchoose" data-i="${val}" aria-pressed="${on}"><span class="dd-oic">${a.icon || '📍'}</span><span class="dd-otx"><b>${esc(a.label)}${val === -1 ? ' <em>One-time</em>' : ''}</b><small>${esc(a.flat ? a.flat + ', ' : '')}${esc(a.line)}</small></span><i class="co-rad"></i></button>`;
function payPanel(m) {
  if (m.id === 'upi') return `<div class="pm-sub"><p class="pm-h">Pay using</p><div class="upi-grid">${J(UPI_APPS.map(a => `<button class="upi-app${S.upiApp === a.id ? ' on' : ''}" data-act="upiapp" data-id="${a.id}" aria-pressed="${S.upiApp === a.id}"><span class="upi-ic" style="background:${a.c}">${a.t}</span><span>${esc(a.name)}</span></button>`))}</div>
    <p class="pm-h">Or pay with UPI ID</p><div class="pm-row"><input id="upiid" class="pm-in" placeholder="yourname@bank" value="${esc(S.upiApp === 'id' ? S.upiId : '')}" autocomplete="off" autocapitalize="none" aria-label="UPI ID"><button class="btn sm" data-act="upiverify">Verify</button></div><p class="pm-err" id="upierr" hidden></p></div>`;
  if (m.id === 'card') return S.card && !CO_NEWCARD ? `<div class="pm-sub"><div class="card-saved"><span class="card-brand">${esc(S.card.brand)}</span><span><b>•••• ${esc(S.card.last4)}</b><small>${esc(S.card.name)} · Exp ${esc(S.card.exp)}</small></span></div><button class="co-link" data-act="cardnew">Use another card</button></div>`
    : `<div class="pm-sub"><form id="cardform" class="card-form" novalidate>
      <label>Card number<input id="cnum" class="pm-in" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456" maxlength="23"><span class="cbrand" id="cbrand"></span></label>
      <label>Name on card<input id="cname" class="pm-in" autocomplete="cc-name" placeholder="As printed on the card"></label>
      <div class="pm-2"><label>Expiry<input id="cexp" class="pm-in" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/YY" maxlength="5"></label><label>CVV<input id="ccvv" class="pm-in" inputmode="numeric" autocomplete="cc-csc" placeholder="•••" maxlength="4" type="password"></label></div>
      <p class="pm-err" id="carderr" hidden></p>
      <button class="btn block" type="submit">Save card</button><p class="pm-note">🔒 Only the last 4 digits are stored on this device. CVV is never saved.</p></form></div>`;
  if (m.id === 'wallet') { const bal = S.wallet || 0, t = orderTotal(); return `<div class="pm-sub"><div class="wal"><span>Balance</span><b>${inr(bal)}</b></div>${bal < t ? `<p class="pm-note">Add ${inr(t - bal)} or more to pay for this order with your wallet.</p>` : `<p class="pm-note ok">✓ Enough balance for this order</p>`}<div class="wal-add">${J([200, 500, 1000].map(v => `<button class="chip" data-act="walletadd" data-v="${v}">+ ${inr(v)}</button>`))}</div></div>`; }
  return `<div class="pm-sub"><p class="pm-note">Pay in cash or scan the rider’s UPI QR at your door. ${orderTotal() > CASH_LIMIT ? `<b>Not available for orders above ${inr(CASH_LIMIT)}.</b>` : 'Keep exact change handy.'}</p></div>`;
}
let CO_NEWCARD = false;
function checkoutTop() {
  const a = curAddr(), m = payOf(), list = allAddrs();
  return `<section class="dd-sec">
    <div class="dd${CO_OPEN === 'addr' ? ' open' : ''}" id="dd-addr">
      <button class="dd-head" data-act="ddtoggle" data-k="addr" aria-expanded="${CO_OPEN === 'addr'}"><span class="dd-ic">${a.icon || '📍'}</span><span class="dd-tx"><small>Deliver to</small><b>${esc(a.label)}</b><span>${esc(a.flat ? a.flat + ', ' : '')}${esc(a.line)}</span></span><span class="dd-chev">${ic('chev', 18)}</span></button>
      <div class="dd-body">${J(list.map((x, i) => addrRow(x, i, S.addr === i)))}${S.tmpAddr ? addrRow(S.tmpAddr, -1, S.addr === -1) : ''}
        <button class="dd-new" data-go="/cart/location"><span class="dd-oic">＋</span><span><b>New location</b><small>Search on the map or use your current location</small></span></button></div>
    </div>
    <div class="dd${CO_OPEN === 'pay' ? ' open' : ''}${payProblem() ? ' warn' : ''}" id="dd-pay">
      <button class="dd-head" data-act="ddtoggle" data-k="pay" aria-expanded="${CO_OPEN === 'pay'}"><span class="dd-ic">${m.icon}</span><span class="dd-tx"><small>Pay with</small><b>${esc(paySummary())}</b>${payProblem() ? `<span class="dd-warn">${esc(payProblem())}</span>` : ''}</span><span class="dd-chev">${ic('chev', 18)}</span></button>
      <div class="dd-body">${J(PAYMENTS.map(x => `<button class="dd-opt${S.pay === x.id ? ' on' : ''}" data-act="paychoose" data-id="${x.id}" aria-pressed="${S.pay === x.id}"><span class="dd-oic">${x.icon}</span><span class="dd-otx"><b>${esc(x.label)}</b><small>${esc(x.id === 'wallet' ? 'Balance ' + inr(S.wallet || 0) : x.id === 'card' && S.card ? S.card.brand + ' •••• ' + S.card.last4 : x.line)}</small></span><i class="co-rad"></i></button>${S.pay === x.id ? payPanel(x) : ''}`))}</div>
    </div></section>`;
}
// Card helpers
const cardDigits = v => v.replace(/\D/g, '');
const cardBrand = d => /^4/.test(d) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(d) ? 'Mastercard' : /^3[47]/.test(d) ? 'Amex' : /^(60|65|81|82|508)/.test(d) ? 'RuPay' : '';
const luhn = d => { let s = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; } return d.length >= 12 && s % 10 === 0; };
function initCheckout() {
  const f = $('#cardform');
  if (f) {
    const num = $('#cnum'), exp = $('#cexp'), err = $('#carderr');
    num.addEventListener('input', () => { const d = cardDigits(num.value).slice(0, 19); num.value = d.replace(/(.{4})/g, '$1 ').trim(); $('#cbrand').textContent = cardBrand(d); });
    exp.addEventListener('input', e => { let d = cardDigits(exp.value).slice(0, 4); if (d.length >= 3) d = d.slice(0, 2) + '/' + d.slice(2); exp.value = d; });
    f.addEventListener('submit', e => {
      e.preventDefault();
      const d = cardDigits(num.value), name = $('#cname').value.trim(), [mm, yy] = exp.value.split('/').map(Number), cvv = cardDigits($('#ccvv').value), br = cardBrand(d);
      const now = new Date(), expOk = mm >= 1 && mm <= 12 && yy >= 0 && new Date(2000 + yy, mm, 1) > now;
      const msg = !luhn(d) ? 'Enter a valid card number' : !name ? 'Enter the name on the card' : !expOk ? 'Enter a valid expiry date (MM/YY)' : cvv.length !== (br === 'Amex' ? 4 : 3) ? `Enter the ${br === 'Amex' ? 4 : 3}-digit CVV` : '';
      if (msg) { err.textContent = msg; err.hidden = false; return; }
      S.card = { brand: br || 'Card', last4: d.slice(-4), name, exp: exp.value }; CO_NEWCARD = false; persist(); rerender();
    });
  }
  const up = $('#upiid'); if (up) up.addEventListener('keydown', e => { if (e.key === 'Enter') ACT.upiverify(); });
}
/* Order placed: items drop into a FirstClub bag, check + confetti, a scooter grabs the bag and zooms off (~4.2s). */
function orderAnim(prods, total, done) {
  const quick = REDUCED, el = document.createElement('div');
  el.className = 'oa' + (quick ? ' quick' : ''); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  const cf = ['#FFD54A', '#FF8FAB', '#7FD1AE', '#fff', '#F7A21B', '#9AD0FF'];
  el.innerHTML = `<div class="oa-bg"></div>
    <div class="oa-stage">
      ${J(prods.slice(0, 4).map((p, i) => `<span class="oa-it" style="--i:${i};--x:${[-70, 64, -30, 40][i]}px;--r:${[-18, 14, -8, 22][i]}deg">${pimg(p, 120)}</span>`))}
      <div class="oa-ride">
        <div class="oa-bag"><svg viewBox="0 0 120 130" aria-hidden="true"><path d="M38 34 C38 10 82 10 82 34" fill="none" stroke="#8A5A2B" stroke-width="7" stroke-linecap="round"/><path d="M14 34 H106 L98 124 H22Z" fill="#E9C48E"/><path d="M14 34 H106 L104 46 H16Z" fill="#D9AD6F"/><path d="M60 34 V124" stroke="#DDB679" stroke-width="2"/><circle cx="60" cy="78" r="24" fill="#0B6B3D"/><text x="60" y="85" text-anchor="middle" font-size="20" font-weight="900" fill="#fff" font-family="Inter,system-ui,sans-serif">F</text><text x="60" y="116" text-anchor="middle" font-size="12" font-weight="800" fill="#0B6B3D" font-family="Inter,system-ui,sans-serif">FirstClub</text></svg>
          <span class="oa-check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>
        <img class="oa-scoot" src="assets/anim/scooter.webp" alt="">
      </div>
      ${J([0, 1, 2].map(i => `<i class="oa-puff" style="--i:${i}"></i>`))}
      ${J(Array.from({ length: 18 }, (_, i) => `<i class="oa-cf" style="--a:${i * 20}deg;--d:${110 + (i % 4) * 22}px;background:${cf[i % cf.length]}"></i>`))}
    </div>
    <div class="oa-txt"><b>Order placed!</b><span>${inr(total)} · arriving in about 20 mins</span></div>`;
  phone.appendChild(el);
  setTimeout(() => { done(); el.classList.add('out'); setTimeout(() => el.remove(), 450); }, quick ? 1300 : 3900);
}
function placeOrder() {
  if (!cartCount() || payProblem()) return;
  const rewardDiscount = santaDiscount();
  const n = cartCount(), tot = orderTotal(), a = curAddr(), lines = Object.entries(S.cart).map(([id, q]) => [id, q]);
  S.orders.unshift({ id: Math.floor(10000 + Math.random() * 89999), items: n, total: tot, santaDiscount: rewardDiscount, santaPercent: rewardDiscount ? santaPercent() : 0, santaCode: rewardDiscount ? santaCode() : null, at: Date.now(), trackingSeed: Math.floor(Math.random() * 4294967295), addr: S.addr, addrLabel: a.label, addrIcon: a.icon || '🏠', addrLine: (a.flat ? a.flat + ', ' : '') + a.line, pay: paySummary(), payMethod: S.pay, lines });
  if (S.pay === 'wallet') walletRecord(-tot, { id: 'order-' + S.orders[0].id + '-' + S.orders[0].at, type: 'payment', title: 'Order #' + S.orders[0].id, method: 'Wallet' });
  const prods = lines.map(([id]) => PM[id]).filter(Boolean), oid = S.orders[0].id;
  if (rewardDiscount > 0) setSantaReward('redeemed');
  S.cart = {}; CO_OPEN = ''; closeSheet(true); persist();
  orderAnim(prods, tot, () => go(`/orders/${oid}/track`, true));
}
const CO_ACTS = {
  ddtoggle: el => { const k = el.dataset.k; CO_OPEN = CO_OPEN === k ? '' : k; const dd = el.closest('.dd'); $$('.dd').forEach(x => { if (x !== dd) { x.classList.remove('open'); $('.dd-head', x).setAttribute('aria-expanded', false); } }); dd.classList.toggle('open', CO_OPEN === k); el.setAttribute('aria-expanded', CO_OPEN === k); },
  ckaddr: () => openSheet({ title: 'Deliver to', render: () => `<div class="ck-addrs">${J(allAddrs().map((x, i) => addrRow(x, i, S.addr === i)))}${S.tmpAddr ? addrRow(S.tmpAddr, -1, S.addr === -1) : ''}<button class="dd-new" data-go="/cart/location"><span class="dd-oic">＋</span><span><b>New location</b><small>Search on the map or use your current location</small></span></button></div>` }),
  addrchoose: el => { closeSheet(true); S.addr = +el.dataset.i; CO_OPEN = ''; persist(); rerender(); },
  paychoose: el => { S.pay = el.dataset.id; CO_OPEN = 'pay'; CO_NEWCARD = false; persist(); rerender(); },
  upiapp: el => { S.upiApp = el.dataset.id; S.upiId = ''; persist(); CO_OPEN = ''; rerender(); },
  upiverify: () => { const v = ($('#upiid').value || '').trim(), err = $('#upierr'); if (!/^[\w.\-]{2,}@[a-zA-Z][a-zA-Z0-9]{1,}$/.test(v)) { err.textContent = 'Enter a valid UPI ID, like name@okhdfcbank'; err.hidden = false; return; } S.upiApp = 'id'; S.upiId = v; persist(); CO_OPEN = ''; rerender(); },
  cardnew: () => { CO_NEWCARD = true; rerender(); },
  walletadd: el => walletOpen(el.dataset.v),
  checkout: () => {
    const prob = payProblem();
    if (prob) { toast(prob, '', null, { kind: 'warn' }); const s = $('#ck-pay'); if (s) s.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); return; }
    const tot = orderTotal(), m = payOf(), a = curAddr();
    if (m.id === 'cod' || m.id === 'wallet') return confirmDlg('Place order?', `${cartCount()} item${cartCount() === 1 ? '' : 's'} · ${inr(tot)} · ${paySummary()} · ${a.label}`, 'Place order', placeOrder);
    if (m.id === 'upi') {
      const who = S.upiApp === 'id' ? S.upiId : upiAppOf().name;
      openSheet({ title: 'Complete payment', render: () => `<div class="pay-wait"><div class="spin"></div><b>${inr(tot)}</b><p>${S.upiApp === 'id' ? `A payment request was sent to <b>${esc(who)}</b>.` : `Opening <b>${esc(who)}</b>…`} Approve the payment in your UPI app.</p><p class="pm-note">Demo: payment is approved automatically in a few seconds.</p><button class="btn ghost block" data-act="sheetx">Cancel payment</button></div>` });
      const sh = SH; setTimeout(() => { if (SH === sh) { placeOrder(); } }, 3200);
      return;
    }
    openSheet({ title: 'Verify card payment', render: () => `<p class="muted">Paying <b>${inr(tot)}</b> with ${esc(S.card.brand)} •••• ${esc(S.card.last4)}. Enter the 6-digit OTP sent to your registered mobile.</p><input id="otp" class="pm-in otp" inputmode="numeric" maxlength="6" placeholder="••••••" aria-label="OTP"><p class="pm-err" id="otperr" hidden></p><p class="pm-note">Demo: any 6 digits will work.</p><button class="btn block" data-act="otppay">Pay ${inr(tot)}</button>` });
  },
  otppay: () => { const v = cardDigits(($('#otp') || {}).value || ''); if (v.length !== 6) { const e = $('#otperr'); e.textContent = 'Enter the 6-digit OTP'; e.hidden = false; return; } placeOrder(); }
};

/* New location: Leaflet map (OpenStreetMap tiles) + place search. Works offline with built-in areas. */
const PLACES = [
  ['Goregaon East', 'Mumbai', '400063', 19.1663, 72.8526], ['Goregaon West', 'Mumbai', '400062', 19.1646, 72.8406], ['Andheri East', 'Mumbai', '400069', 19.1136, 72.8697], ['Andheri West', 'Mumbai', '400058', 19.1364, 72.8296],
  ['Jogeshwari East', 'Mumbai', '400060', 19.1350, 72.8596], ['Malad West', 'Mumbai', '400064', 19.1872, 72.8484], ['Kandivali West', 'Mumbai', '400067', 19.2047, 72.8426], ['Borivali West', 'Mumbai', '400092', 19.2307, 72.8567],
  ['Bandra West', 'Mumbai', '400050', 19.0596, 72.8295], ['Bandra Kurla Complex', 'Mumbai', '400051', 19.0660, 72.8650], ['Santacruz West', 'Mumbai', '400054', 19.0806, 72.8366], ['Vile Parle East', 'Mumbai', '400057', 19.0990, 72.8490],
  ['Juhu', 'Mumbai', '400049', 19.1075, 72.8263], ['Versova', 'Mumbai', '400061', 19.1310, 72.8160], ['Powai', 'Mumbai', '400076', 19.1176, 72.9060], ['Ghatkopar East', 'Mumbai', '400077', 19.0860, 72.9081],
  ['Kurla West', 'Mumbai', '400070', 19.0726, 72.8845], ['Chembur', 'Mumbai', '400071', 19.0522, 72.9005], ['Sion', 'Mumbai', '400022', 19.0390, 72.8619], ['Matunga', 'Mumbai', '400019', 19.0270, 72.8570],
  ['Dadar West', 'Mumbai', '400028', 19.0178, 72.8378], ['Worli', 'Mumbai', '400018', 19.0176, 72.8175], ['Lower Parel', 'Mumbai', '400013', 18.9953, 72.8302], ['Colaba', 'Mumbai', '400005', 18.9067, 72.8147],
  ['Churchgate', 'Mumbai', '400020', 18.9322, 72.8264], ['Fort', 'Mumbai', '400001', 18.9345, 72.8355], ['Mulund West', 'Mumbai', '400080', 19.1726, 72.9425], ['Mira Road', 'Thane', '401107', 19.2813, 72.8686],
  ['Thane West', 'Thane', '400601', 19.2183, 72.9781], ['Vashi', 'Navi Mumbai', '400703', 19.0771, 72.9986], ['Nerul', 'Navi Mumbai', '400706', 19.0330, 73.0297], ['Kharghar', 'Navi Mumbai', '410210', 19.0473, 73.0699]
].map(([name, city, pin, lat, lng]) => ({ name, city, pin, lat, lng }));
let LMAP = null, LOC = null;
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  return new Promise((ok, bad) => {
    if (!$('link[data-leaflet]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="assets/leaflet/leaflet.css" data-leaflet>');
    const s = document.createElement('script'); s.src = 'assets/leaflet/leaflet.js'; s.onload = ok; s.onerror = bad; document.head.appendChild(s);
  });
}
const nearestPlace = (lat, lng) => PLACES.reduce((b, p) => { const d = (p.lat - lat) ** 2 + (p.lng - lng) ** 2; return d < b.d ? { p, d } : b; }, { p: PLACES[0], d: 1e9 }).p;
function setLoc(o) {
  LOC = o; const n = $('#locname'), l = $('#locline'); if (!n) return;
  n.textContent = o.name; l.textContent = [o.area, o.city, o.pin].filter(Boolean).join(', ');
}
let revT = 0;
function locFromCenter() {
  const c = LMAP.getCenter(), p = nearestPlace(c.lat, c.lng);
  setLoc({ name: p.name, area: '', city: p.city, pin: p.pin, lat: c.lat, lng: c.lng });
  clearTimeout(revT);
  revT = setTimeout(() => {
    if (!navigator.onLine) return;
    fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${c.lat}&lon=${c.lng}&zoom=17&addressdetails=1`, { headers: { Accept: 'application/json' } }).then(r => r.json()).then(j => {
      const ad = j.address || {}; if (!LMAP || LMAP.getCenter().distanceTo(c) > 30) return;
      setLoc({ name: ad.road || ad.neighbourhood || ad.suburb || p.name, area: ad.suburb || ad.neighbourhood || '', city: ad.city || ad.town || ad.state_district || p.city, pin: ad.postcode || p.pin, lat: c.lat, lng: c.lng });
    }).catch(() => { });
  }, 700);
}
function locationScreen() {
  return {
    title: 'Select location', nav: false, cartbar: false, statusTop: true,
    html: hdr('Add new location') + `<div class="loc">
      <div class="loc-search"><label class="cg2-search">${ic('search', 18)}<input id="locq" type="search" placeholder="Search area, street or landmark" autocomplete="off" aria-label="Search location"></label><div class="loc-sugg" id="locsugg" hidden></div></div>
      <div class="loc-mapwrap"><div id="locmap" class="loc-map"></div><div class="loc-pin" aria-hidden="true"><span>Your order will be delivered here</span><i></i></div>
        <button class="loc-gps" data-act="locgps">${ic('info', 16)} Use current location</button></div>
      <div class="loc-card"><div class="loc-now"><span class="dd-oic">📍</span><span><b id="locname">Goregaon East</b><small id="locline">Mumbai, 400063</small></span></div>
        <form id="locform" novalidate>
          <input id="lflat" class="pm-in" placeholder="House / Flat / Floor no. *" autocomplete="address-line1">
          <input id="lland" class="pm-in" placeholder="Landmark (optional)">
          <div class="pm-2"><input id="lname" class="pm-in" placeholder="Receiver’s name" autocomplete="name"><input id="lphone" class="pm-in" placeholder="Phone (10 digits)" inputmode="numeric" maxlength="10" autocomplete="tel-national"></div>
          <div class="loc-tags">${J(['Home', 'Work', 'Other'].map((t, i) => `<button type="button" class="chip${i === 2 ? ' on' : ''}" data-act="loctag" data-v="${t}">${t === 'Home' ? '🏠' : t === 'Work' ? '💼' : '📍'} ${t}</button>`))}</div>
          <div class="loc-other show" id="lother"><input id="lcustom" class="pm-in" placeholder="Save address as (e.g. Parents, Farmhouse)" maxlength="24" autocomplete="off" aria-label="Address name">
            <div class="loc-sugg2">${J(ADDR_NAMES.map(([n, e]) => `<button type="button" class="chip" data-act="locname" data-v="${esc(n)}">${e} ${esc(n)}</button>`))}</div></div>
          <label class="loc-save"><input type="checkbox" id="lsave" checked> Save this address for future orders</label>
          <p class="pm-err" id="locerr" hidden></p>
          <button class="btn block" type="submit">Deliver here</button></form></div></div>`,
    after: initLocation
  };
}
function initLocation() {
  const start = (S.addr === -1 && S.tmpAddr) ? S.tmpAddr : null, c0 = start && start.lat ? [start.lat, start.lng] : [19.1663, 72.8526];
  setLoc({ ...nearestPlace(c0[0], c0[1]), area: '', lat: c0[0], lng: c0[1] });
  loadLeaflet().then(() => {
    if (!$('#locmap')) return;
    LMAP = L.map('locmap', { zoomControl: false, attributionControl: true }).setView(c0, 16);
    // Tile providers in order; switch to the next if one keeps failing (blocked network, usage limits).
    const TILES = [
      ['https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { subdomains: 'abcd', maxZoom: 20, attribution: '© OpenStreetMap © CARTO' }],
      ['https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }],
      ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: '© Esri' }]
    ];
    const useTiles = i => {
      if (i >= TILES.length) { $('#locmap').classList.add('offline'); return; }
      let ok = 0, bad = 0;
      const layer = L.tileLayer(TILES[i][0], TILES[i][1]).addTo(LMAP);
      layer.on('tileload', () => { ok++; });
      layer.on('tileerror', () => { if (++bad >= 3 && !ok) { LMAP.removeLayer(layer); useTiles(i + 1); } });
    };
    useTiles(0);
    setTimeout(() => LMAP && LMAP.invalidateSize(), 250);
    LMAP.on('moveend', locFromCenter);
  }).catch(() => { $('#locmap').classList.add('offline'); });
  const q = $('#locq'), box = $('#locsugg'); let t = 0;
  const show = list => { box.hidden = !list.length; box.innerHTML = J(list.map((p, i) => `<button class="loc-opt" data-i="${i}"><span>📍</span><span><b>${esc(p.name)}</b><small>${esc([p.area, p.city, p.pin].filter(Boolean).join(', '))}</small></span></button>`)); box._list = list; };
  q.addEventListener('input', () => {
    const v = q.value.trim().toLowerCase(); clearTimeout(t);
    if (!v) return show([]);
    const local = PLACES.filter(p => (p.name + ' ' + p.city + ' ' + p.pin).toLowerCase().includes(v)).slice(0, 5);
    show(local);
    t = setTimeout(() => {
      if (!navigator.onLine) return;
      fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&limit=5&addressdetails=1&q=${encodeURIComponent(q.value.trim())}`, { headers: { Accept: 'application/json' } }).then(r => r.json()).then(js => {
        if (q.value.trim().toLowerCase() !== v) return;
        const net = js.map(j => { const ad = j.address || {}; return { name: j.name || (j.display_name || '').split(',')[0], area: ad.suburb || ad.neighbourhood || '', city: ad.city || ad.town || ad.state_district || ad.state || '', pin: ad.postcode || '', lat: +j.lat, lng: +j.lon }; });
        show([...local, ...net.filter(n => !local.some(l => l.name === n.name))].slice(0, 7));
      }).catch(() => { });
    }, 500);
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('.loc-opt'); if (!b) return; const p = box._list[+b.dataset.i];
    q.value = p.name; show([]); setLoc(p); if (LMAP) { LMAP.off('moveend', locFromCenter); LMAP.setView([p.lat, p.lng], 16); setTimeout(() => LMAP && LMAP.on('moveend', locFromCenter), 400); }
  });
  $('#locform').addEventListener('submit', e => {
    e.preventDefault();
    const flat = $('#lflat').value.trim(), phone = cardDigits($('#lphone').value), err = $('#locerr');
    const msg = !LOC ? 'Pick a location on the map' : !flat ? 'Enter your house / flat number' : phone && phone.length !== 10 ? 'Enter a 10-digit phone number' : '';
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    const tag = ($('.loc-tags .chip.on') || {}).dataset?.v || 'Other';
    const custom = ($('#lcustom').value || '').trim(), name = tag === 'Other' ? (custom || LOC.name) : tag;
    const a = { label: name, icon: tag === 'Home' ? '🏠' : tag === 'Work' ? '💼' : addrIcon(custom), flat, street: LOC.name, line: [LOC.area || LOC.name, LOC.city, LOC.pin].filter(Boolean).join(', '), landmark: $('#lland').value.trim(), name: $('#lname').value.trim() || 'You', phone: phone ? '+91 ' + phone : '', note: '', lat: LOC.lat, lng: LOC.lng };
    if ($('#lsave').checked) { S.myAddrs = [...(S.myAddrs || []), a]; S.addr = allAddrs().length - 1; } else { S.tmpAddr = a; S.addr = -1; }
    persist(); const back = LOC_BACK || '/checkout'; LOC_BACK = ''; go(back, true);
  });
}
// Suggested custom names for "Other" addresses, with matching icons
const ADDR_NAMES = [['Parents', '👨‍👩‍👦'], ['Wife', '💑'], ['Husband', '💑'], ['Kids', '🧒'], ['Friend', '🤝'], ['Village', '🏡'], ['Farmhouse', '🌾'], ['2nd Home', '🏘️'], ['Office 2', '🏢'], ['Gym', '🏋️']];
const addrIcon = name => { const n = name.toLowerCase(), hit = ADDR_NAMES.find(([k]) => n.includes(k.toLowerCase())); return hit ? hit[1] : /mom|dad|mummy|papa|aai|baba/.test(n) ? '👨‍👩‍👦' : /home|ghar|house|flat/.test(n) ? '🏠' : /office|work/.test(n) ? '💼' : '📍'; };
const LOC_ACTS = {
  locname: el => { const i = $('#lcustom'); i.value = el.dataset.v; $$('.loc-sugg2 .chip').forEach(c => c.classList.toggle('on', c === el)); },
  loctag: el => { $$('.loc-tags .chip').forEach(c => c.classList.toggle('on', c === el)); const o = $('#lother'); o.classList.toggle('show', el.dataset.v === 'Other'); if (el.dataset.v === 'Other') $('#lcustom').focus(); },
  locgps: () => {
    if (!navigator.geolocation) return toast('Location isn’t available on this device');
    const requestedAt = curPath;
    toast('Finding your location…', '', null, { kind: 'info' });
    navigator.geolocation.getCurrentPosition(p => { if (curPath !== requestedAt) return; dismissToast(); if (LMAP) LMAP.setView([p.coords.latitude, p.coords.longitude], 17); else setLoc({ ...nearestPlace(p.coords.latitude, p.coords.longitude), area: '', lat: p.coords.latitude, lng: p.coords.longitude }); },
      () => { if (curPath === requestedAt) toast('Allow location access, or search for your area', '', null, { kind: 'warn' }); }, { enableHighAccuracy: true, timeout: 8000 });
  }
};

const billOf = () => { const items = Object.entries(S.cart).map(([id, q]) => [PM[id], q]).filter(([p]) => p); const mrp = items.reduce((s, [p, q]) => s + p.mrp * q, 0), tot = cartTotal(), fee = tot >= 199 ? 0 : 25; return { items, mrp, tot, fee, reward: santaDiscount(), pay: orderTotal() }; };
const billHTML = b => `<div class="kv"><span>Item total (MRP)</span><b>${inr(b.mrp)}</b></div><div class="kv"><span>Discount</span><b class="g">− ${inr(b.mrp - b.tot)}</b></div>${b.reward ? `<div class="kv santa-saving"><span>Santa’s gift · ${santaPercent()}% OFF</span><b class="g">− ${inr(b.reward)}</b></div>` : ''}<div class="kv"><span>Delivery fee</span><b>${b.fee ? inr(b.fee) : 'FREE'}</b></div>`;
function cartScreen() {
  const b = billOf(), items = b.items;
  if (!items.length) return { statusTop: true, title: 'Cart', html: hdr('Your Cart') + empty('🛒', 'Your cart is empty', 'Add fresh groceries, cafe favourites and more.', `<button class="btn" data-go="/home">Start shopping</button>`) };
  return {
    statusTop: true, title: 'Cart', cartbar: false, html: hdr('Your Cart', `<button class="va" style="padding-right:10px" data-act="clearcart">Clear</button>`) +
      `<div class="co-h co-items"><h2>Your items</h2></div>
      <div class="rows">${J(items.map(([p, q]) => `<div class="row"><span class="mthumb" data-go="/product/${p.id}">${pimg(p, 120)}</span><span class="mtx" data-go="/product/${p.id}"><b>${esc(p.name)}</b><span>${esc(p.size)}${q > 1 ? ` · ${q} × ${inr(p.price)}` : ''}</span><span class="ci-price"><strong>${inr(p.price * q)}</strong>${p.mrp > p.price ? `<s aria-label="MRP ${inr(p.mrp * q)}">${inr(p.mrp * q)}</s><em>${inr((p.mrp - p.price) * q)} OFF</em>` : ''}</span></span>${cartCtl(p)}</div>`))}</div>
      <div class="sum">${billHTML(b)}<div class="kv"><span><b style="color:var(--tx)">To pay</b></span><b>${inr(b.pay)}</b></div></div>
      ${b.mrp > b.tot ? `<p class="save-note">🎉 You’re saving ${inr(b.mrp - b.tot + b.reward)} on this order</p>` : ''}
      <div class="pad"><button class="btn block" data-go="/checkout">Proceed to checkout · ${inr(b.pay)}</button>${b.fee ? `<p class="note" style="text-align:center">Add ${inr(199 - b.tot)} more for free delivery</p>` : ''}</div>`
  };
}
// Checkout: delivery information, payment method, location preview, bill and Confirm.
function checkoutScreen() {
  const b = billOf();
  if (!b.items.length) return cartScreen();
  const a = curAddr(), m = payOf(), prob = payProblem();
  return {
    statusTop: true, title: 'Checkout', cartbar: false, nav: false, html: hdr('Checkout') + `<div class="ck">
      <section class="ck-sec"><div class="co-h"><h2>Delivery information</h2><button class="co-link" data-act="ckaddr">Change</button></div>
        <div class="ck-card ck-info"><div class="kv"><span>Name</span><b>${esc(a.name || 'You')}</b></div><div class="kv"><span>Phone number</span><b>${esc(a.phone || 'Add phone')}</b></div><div class="kv"><span>Address</span><b>${a.icon || '📍'} ${esc(a.label)}${S.addr === -1 ? ' <em class="ck-tag">One-time</em>' : ''}<small>${esc(a.flat ? a.flat + ', ' : '')}${esc(a.line)}</small></b></div></div></section>
      <section class="ck-sec" id="ck-pay"><div class="co-h"><h2>Pay with</h2></div>
        ${prob ? `<p class="ck-warn">⚠️ ${esc(prob)}</p>` : ''}
        <div class="ck-pays">${J(PAYMENTS.map(x => `<div class="ck-pay${S.pay === x.id ? ' on' : ''}"><button class="dd-opt${S.pay === x.id ? ' on' : ''}" data-act="paychoose" data-id="${x.id}" aria-pressed="${S.pay === x.id}"><span class="dd-oic">${x.icon}</span><span class="dd-otx"><b>${esc(x.label)}</b><small>${esc(S.pay === x.id ? paySummary() : x.id === 'wallet' ? 'Balance ' + inr(S.wallet || 0) : x.id === 'card' && S.card ? S.card.brand + ' •••• ' + S.card.last4 : x.line)}</small></span><i class="co-rad"></i></button>${S.pay === x.id ? payPanel(x) : ''}</div>`))}</div></section>
      <section class="ck-sec"><div class="co-h"><h2>Location</h2><button class="co-link" data-go="/cart/location">Change</button></div>
        <button class="ck-map" data-go="/cart/location" aria-label="Change delivery location">${ckMapSVG()}<span class="ck-pin"><i></i></span><span class="ck-maplabel">${esc(a.line)}</span></button></section>
      <div class="ck-bill"><div class="sum">${billHTML(b)}<div class="kv ck-total"><span>Total amount</span><b>${inr(b.pay)}</b></div></div>
        <button class="btn block ck-go" data-act="checkout">Confirm order · ${inr(b.pay)}</button></div></div>`,
    after: initCheckout
  };
}
// Static street-map preview for the checkout Location card
const ckMapSVG = () => `<svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="360" height="150" fill="#ECEFEA"/><path d="M220 0 C190 50 260 90 240 150 L268 150 C288 90 220 50 250 0Z" fill="#DCEBDD"/><g stroke="#fff" stroke-linecap="round">${J([40, 110, 180, 300].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="150" stroke-width="9"/>`))}${J([30, 80, 125].map(y => `<line x1="0" y1="${y}" x2="360" y2="${y}" stroke-width="${y === 80 ? 14 : 9}"/>`))}</g><path d="M0 110 C 90 90 140 140 360 100" stroke="#fff" stroke-width="16" fill="none"/></svg>`;
/* ---------- ORDER TRACKING: stylised street map, rider moving along the route ---------- */
const RIDERS = [['Ramesh Yadav', 'MH 02 EK 4821', 4.8], ['Sameer Shaikh', 'MH 47 AT 1093', 4.7], ['Vikram Patil', 'MH 03 CJ 7712', 4.9], ['Arjun Nair', 'MH 01 DL 5566', 4.6], ['Imran Khan', 'MH 04 FS 2307', 4.8], ['Rahul Jadhav', 'MH 02 BX 9184', 4.7]];
const riderOf = o => { const r = RIDERS[hashId(String(o.id)) % RIDERS.length]; return { name: r[0], plate: r[1], rating: r[2], phone: '+91 98' + String(10000000 + (hashId(r[0]) % 89999999)).slice(0, 8) }; };
// Seeded variation: a different street route per order, stable across reloads.
const trackingRandom = o => { let seed = o.trackingSeed ?? hashId(String(o.id) + o.at); return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; };
const routeOf = o => { const rand = trackingRandom(o), xs = [48, 104, 158, 210, 262, 318, 372], ys = [96,150,206,262,318,380,430,492]; let x = 4 + Math.floor(rand()*3), y = 7; const pts = [[xs[x],ys[y]]]; while(y > 0) { y -= 1 + Math.floor(rand()*Math.min(2,y)); pts.push([xs[x],ys[y]]); const nx = Math.max(0,Math.min(6,x+(rand()>.5?1:-1)*(1+Math.floor(rand()*2)))); if(nx!==x){x=nx;pts.push([xs[x],ys[y]]);} } return pts; };
const timingOf = o => { const r = trackingRandom(o); return { pack: 1 + r()*1.5, depart: 3 + r()*2, duration: 16 + Math.floor(r()*9), phase: r()*Math.PI*2 }; };
// Per-order demo timeline: confirmed, packed, en route, delivered.
function trackState(o) {
  if (o.cancelledAt) return { m: 0, step: -1, prog: 0, eta: 0, done: true, cancelled: true };
  const m = Math.max(0,(Date.now() - o.at) / 60000), t = timingOf(o);
  const step = m < t.pack ? 0 : m < t.depart ? 1 : m < t.duration ? 2 : 3;
  const linear = Math.max(0,Math.min(1,(m-t.depart)/(t.duration-t.depart)));
  // Small, continuous speed changes model traffic without moving backwards.
  const prog = linear + .035 * Math.sin(linear * Math.PI * 4 + t.phase) * Math.sin(linear*Math.PI);
  return { m, step, prog: Math.max(0,Math.min(1,prog)), eta: step===3 ? 0 : Math.max(1,Math.ceil(t.duration-m)), done: step===3 };
}
const canCancelOrder = o => !!o && !o.cancelledAt && trackState(o).step === 0;
const TSTEPS = [['Placed', '🧾'], ['Packed', '📦'], ['On the way', '🛵'], ['Delivered', '✅']];
function mapSVG(o, mini) {
  const pts = routeOf(o), d = 'M' + pts.map(p => p.join(' ')).join(' L'), [sx, sy] = pts[0], [ex, ey] = pts[pts.length - 1];
  const v = [48, 104, 158, 210, 262, 318, 372], h = [-10, 40, 96, 150, 206, 262, 318, 380, 430, 492, 548, 604, 660, 716, 772, 830];
  return `<svg class="tmap${mini ? ' mini' : ''}" viewBox="${mini ? '0 160 400 140' : '0 -40 400 880'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-oid="${o.id}">
    <rect y="-80" width="400" height="1000" fill="#ECEFEA"/>
    <path d="M250 0 C 210 120 330 210 300 330 S 170 470 220 560 L 250 560 C 205 470 330 380 330 330 C 360 200 245 120 285 0Z" fill="#DCEBDD"/>
    <rect x="20" y="420" width="70" height="110" rx="14" fill="#D6E8D4"/><rect x="340" y="40" width="50" height="80" rx="12" fill="#D6E8D4"/>
    <g stroke="#fff" stroke-linecap="round">${J(v.map(x => `<line x1="${x}" y1="-80" x2="${x}" y2="920" stroke-width="${x === 262 ? 14 : 9}"/>`))}${J(h.map(y => `<line x1="0" y1="${y}" x2="400" y2="${y}" stroke-width="${y === 318 ? 14 : 9}"/>`))}</g>
    <path d="M0 60 C 120 40 160 120 400 90" stroke="#fff" stroke-width="18" fill="none"/>
    <path d="${d}" fill="none" stroke="#0B6B3D" stroke-width="${mini ? 9 : 7}" stroke-linejoin="round" stroke-linecap="round" class="troute"/>
    <path d="${d}" fill="none" stroke="#CFE3D6" stroke-width="${mini ? 9 : 7}" stroke-linejoin="round" stroke-linecap="round" class="tdone" stroke-dasharray="0 9999"/>
    <g transform="translate(${sx} ${sy})"><circle r="15" fill="#fff" stroke="#0B6B3D" stroke-width="3"/><text y="5" text-anchor="middle" font-size="14">🛒</text></g>
    <g transform="translate(${ex} ${ey})"><path d="M0 18 L-7 6 A14 14 0 1 1 7 6Z" transform="translate(0 -22)" fill="#0B6B3D"/><circle cy="-30" r="12" fill="#fff"/><text y="-25" text-anchor="middle" font-size="13">${esc((o.addrIcon) || '🏠')}</text></g>
    <g class="trider"><circle r="17" fill="#0B6B3D" stroke="#fff" stroke-width="3"/><text y="6" text-anchor="middle" font-size="17">🛵</text>
      ${mini ? '' : `<g class="teta" transform="translate(0 -34)"><rect x="-34" y="-15" width="68" height="26" rx="13" fill="#0B6B3D"/><text y="3" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" class="tetat"></text></g>`}</g>
  </svg>`;
}
// Place riders and progress on every map currently in the page
function placeRiders() {
  $$('svg.tmap').forEach(svg => {
    const o = S.orders.find(x => String(x.id) === svg.dataset.oid); if (!o) return;
    const st = trackState(o), route = $('.troute', svg), done = $('.tdone', svg), L = route.getTotalLength(), at = L * st.prog, p = route.getPointAtLength(at);
    $('.trider', svg).style.display = st.cancelled ? 'none' : '';
    $('.trider', svg).setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
    done.setAttribute('stroke-dasharray', `${at.toFixed(1)} 9999`);
    if (svg.classList.contains('mini')) { const r = svg.getBoundingClientRect(), hh = r.width ? 400 * r.height / r.width : 140; svg.setAttribute('viewBox', `0 ${(p.y - hh / 2).toFixed(1)} 400 ${hh.toFixed(1)}`); }
    const eg = $('.teta', svg); if (eg) eg.style.display = st.done ? 'none' : '';
    const t = $('.tetat', svg); if (t) t.textContent = st.done ? 'Delivered' : st.step < 2 ? (st.step ? 'Packing' : 'Preparing') : `${st.eta} mins`;
  });
}
let trackTimer = 0, trackFrame = 0;
function stopTrack() { clearInterval(trackTimer); cancelAnimationFrame(trackFrame); trackTimer = trackFrame = 0; }
function startTrack(path, onTick) { stopTrack(); const frame = () => { if(curPath !== path) return stopTrack(); if(!document.hidden) placeRiders(); if(!REDUCED) trackFrame=requestAnimationFrame(frame); }; frame(); trackTimer=setInterval(()=>{ if(curPath!==path)return stopTrack(); if(REDUCED)placeRiders(); onTick && onTick(); $$('.oc2').forEach((el,i)=>{ const badge=$('.ostat',el); if(badge && S.orders[i]){const [cls,label]=orderStatus(S.orders[i]);badge.className='ostat '+cls;badge.textContent=label;} }); },1000); }
const orderStatus = o => { const st = trackState(o); if (st.cancelled) return ['cancelled', 'Cancelled']; return st.done ? ['done', 'Delivered'] : ['live', st.step < 2 ? TSTEPS[st.step][0] : `Arriving in ${st.eta} min`]; };
function ordersScreen() {
  if (!S.orders.length) return { tab: 'orders', statusTop: true, title: 'My Orders', html: hdr('My Orders', '', true) + empty('📦', 'No orders yet', 'When you place an order, you can track it and reorder from here.', `<button class="btn" data-go="/home">Start shopping</button>`) };
  return {
    tab: 'orders', statusTop: true, title: 'My Orders', html: hdr('My Orders', '', true) + `<div class="olist">${J(S.orders.map(o => {
      const [cls, label] = orderStatus(o), lines = (o.lines || []).filter(([id]) => PM[id]), st = trackState(o);
      const first = lines[0] ? PM[lines[0][0]].name : '', more = lines.length - 1;
      return `<article class="oc2">
        <div class="oc2-top"><div><b>Order #${o.id}</b><small>${new Date(o.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}${o.addrLabel ? ` · ${esc(o.addrLabel)}` : ''}</small></div><span class="ostat ${cls}">${label}</span></div>
        <button class="oc2-map" data-go="/orders/${o.id}/track" aria-label="${st.cancelled ? 'View cancelled order' : st.done ? 'View delivery route' : 'Track order'} #${o.id}">${mapSVG(o, true)}<span class="oc2-mapcta">${st.cancelled ? 'View order' : st.done ? 'View route' : 'Track live'} ${ic('chev', 14)}</span></button>
        <div class="oc2-items">${lines.length ? `<div class="oc2-thumbs">${J(lines.slice(0, 4).map(([id]) => `<button type="button" class="mthumb" data-act="tkdetails" data-id="${o.id}" aria-label="View all ${lines.length} products in order #${o.id}, including ${esc(PM[id].name)}">${pimg(PM[id], 120)}</button>`))}${lines.length > 4 ? `<button type="button" class="omore" data-act="tkdetails" data-id="${o.id}" aria-label="View all ${lines.length} products in order #${o.id}">+${lines.length - 4}</button>` : ''}</div>` : ''}
          <div class="oc2-sum"><b>${inr(o.total)}</b><small>${esc(first)}${more > 0 ? ` & ${more} more` : ''}</small></div></div>
        <div class="oc2-acts">${st.done ? '' : `<button class="btn sm" data-go="/orders/${o.id}/track">Track order</button>`}${lines.length ? `<button class="btn sm ghost" data-act="reorder" data-id="${o.id}">Reorder</button>` : ''}</div></article>`;
    }))}</div>`,
    after: () => startTrack('/orders')
  };
}
function trackScreen(id) {
  const o = S.orders.find(x => String(x.id) === String(id));
  if (!o) return { title: 'Order', statusTop: true, html: hdr('Track order') + empty('📦', 'Order not found', 'This order is no longer available.', `<button class="btn" data-go="/orders">My Orders</button>`) };
  const r = riderOf(o), st = trackState(o), a = { label: o.addrLabel || curAddr().label };
  const steps = () => { const s = trackState(o); if (s.cancelled) return '<div class="tk-cancelled-title">Order cancelled</div>'; return J(TSTEPS.map(([t, e], i) => `<span class="tk-step${i <= s.step ? ' on' : ''}${i === s.step ? ' cur' : ''}"><i>${e}</i><small>${t}</small></span>`)); };
  const etaBar = () => { const s = trackState(o); if (s.cancelled) return `<span>Cancelled before packing</span><b>${o.walletRefund ? 'Wallet refunded' : 'Cancelled'}</b>`; return s.done ? `<span>Delivered</span><b>${new Date(o.at + timingOf(o).duration * 60000).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</b>` : s.step < 2 ? `<span>${s.step ? 'Packing your order' : 'Order confirmed'} · rider assigned</span><b>${s.eta} mins</b>` : `<span>Rider will arrive in</span><b>${s.eta} mins</b>`; };
  return {
    title: `Track order #${o.id}`, nav: false, cartbar: false, immersive: true, topless: true,
    html: `<div class="tk">${mapSVG(o, false)}
      <div class="tk-top">${statusTopHTML()}<div class="tk-bar"><button class="bkb" data-act="back" aria-label="Back">${ic('larrow', 20)}</button>
        <button class="tk-addr" data-act="tkaddr" data-id="${o.id}">📍 <b>${esc(a.label)}</b> ${ic('chev', 14)}</button>
        <button class="bkb tk-loc" data-act="tkrecenter" aria-label="Recenter map">◎</button></div></div>
      <section class="tk-sheet">
        <div class="tk-steps" id="tksteps">${steps()}</div>
        ${!st.cancelled ? `<div class="tk-rider"><span class="tk-av">${esc(r.name.split(' ').map(w => w[0]).join(''))}</span><span class="tk-rt"><small>YOUR RIDER</small><b>${esc(r.name)}</b><span>${esc(r.plate)}</span></span><span class="tk-rate">★ ${r.rating}</span></div>
        <div class="tk-row"><a class="tk-call" href="tel:${r.phone.replace(/\s/g, '')}" aria-label="Call ${esc(r.name)}">📞</a><button class="tk-chat" data-act="tkchat" data-id="${o.id}">Chat with ${esc(r.name.split(' ')[0])}</button></div>` : ''}
        <div class="tk-eta${st.done ? ' done' : ''}" id="tketa">${etaBar()}</div>
        <button class="tk-det" data-act="tkdetails" data-id="${o.id}" aria-label="View all items in order #${o.id}"><span class="tk-det-icon">${ic('bag', 22)}</span><span class="tk-det-label"><b>View order items</b><small>Order #${o.id} · ${o.items} item${o.items === 1 ? '' : 's'} · ${inr(o.total)}</small></span>${ic('chev', 18)}</button>
        ${!st.cancelled ? `<div class="tk-cancel-area"><button class="tk-cancel" id="tkcancel" data-act="tkcancel" data-id="${o.id}" aria-describedby="tkcancel-note" ${canCancelOrder(o) ? '' : 'disabled'}>${ic('close', 16)} Cancel order</button><small id="tkcancel-note">${canCancelOrder(o) ? 'You can cancel until this order is packed.' : 'Cancellation is unavailable once your order is packed.'}</small></div>` : ''}
      </section></div>`,
    after: () => startTrack(curPath, () => { const s = $('#tksteps'), e = $('#tketa'); const cancel = $('#tkcancel'), note = $('#tkcancel-note'); if (cancel) cancel.disabled = !canCancelOrder(o); if (note) note.textContent = canCancelOrder(o) ? 'You can cancel until this order is packed.' : 'Cancellation is unavailable once your order is packed.'; if (s) s.innerHTML = steps(); if (e) { e.innerHTML = etaBar(); e.classList.toggle('done', trackState(o).done); } })
  };
}
const TK_CHAT = {};
const TK_ACTS = {
  tkcancel: el => {
    const order = S.orders.find(o => String(o.id) === el.dataset.id);
    if (!canCancelOrder(order)) return toast('This order can no longer be cancelled.');
    confirmDlg('Cancel this order?', 'Your order will be cancelled. You can reorder its items later.', 'Cancel order', () => {
      // Packing may finish while the confirmation is open: check the cutoff again.
      if (!canCancelOrder(order)) { rerender(); return toast('Your order is already packed and cannot be cancelled.'); }
      order.cancelledAt = Date.now();
      if (order.payMethod === 'wallet' || (!order.payMethod && (order.pay || '').startsWith('Wallet'))) {
        walletRecord(order.total, { id: 'refund-' + order.id + '-' + order.at, type: 'refund', title: 'Refund · Order #' + order.id, method: 'Wallet' });
        order.walletRefund = order.total;
      }
      persist(); rerender(); toast('Order cancelled');
    }, 'Keep order');
  },
  tkaddr: el => { const o = S.orders.find(x => String(x.id) === el.dataset.id); if (!o) return; openSheet({ title: 'Delivery address', render: () => `<div class="co-det"><h4>${esc(o.addrLabel || 'Home')}</h4><p class="muted" style="line-height:1.6;margin-top:8px">${esc(o.addrLine || 'Address details are unavailable for this order.')}</p></div>`, foot: '<button class="btn" data-act="sheetx">Back to order</button>' }); },
  tkrecenter: () => { const m = $('svg.tmap'); if (m) { m.classList.remove('pulse'); void m.getBoundingClientRect(); m.classList.add('pulse'); } placeRiders(); },
  tkdetails: el => {
    const o = S.orders.find(x => String(x.id) === el.dataset.id), lines = (o.lines || []).filter(([id]) => PM[id]);
    openSheet({ title: `Order #${o.id}`, fullscreen: true, render: () => `<div class="rows">${J(lines.map(([id, q]) => `<div class="row"><span class="mthumb">${pimg(PM[id], 120)}</span><span class="mtx"><b>${esc(PM[id].name)}</b><span>${esc(PM[id].size)} · ${q} × ${inr(PM[id].price)}</span></span></div>`))}</div><div class="co-det"><div class="kv"><span>Paid with</span><b>${esc(o.pay || 'Cash on delivery')}</b></div><div class="kv"><span>Deliver to</span><b>${esc(o.addrLabel || 'Home')}</b></div><div class="kv"><span>Santa’s gift</span><b>${o.santaDiscount ? `− ${inr(o.santaDiscount)}` : '—'}</b></div><div class="kv"><span>Total</span><b>${inr(o.total)}</b></div></div>` });
  },
  tkchat: el => {
    const o = S.orders.find(x => String(x.id) === el.dataset.id), r = riderOf(o), log = TK_CHAT[o.id] = TK_CHAT[o.id] || [['r', `Hi! I’m ${r.name.split(' ')[0]}, I’ll be delivering your FirstClub order.`]];
    const draw = () => `<div class="tk-msgs" id="tkmsgs">${J(log.map(([w, t]) => `<p class="tk-msg ${w}">${esc(t)}</p>`))}</div><div class="tk-quick">${J(['Please call when you arrive', 'Leave at the door', 'I’m on my way down'].map(q => `<button class="chip" data-act="tksend" data-id="${o.id}" data-t="${esc(q)}">${esc(q)}</button>`))}</div><div class="pm-row"><input id="tkin" class="pm-in" placeholder="Type a message" autocomplete="off"><button class="btn sm" data-act="tksend" data-id="${o.id}">Send</button></div>`;
    openSheet({ title: `Chat with ${r.name}`, render: draw });
    const i = $('#tkin'); if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter') ACT.tksend({ dataset: { id: String(o.id) } }); });
  },
  tksend: el => {
    const id = el.dataset.id, t = (el.dataset.t || ($('#tkin') || {}).value || '').trim(); if (!t) return;
    const log = TK_CHAT[id]; log.push(['u', t]);
    const redraw = () => { const m = $('#tkmsgs'); if (m) { m.innerHTML = J(log.map(([w, x]) => `<p class="tk-msg ${w}">${esc(x)}</p>`)); m.scrollTop = 1e6; } };
    const inp = $('#tkin'); if (inp) inp.value = ''; redraw();
    setTimeout(() => { log.push(['r', /call/i.test(t) ? 'Sure, I’ll call you when I reach.' : /door/i.test(t) ? 'Okay, I’ll leave it at your door 👍' : 'Okay, noted 👍']); redraw(); }, 1200);
  }
};

/* ---------- HOME ---------- */
let homeCat = 'all', heroTimer = 0;
/* Figma status bar (white icons) */
const statusHTML = () => `<div class="fstatus" aria-hidden="true"><span data-clock>${clockText()}</span><span class="fs-ic"><img src="${FIG}ic-signal.svg" alt=""><img src="${FIG}ic-wifi.svg" alt=""><img src="${FIG}ic-battery.svg" alt="" class="bat"></span></div>`;
/* Light search field (Categories, Cafe, compact Home header) */
const pillSearch = ph => `<div class="hm-search" role="search"><button class="cg2-search" data-go="/discover/search" aria-label="${esc(ph)}">${ic('search', 18)}<span>${esc(ph)}</span></button></div>`;
const lightSearch = (ph = 'Search products, brands and categories') => `<div class="fsearch light" role="search"><button class="fs-field" data-go="/discover/search" aria-label="${esc(ph)}"><img src="${FIG}ic-search-grey.svg" alt=""><span>${esc(ph)}</span></button><img class="fs-div" src="${FIG}ic-search-divider-grey.svg" alt=""><button class="fs-mic" data-act="voicego" aria-label="Voice search"><img src="${FIG}ic-mic-grey.svg" alt=""></button></div>`;
const HLAB = { 'fruits-veg': 'Fruits', 'coffee-tea': 'Coffee' };
const homeCats = () => [HOME_CATS[0], ...CATEGORIES.map(c => ({ id: c.id, label: HLAB[c.id] || c.short, name: c.name, icon: c.img, match: c.match }))];
const catChips = () => `<div class="h-cats" role="tablist" aria-label="Categories"><div class="h-cats-row">${J(homeCats().map(c => `<button class="h-cat${homeCat === c.id ? ' on' : ''}" role="tab" aria-selected="${homeCat === c.id}" data-act="hcat" data-v="${c.id}"><span class="hc-t"><img src="${c.icon}" alt="" aria-hidden="true"></span><span>${c.label}</span></button>`))}</div></div>`;
const fsecH = (t, path) => `<div class="f-sech"><h2>${esc(t)}</h2>${path ? `<button data-go="${path}">View All</button>` : ''}</div>`;

function homeHeader() {
  const a = curAddr();
  return `<div class="h-head"><button class="h-loc" data-act="locsheet" aria-label="Delivery address: ${esc(a.label)}, ${esc(a.line)}. Change"><small>Deliver To</small>
      <span class="h-addr"><img src="${FIG}ic-location.svg" alt=""><b>${esc(a.label)} -</b><span>${esc(a.line)}</span><img src="${FIG}ic-caret-down.svg" alt="" class="car"></span></button>
    <button class="h-chip" data-act="wallet" aria-label="Wallet balance ${inr(S.wallet || 0)}"><img src="${FIG}wallet.png" alt=""><span>${inr(S.wallet || 0)}</span></button>
    <button class="h-av" data-go="/profile" aria-label="Profile">${userAv('', true)}</button></div>
    ${searchGlass()}`;
}
function heroSlide(h, i) {
  return `<div class="h-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${HOME_HERO.length}: ${esc(h.title.join(' '))}">
    <div class="h-txt" data-go="${h.go}"><span class="h-pill">${esc(h.pill)}</span><h2>${h.title.map(esc).join('<br>')}</h2><p>${esc(h.sub)}</p>
      <button class="h-cta" data-go="${h.go}">${esc(h.cta)}<img src="${FIG}ic-arrow-right.svg" alt=""></button></div>
    ${h.art ? `<img class="h-art${h.id === 'cafe' ? ' cup' : h.id === 'christmas' ? ' xmas' : ''}" src="${h.art}" alt="" aria-hidden="true" ${i ? 'loading="lazy"' : ''}>` : ''}</div>`;
}

/* ---------- Home sections: 12 cards in the row, 24 on "View All", real product photos only ---------- */
const HOME_ROW = 12, HOME_ALL = 24;
const photoOf = p => p && (p.cutout || p.img) || '';
const hasPhoto = p => { const s = photoOf(p); return !!s && !/\/fl-/.test(s); };
const offPct = p => p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
// Rank, drop products without a real photo, and never show the same photo twice in one section
function uniqPhotos(list, n = HOME_ALL) {
  const seen = new Set(), ids = new Set(), out = [];
  for (const p of list) { if (!p || ids.has(p.id) || !hasPhoto(p) || !p.stock) continue; const k = photoOf(p); if (seen.has(k)) continue; seen.add(k); ids.add(p.id); out.push(p); if (out.length >= n) break; }
  return out;
}
const ESSENTIAL = /milk|egg|bread|atta|dal|rice|butter|paneer|curd|dahi|banana|tomato|onion|potato|oil|sugar|salt|tea|coffee|chai|apple|turmeric|ghee|biscuit|cookie|noodle|maggi/i;
const AGO = ['Bought 2 days ago', 'Bought 3 days ago', 'Bought last week', 'Bought 2 weeks ago', 'Bought last month'];
function homeSecItems(id) {
  const all = PRODUCTS.filter(hasPhoto), byTrend = [...all].sort((a, b) => b.trend - a.trend);
  const aff = p => (S.aff[p.cat] || 0) * 40 + p.trend / 10;
  const ordered = new Set(S.orders.flatMap(o => (o.lines || []).map(l => l[0])));
  let list, tag;
  if (id === 'bestsellers') { list = byTrend; tag = (p, i) => i % 3 === 1 ? 'Top Rated' : 'Bestseller'; }
  else if (id === 'popular') { const g = p => p.cat === 'Cafe' ? 0 : /Fruits & Veg/.test(p.cat) ? 1 : /Snack|Bever|Packaged/.test(p.cat) ? 2 : 3; const b = [0, 1, 2, 3].map(k => byTrend.filter(p => g(p) === k)); list = []; for (let i = 0; i < 40; i++) b.forEach(x => x[i] && list.push(x[i]));
    tag = p => p.cat === 'Cafe' ? 'Cafe Pick' : /Fruits & Veg/.test(p.cat) ? 'Fresh Today' : /Snack|Bever|Packaged/.test(p.cat) ? 'Snack Pick' : 'Popular'; }
  else if (id === 'buy-again') { list = [...all].sort((a, b) => (ordered.has(b.id) - ordered.has(a.id)) || (ESSENTIAL.test(b.name) - ESSENTIAL.test(a.name)) || (a.cat === 'Cafe') - (b.cat === 'Cafe') || b.trend - a.trend); tag = p => AGO[hashId(p.id) % AGO.length]; }
  else if (id === 'recommended') { list = [...all].sort((a, b) => aff(b) - aff(a) || hashId(a.id) % 97 - hashId(b.id) % 97); tag = p => p.cat === 'Cafe' ? 'Cafe Pick' : (CATEGORIES.find(c => c.match(p)) || {}).short || 'For You'; }
  else if (id === 'deals') { list = [...all].sort((a, b) => offPct(b) - offPct(a) || (b.mrp - b.price) - (a.mrp - a.price)); tag = p => offPct(p) >= 25 ? 'Mega Deal' : offPct(p) >= 15 ? 'Hot Deal' : 'Deal'; }
  else return [];
  return uniqPhotos(list).map((p, i) => [p, tag(p, i)]);
}
function homeBody() {
  if (homeCat !== 'all') {
    const c = homeCats().find(x => x.id === homeCat); if (!c) { homeCat = 'all'; return homeBody(); } const ps = PRODUCTS.filter(c.match);
    return `<section class="f-sec">${fsecH(c.name || c.label, '/categories/' + c.id)}${ps.length ? `<div class="grid2 f-grid">${J(ps.map(p => pcard(p)))}</div>` : empty('🧺', 'Nothing here yet', 'Try another category.')}</section>`;
  }
  const sec = s => `<section class="f-sec">${fsecH(s.title, '/home/section/' + s.id)}<div class="hs f-row">${J(homeSecItems(s.id).slice(0, HOME_ROW).map(([p, tag]) => pcard(p, { tag, variant: s.variant })))}</div></section>`;
  const quality = `<section class="f-quality" aria-labelledby="quality-promise-title"><div class="fq-in">
    <h3 id="quality-promise-title">Quality matters.</h3><p>Thoughtfully chosen products for your everyday needs.</p>
    <ul class="fq-row"><li><img src="${FIG}ic-shield.svg" alt=""><span>Quality<br>standards</span></li><li><img src="${FIG}ic-leaf.svg" alt=""><span>Product<br>selection</span></li><li><img src="${FIG}ic-check-circle.svg" alt=""><span>Careful<br>sourcing</span></li></ul>
    <button class="fq-cta" data-go="/quality">Our Quality Promise${ic('arrow', 18)}</button></div></section>`;
  const [a, b, c, ...rest] = HOME_SECTIONS;
  return pickedForYou() + sec(a) + productOfferBanners('home') + sec(b) + sec(c) + quality + J(rest.map(sec)) + `<p class="hint" style="text-align:center;padding:24px 16px 0">Prices include all taxes · Free delivery above ₹199</p>`;
}
/* ---------- HOME TOP: Christmas video, glass search, offer stories, banner carousel, Santa fly-by ---------- */
const PA = 'assets/products/';
// Offer stories (tap a ring → full-screen story). kind 'video' plays a clip behind the post; 'motion' is an animated banner post.
const HOME_STORIES = [
  { id: 'xmas', label: 'Christmas', icon: PA + 'xmas-treats.webp', posts: [
    { kind: 'video', video: 'assets/christmas-hero.mp4', poster: 'assets/christmas-hero.jpg', pill: 'CHRISTMAS TREATS', title: ['Merry', 'Christmas!'], sub: 'Plum cakes, cookies & festive bakes delivered in 12 mins.', offer: 'Up to 30% off', art: PA + 'xmas-treats.webp', cta: 'Shop Christmas', go: '/discover/campaign/christmas', items: ['cookies', 'hot-choc', 'choc-pastry'] },
    { kind: 'motion', theme: 'red', pill: 'USE CODE XMAS30', title: ['Festive', 'bakes'], sub: 'Fresh from our bakery, every morning.', offer: 'Buy 2, get 1 free', art: PA + 'cookies.webp', cta: 'Shop bakes', go: '/categories/bakery', items: ['cookies', 'butter-cookies', 'croissant'] } ] },
  { id: 'fresh', label: 'Fresh deals', icon: PA + 'fig-red-apples.webp', posts: [
    { kind: 'motion', theme: 'green', pill: 'FRESH PICKS', title: ['Fresh fruits,', 'better prices'], sub: 'Hand-picked and packed fresh every morning.', offer: 'Up to 27% off', art: PA + 'fig-red-apples.webp', cta: 'Shop fresh', go: '/categories/fruits-veg', items: ['strawberries', 'avocado', 'blueberries'] },
    { kind: 'motion', theme: 'lime', pill: 'TODAY ONLY', title: ['Berry', 'bonanza'], sub: 'Strawberries, blueberries & more.', offer: '₹30 off', art: PA + 'strawberries.webp', cta: 'Grab the deal', go: '/categories/fruits-veg', items: ['strawberries', 'blueberries', 'green-apple'] } ] },
  { id: 'cafe', label: 'Cafe 20%', icon: PA + 'fig-cafe-cappuccino.webp', posts: [
    { kind: 'motion', theme: 'brown', pill: 'FIRSTCLUB CAFE', title: ['Fresh brews,', 'in 15 mins'], sub: 'Lattes, cold brews and fresh bakes.', offer: 'Flat 20% off', art: PA + 'fig-cafe-cappuccino.webp', cta: 'Order coffee', go: '/cafe', items: ['cafe-cappuccino', 'cf-caf-latte', 'cafe-cappuccino-croissant'] } ] },
  { id: 'bakes', label: 'Bakes', icon: PA + 'cookies.webp', posts: [
    { kind: 'motion', theme: 'cream', pill: 'BAKED TODAY', title: ['Cookies &', 'pastries'], sub: 'Warm, buttery and baked this morning.', offer: 'From ₹45', art: PA + 'choc-pastry.webp', cta: 'Shop bakery', go: '/categories/bakery', items: ['choc-pastry', 'cookies', 'croissant'] } ] },
  { id: 'gift', label: 'Gifting', icon: PA + 'dryfruit-box.webp', posts: [
    { kind: 'motion', theme: 'gold', pill: 'GIFT HAMPERS', title: ['Gifts they’ll', 'love'], sub: 'Premium dry-fruit boxes for Christmas.', offer: 'Free gift wrap', art: PA + 'dryfruit-box.webp', cta: 'Shop gifts', go: '/discover/offers', items: ['dryfruit-box', 'almonds', 'dark-choc'] } ] },
  { id: 'warm', label: 'Warmers', icon: PA + 'hot-choc.webp', posts: [
    { kind: 'motion', theme: 'red', pill: 'WINTER WARMERS', title: ['Hot cocoa', '& chai'], sub: 'Cosy cups for chilly December evenings.', offer: 'Up to 25% off', art: PA + 'hot-choc.webp', cta: 'Shop warmers', go: '/categories/coffee-tea', items: ['hot-choc', 'masala-chai', 'cf-masala-chai'] } ] },
  { id: 'breakfast', label: 'Breakfast', icon: PA + 'fig-eggs.webp', posts: [
    { kind: 'motion', theme: 'green', pill: 'MORNING ESSENTIALS', title: ['Breakfast', 'sorted'], sub: 'Milk, eggs and bread at your door by 7 am.', offer: 'Free delivery', art: PA + 'fig-eggs.webp', cta: 'Shop breakfast', go: '/categories/dairy', items: ['eggs', 'fresh-milk', 'bread'] } ] }
];
// Banner carousel (7 offers) inside the glass card
const HOME_BANNERS = [
  { pill: 'CHRISTMAS TREATS', title: ['Merry', 'Christmas.'], sub: 'Plum cakes, cookies & festive bakes', cta: 'Up to 30% off', go: '/discover/campaign/christmas', art: PA + 'xmas-treats.webp', tone: 'xmas' },
  { pill: 'FRESH PICKS', title: ['Fresh picks.', 'Better prices.'], sub: 'Fruits & veggies packed this morning', cta: 'Up to 27% off', go: '/categories/fruits-veg', art: PA + 'fig-red-apples.webp', tone: 'fresh' },
  { pill: 'FIRSTCLUB CAFE', title: ['Fresh brews,', 'fast.'], sub: 'Coffee & bakes in 15 mins', cta: 'Flat 20% off', go: '/cafe', art: PA + 'fig-cafe-cappuccino.webp', tone: 'cafe' },
  { pill: 'FESTIVE BAKES', title: ['Baked', 'with love.'], sub: 'Cookies, croissants & pastries', cta: 'Buy 2, get 1', go: '/categories/bakery', art: PA + 'cookies.webp', tone: 'bake' },
  { pill: 'GIFT HAMPERS', title: ['Gifts they’ll', 'love.'], sub: 'Premium dry-fruit boxes', cta: 'Free gift wrap', go: '/discover/offers', art: PA + 'dryfruit-box.webp', tone: 'gift' },
  { pill: 'WINTER WARMERS', title: ['Hot cocoa', '& chai.'], sub: 'Cosy cups for chilly evenings', cta: 'Up to 25% off', go: '/categories/coffee-tea', art: PA + 'hot-choc.webp', tone: 'warm' },
  { pill: 'MORNING ESSENTIALS', title: ['Breakfast,', 'sorted.'], sub: 'Milk, eggs & bread by 7 am', cta: 'Free delivery', go: '/categories/dairy', art: PA + 'fig-eggs.webp', tone: 'fresh' }
];
const BANNER_MS = 5000;
const hsSeen = id => !!(S.storySeen && S.storySeen[id]);
const storyRings = () => `<div class="hs-rings" role="list" aria-label="Offer stories">${J(HOME_STORIES.map(s => `<button class="hs-ring${hsSeen(s.id) ? ' seen' : ''}" role="listitem" data-act="story" data-id="${s.id}" aria-label="${esc(s.label)} story"><span class="hs-rg"><span><img src="${s.icon}" alt="" draggable="false"></span></span><b>${esc(s.label)}</b></button>`))}</div>`;
const bannerCard = (ctl = '') => `<section class="hb glassy" aria-roledescription="carousel" aria-label="Offers">
  <div class="hb-bars">${J(HOME_BANNERS.map((b, i) => `<i data-i="${i}"><em></em></i>`))}</div>
  <div class="hb-track" id="hbtrack">${J(HOME_BANNERS.map((b, i) => `<div class="hb-slide t-${b.tone}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${HOME_BANNERS.length}: ${esc(b.title.join(' '))}" data-go="${b.go}">
    <div class="hb-txt"><small>${esc(b.pill)}</small><h2>${b.title.map(esc).join('<br>')}</h2><p>${esc(b.sub)}</p><span class="hb-cta">${esc(b.cta)} ${ic('arrow', 14)}</span></div>
    <img class="hb-art" src="${b.art}" alt="" aria-hidden="true" draggable="false" ${i ? 'loading="lazy"' : ''}></div>`))}</div>${ctl}</section>`;
const searchGlass = () => `<div class="hm-search glass-search" role="search"><button class="gs-field" data-go="/discover/search" aria-label="Search products, brands and categories">${ic('search', 18)}<span id="gsph">Search “plum cake”</span></button><button class="gs-mic" data-act="voicego" aria-label="Voice search"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button></div>`;
const SLEIGH = `<div class="santa" id="santa" ><button class="santa-fly" data-act="santagift" aria-label="Catch Santa for a surprise discount"><img src="assets/anim/santa-sleigh.webp" alt="" draggable="false"><span class="santa-dust"></span></button></div>`;

let bannerT = 0, bannerI = 0, santaT = 0, santaFirst = 0, phT = 0;
function initHomeTop() {
  const tr = $('#hbtrack'), vid = $('#hvid'); if (!tr) return;
  if (vid) {
    const upd = () => { const b = $('[data-act=hvid]'); if (b) { b.innerHTML = ic(vid.paused ? 'play' : 'pause', 13); b.setAttribute('aria-label', (vid.paused ? 'Play' : 'Pause') + ' background video'); } };
    vid.addEventListener('play', upd); vid.addEventListener('pause', upd);
    if (!REDUCED) vid.play().catch(() => { });
  }
  const bars = $$('.hb-bars i');
  const show = (i, smooth = true) => {
    bannerI = (i + HOME_BANNERS.length) % HOME_BANNERS.length;
    tr.scrollTo({ left: bannerI * tr.clientWidth, behavior: smooth && !REDUCED ? 'smooth' : 'auto' });
    bars.forEach((b, j) => { b.className = j < bannerI ? 'done' : j === bannerI ? 'on' : ''; });
    const on = bars[bannerI]; if (on) { const em = on.firstChild; em.style.animation = 'none'; void em.offsetWidth; em.style.animation = ''; }
  };
  show(0, false);
  let sx = 0;
  tr.addEventListener('scroll', () => { clearTimeout(sx); sx = setTimeout(() => { const i = Math.round(tr.scrollLeft / tr.clientWidth); if (i !== bannerI) show(i); }, 120); }, { passive: true });
  if (!REDUCED) bannerT = setInterval(() => { if (document.hidden || curPath !== '/home' || !$('#hbtrack')) return; show(bannerI + 1); }, BANNER_MS);
  // rotating search hints
  const hints = ['Search “plum cake”', 'Search “hot chocolate”', 'Search “fresh strawberries”', 'Search “gift hampers”', 'Search “cappuccino”'];
  let h = 0; phT = setInterval(() => { const el = $('#gsph'); if (!el) return; h = (h + 1) % hints.length; el.classList.add('out'); setTimeout(() => { el.textContent = hints[h]; el.classList.remove('out'); }, 260); }, 3200);
  // Random visits keep the gift a surprise; reduced motion keeps Santa still.
  if (REDUCED) $('#santa')?.classList.add('resting'); else { santaFirst = setTimeout(santaRide, 2200); const next = () => { santaRide(); santaT=setTimeout(next, 11000 + Math.random()*12000); }; santaT=setTimeout(next,13000); }
}
function stopHomeTop() { stopSantaSound(); clearInterval(bannerT); clearInterval(santaT); clearTimeout(santaFirst); clearInterval(phT); bannerT = santaT = santaFirst = phT = 0; }

function santaRide() {
  const el = $('#santa'); if (!el || el.classList.contains('caught') || document.hidden || curPath !== '/home' || storyOpen) return;
  const top = $('.h-top'); if (!top || $('#screen').scrollTop > top.offsetHeight - 80) return;
  el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  // gifts drop from the sleigh as it passes
  const fly = el.querySelector('.santa-fly'), cols = [['#E53950', '#FFD66B'], ['#1E8E4E', '#FFFFFF'], ['#2B6CD9', '#FFD66B'], ['#C8F169', '#E53950'], ['#FFB020', '#7D1427']];
  [700, 1300, 1900, 2500, 3100].forEach((t, k) => setTimeout(() => {
    if (!el.isConnected) return; const r = fly.getBoundingClientRect(), pr = el.getBoundingClientRect();
    const g = document.createElement('span'); g.className = 'santa-gift'; const [c1, c2] = cols[k % cols.length];
    g.style.cssText = `left:${r.left - pr.left + r.width * .78}px;top:${r.top - pr.top + r.height * .55}px;--c1:${c1};--c2:${c2};--dx:${(k % 2 ? 1 : -1) * (10 + k * 4)}px;--rot:${k % 2 ? 160 : -140}deg`;
    el.appendChild(g); setTimeout(() => g.remove(), 1700);
  }, t));
  santaSound();
}

/* Instrumental Jingle Bells and a spatial sleigh pass, synchronized to the 4.4s flight. */
let AC = null, santaAudio = null;
const audioOn = () => S.santaSound !== false;
document.addEventListener('pointerdown', () => {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { AC = null; } }
  if (AC?.state === 'suspended') AC.resume().catch(() => {});
}, { capture: true, passive: true });
function stopSantaSound() {
  const sound = santaAudio; if (!sound) return;
  santaAudio = null; clearTimeout(sound.cleanup);
  sound.nodes.forEach(node => { try { node.stop(); } catch {} node.disconnect(); });
  sound.graph.forEach(node => node.disconnect());
}
function santaSound() {
  if (!audioOn() || !AC || AC.state !== 'running' || document.hidden || curPath !== '/home') return;
  stopSantaSound();
  const sound = { nodes: [], graph: [], cleanup: 0 }; santaAudio = sound;
  const t0 = AC.currentTime + .03, duration = 4.4;
  const master = AC.createGain(), distance = AC.createBiquadFilter();
  const pan = AC.createStereoPanner ? AC.createStereoPanner() : AC.createGain();
  const limiter = AC.createDynamicsCompressor();
  distance.type = 'lowpass'; distance.Q.value = .5;
  distance.frequency.setValueAtTime(1800, t0); distance.frequency.linearRampToValueAtTime(9000, t0 + 1.9); distance.frequency.linearRampToValueAtTime(1400, t0 + duration);
  master.gain.setValueAtTime(0, t0); master.gain.linearRampToValueAtTime(.12, t0 + .5); master.gain.linearRampToValueAtTime(.55, t0 + 1.85); master.gain.linearRampToValueAtTime(.4, t0 + 2.55); master.gain.linearRampToValueAtTime(.08, t0 + 3.9); master.gain.linearRampToValueAtTime(0, t0 + duration);
  if (pan.pan) { pan.pan.setValueAtTime(.92, t0); pan.pan.linearRampToValueAtTime(0, t0 + 2.05); pan.pan.linearRampToValueAtTime(-.92, t0 + duration); }
  limiter.threshold.value = -12; limiter.knee.value = 12; limiter.ratio.value = 4;
  const reverb = AC.createConvolver(), wet = AC.createGain(), dry = AC.createGain();
  const tailSeconds = 1.15, impulse = AC.createBuffer(2, Math.ceil(AC.sampleRate * tailSeconds), AC.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) {
      const seconds = i / AC.sampleRate;
      samples[i] = seconds < .025 ? 0 : (Math.random() * 2 - 1) * Math.exp(-seconds * 5.5);
    }
  }
  reverb.buffer = impulse; dry.gain.value = .82; wet.gain.value = .28;
  distance.connect(master); master.connect(pan);
  pan.connect(dry); dry.connect(limiter);
  pan.connect(reverb); reverb.connect(wet); wet.connect(limiter); limiter.connect(AC.destination);
  sound.graph.push(distance, master, pan, limiter, reverb, wet, dry);
  const tone = (at, frequency, length, volume, type = 'sine') => {
    const oscillator = AC.createOscillator(), gain = AC.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, at);
    // A slight downward pitch shift reinforces the passing sleigh.
    oscillator.frequency.linearRampToValueAtTime(frequency * .985, at + length);
    gain.gain.setValueAtTime(.0001, at); gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), at + .006); gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    oscillator.connect(gain); gain.connect(distance); oscillator.start(at); oscillator.stop(at + length + .02);
    sound.nodes.push(oscillator); sound.graph.push(gain);
  };
  const bell = (at, frequency, length, volume) => { tone(at, frequency, length, volume); tone(at, frequency * 2.76, length * .52, volume * .15); };
  // A relaxed opening phrase of Jingle Bells; it fades with the flight rather than rushing the full tune.
  const notes = [['E',1],['E',1],['E',2],['E',1],['E',1],['E',2],['E',1],['G',1]];
  const frequencies = { E: 1318.51, G: 1567.98 }, beat = .34;
  let position = 0;
  notes.forEach(([note, beats]) => { bell(t0 + .16 + position * beat, frequencies[note], Math.min(.75, beats * beat + .16), .17); position += beats; });
  // Metallic harness bells and alternating hoof/runner taps accompany the tune.
  for (let i = 0; i < 24; i++) {
    const at = t0 + i * .17;
    bell(at, 3100 + i % 3 * 490, .11, .025);
    bell(at + .04, 4200 + i % 2 * 310, .09, .014);
    tone(at + .055, i % 2 ? 155 : 210, .055, .035, 'triangle');
  }
  // A quiet wind/runner rush gets brighter and louder near the listener.
  const wind = AC.createBufferSource(), buffer = AC.createBuffer(1, Math.ceil(AC.sampleRate * duration), AC.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .15;
  wind.buffer = buffer;
  const windFilter = AC.createBiquadFilter(), windGain = AC.createGain(); windFilter.type = 'bandpass'; windFilter.Q.value = .65;
  windFilter.frequency.setValueAtTime(350, t0); windFilter.frequency.linearRampToValueAtTime(1500, t0 + 2); windFilter.frequency.linearRampToValueAtTime(250, t0 + duration);
  windGain.gain.setValueAtTime(.08, t0); windGain.gain.linearRampToValueAtTime(.45, t0 + 2); windGain.gain.linearRampToValueAtTime(.02, t0 + duration);
  wind.connect(windFilter); windFilter.connect(windGain); windGain.connect(distance); wind.start(t0); wind.stop(t0 + duration);
  sound.nodes.push(wind); sound.graph.push(windFilter, windGain);
  sound.cleanup = setTimeout(() => { if (santaAudio === sound) stopSantaSound(); }, (duration + 1.3) * 1000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopSantaSound(); });

/* Story viewer */
let storyOpen = null, svT = 0;
function openStory(id) {
  const si = HOME_STORIES.findIndex(s => s.id === id); if (si < 0) return;
  stopSantaSound();
  storyOpen = { si, pi: 0, paused: false, t0: 0, left: 0 };
  const el = document.createElement('div'); el.className = 'sv'; el.id = 'sv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  phone.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  const v = $('#hvid'); if (v && !v.paused) { v.dataset.svPaused = '1'; v.pause(); }
  renderStory();
  let x0 = 0, y0 = 0, tDown = 0;
  el.addEventListener('pointerdown', e => { if (e.target.closest('button,a,[data-act],[data-go]')) return; x0 = e.clientX; y0 = e.clientY; tDown = Date.now(); pauseStory(true); });
  el.addEventListener('pointerup', e => {
    if (!tDown) return; const dy = e.clientY - y0, dx = e.clientX - x0, held = Date.now() - tDown; tDown = 0; pauseStory(false);
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return closeStory();
    if (Math.abs(dx) > 60) return dx < 0 ? nextStory(true) : prevStory(true);
    if (held > 350) return;
    const r = el.getBoundingClientRect(); (e.clientX - r.left < r.width * .32) ? prevStory() : nextStory();
  });
  el.addEventListener('pointercancel', () => { tDown = 0; pauseStory(false); });
}
function storyPost() { const s = HOME_STORIES[storyOpen.si]; return [s, s.posts[storyOpen.pi]]; }
function renderStory() {
  const el = $('#sv'); if (!el || !storyOpen) return;
  const [s, p] = storyPost(), ms = p.kind === 'video' ? 7000 : 5500;
  S.storySeen = S.storySeen || {}; S.storySeen[s.id] = 1; persist();
  const items = (p.items || []).map(id => PM[id]).filter(Boolean);
  el.innerHTML = `<div class="sv-post k-${p.kind} th-${p.theme || 'xmas'}">
      ${p.kind === 'video' ? `<video class="sv-vid" src="${p.video}" poster="${p.poster}" autoplay muted loop playsinline></video><div class="sv-vshade"></div>` : `<div class="sv-bg"></div><div class="sv-snow"></div>`}
      <div class="sv-bars">${J(s.posts.map((x, i) => `<i class="${i < storyOpen.pi ? 'done' : i === storyOpen.pi ? 'on' : ''}"><em style="animation-duration:${ms}ms"></em></i>`))}</div>
      <div class="sv-head"><span class="sv-av"><img src="${s.icon}" alt=""></span><b>${esc(s.label)}</b><small>FirstClub · now</small><button class="sv-x" data-act="storyclose" aria-label="Close story">${ic('close', 20)}</button></div>
      <div class="sv-body"><span class="sv-pill">${esc(p.pill)}</span><h2>${p.title.map((t, i) => `<span style="--d:${.12 + i * .12}s">${esc(t)}</span>`).join('')}</h2><p>${esc(p.sub)}</p><span class="sv-offer">${esc(p.offer)}</span></div>
      <div class="sv-art"><span class="sv-glow"></span><img src="${p.art}" alt="" draggable="false"></div>
      <div class="sv-foot">${items.length ? `<div class="sv-items">${J(items.map(x => `<div class="sv-it"><span class="sv-ith">${pimg(x, 120)}</span><span class="sv-itx"><b>${esc(x.name)}</b><em>${inr(x.price)}${x.mrp > x.price ? ` <s>${inr(x.mrp)}</s>` : ''}</em></span><button class="sv-add" data-act="add" data-id="${x.id}" aria-label="Add ${esc(x.name)}">+</button></div>`))}</div>` : ''}
        <button class="sv-cta" data-act="storygo" data-go2="${p.go}">${esc(p.cta)} ${ic('arrow', 16)}</button></div>
    </div>`;
  clearTimeout(svT); storyOpen.left = ms; storyOpen.t0 = Date.now(); svT = setTimeout(() => nextStory(), ms);
}
function pauseStory(on) {
  const el = $('#sv'); if (!el || !storyOpen) return;
  el.classList.toggle('paused', on); const v = el.querySelector('.sv-vid');
  if (on && !storyOpen.paused) { storyOpen.paused = true; clearTimeout(svT); storyOpen.left -= Date.now() - storyOpen.t0; v && v.pause(); }
  else if (!on && storyOpen.paused) { storyOpen.paused = false; storyOpen.t0 = Date.now(); svT = setTimeout(() => nextStory(), Math.max(300, storyOpen.left)); v && v.play().catch(() => { }); }
}
function nextStory(skipStory) {
  if (!storyOpen) return; const s = HOME_STORIES[storyOpen.si];
  if (!skipStory && storyOpen.pi < s.posts.length - 1) storyOpen.pi++;
  else if (storyOpen.si < HOME_STORIES.length - 1) { storyOpen.si++; storyOpen.pi = 0; }
  else return closeStory();
  renderStory();
}
function prevStory(skipStory) {
  if (!storyOpen) return;
  if (!skipStory && storyOpen.pi > 0) storyOpen.pi--;
  else if (storyOpen.si > 0) { storyOpen.si--; storyOpen.pi = skipStory ? 0 : HOME_STORIES[storyOpen.si].posts.length - 1; }
  renderStory();
}
function closeStory(keep) {
  clearTimeout(svT); const el = $('#sv'); storyOpen = null;
  if (el) { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => el.remove(), 260); }
  const v = $('#hvid'); if (v && v.dataset.svPaused) { delete v.dataset.svPaused; v.play().catch(() => { }); }
  if (!keep) $$('.hs-ring').forEach(b => b.classList.toggle('seen', hsSeen(b.dataset.id)));
}
const HS_ACTS = {
  story: el => openStory(el.dataset.id),
  storyclose: () => closeStory(),
  storygo: el => { const to = el.dataset.go2; closeStory(true); go(to); },
  santasnd: el => { S.santaSound = !audioOn(); persist(); el.innerHTML = ic(audioOn() ? 'vol' : 'mute', 13); el.setAttribute('aria-label', audioOn() ? 'Mute Santa sounds' : 'Turn on Santa sounds'); if (audioOn()) santaRide(); else stopSantaSound(); }
};

function homeScreen() {
  return {
    tab: 'home', topless: true, title: 'Home',
    html: `<div class="h-top hx">
        <video class="h-video" id="hvid" src="${HERO_VIDEO.src}" poster="${HERO_VIDEO.poster}" ${REDUCED ? '' : 'autoplay'} muted loop playsinline preload="auto" aria-label="Christmas video: pine garland with baubles, falling snow and a lit Christmas tree"></video>
        <div class="h-videoshade"></div>${SLEIGH}
        <div class="h-inner">${statusHTML()}${homeHeader()}${storyRings()}${bannerCard(`<div class="hx-ctl"><button class="h-vctl" data-act="santasnd" aria-label="${audioOn() ? 'Mute Santa sounds' : 'Turn on Santa sounds'}">${ic(audioOn() ? 'vol' : 'mute', 13)}</button><button class="h-vctl" data-act="hvid" aria-label="${REDUCED ? 'Play' : 'Pause'} background video">${ic(REDUCED ? 'play' : 'pause', 13)}</button></div>`)}</div>

      </div>
      ${catChips()}
      <div id="hbody">${homeBody()}</div>`,
    after: () => { initHomeTop(); initOfferBanners(); initCompact('home'); }
  };
}
/* Compact header shown once the hero scrolls away (Figma frame "HOME" state 2) */
function initCompact(kind) {
  const old = $('#fcompact'); if (old) old.remove();
  if (kind !== 'home') return;
  const el = document.createElement('div');
  el.id = 'fcompact'; el.className = 'f-compact'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="f-grad"></div><div class="f-cin">${statusHTML()}${pillSearch('Search products, brands and categories')}</div>${catChips()}`;
  phone.appendChild(el);
  const top = $('.h-top');
  const onScroll = () => { const on = screen.scrollTop > top.offsetHeight - 120; el.classList.toggle('show', on); el.setAttribute('aria-hidden', String(!on)); };
  screen.addEventListener('scroll', onScroll, { passive: true }); onScroll();
}
function initHero() {
  const hs = $('#hslides'); if (!hs) return;
  const dots = $$('#hdots button'), vid = $('#hvid');
  hs.addEventListener('scroll', () => { const i = Math.round(hs.scrollLeft / hs.clientWidth); dots.forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
  if (vid) {
    const upd = () => { const b = $('[data-act=hvid]'); if (b) { b.innerHTML = ic(vid.paused ? 'play' : 'pause', 13); b.setAttribute('aria-label', (vid.paused ? 'Play' : 'Pause') + ' background video'); } };
    vid.addEventListener('play', upd); vid.addEventListener('pause', upd);
    if (!REDUCED) vid.play().catch(() => { });
  }
  hs.addEventListener('pointerdown', stopHero, { once: true });
  if (!REDUCED) heroTimer = setInterval(() => {
    if (document.hidden || curPath !== '/home') return;
    const i = (Math.round(hs.scrollLeft / hs.clientWidth) + 1) % dots.length;
    hs.scrollTo({ left: i * hs.clientWidth, behavior: 'smooth' });
  }, 6000);
}
function stopHero() { clearInterval(heroTimer); heroTimer = 0; }
/* ---------- CATEGORIES (Figma "CATEGORIES" frames) ---------- */
const statusTopHTML = () => `<div class="f-pagetop status-only"><div class="f-grad"></div><div class="f-cin">${statusHTML()}</div></div>`;
// Page search bar (Cafe, Discover): same sticky white pill as the Categories screen, opens product search.
const pageTop = (ph, extra = '') => statusTopHTML() + `<div class="cg2-top pg-top"><button class="cg2-search" data-go="/discover/search" aria-label="${esc(ph)}">${ic('search', 18)}<span>${esc(ph)}</span></button>${extra}</div>`;
// Categories: sticky search + cart, creative offers banner, two-line round-tile grid,
// "Most shopped" list rows. No item counts anywhere.
const CAT_TAG = { 'fruits-veg': 'Fresh & juicy', 'coffee-tea': 'Start your day right', dairy: 'Pure & wholesome', bakery: 'Freshly baked', staples: 'Kitchen basics', snacks: 'Your everyday bites', breakfast: 'Good mornings', sweets: 'Little treats', wellness: 'Feel-good picks', pet: 'For your best friend', cleaning: 'Sparkling home', kitchen: 'Cook with ease', pooja: 'Festive essentials', paper: 'Everyday essentials', personal: 'Self-care basics' };
// Split a name into two balanced lines at the space nearest the middle.
const twoLines = n => { const w = n.split(' '); if (w.length < 2) return esc(n); let best = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; best = i; } } return esc(w.slice(0, best).join(' ')) + '<br>' + esc(w.slice(best).join(' ')); };
function categoriesScreen() {
  const order = ['fruits-veg', 'dairy', 'coffee-tea', 'staples', 'bakery', 'snacks', 'breakfast', 'sweets', 'wellness', 'pet', 'cleaning', 'personal', 'kitchen', 'pooja', 'paper'];
  const cats = [...CATEGORIES].sort((a, b) => { const rank = id => order.includes(id) ? order.indexOf(id) : order.length; return rank(a.id) - rank(b.id); });
  const tile = c => {
    const count = PRODUCTS.filter(c.match).length;
    return `<button class="cat-bento-tile cat-bento-${c.id}" data-category="${c.id}" data-go="/categories/${c.id}" data-name="${esc((c.name + ' ' + c.short + ' ' + (CAT_TAG[c.id] || '')).toLowerCase())}" aria-label="${esc(c.name)}, ${count} products"><span class="cat-bento-label"><b>${esc(c.name)}</b><small>${count} item${count === 1 ? '' : 's'}</small></span><img src="${c.img}" alt="" loading="lazy" decoding="async" draggable="false"><span class="cat-bento-arrow" aria-hidden="true">${ic('arrow', 17)}</span></button>`;
  };
  return {
    tab: 'categories', topless: true, stonly: true, title: 'Categories',
    html: `<div class="categories-bento">${statusTopHTML()}<div class="cat-bento-toolbar"><div class="cat-bento-title"><h1>Categories</h1>${cartIcon()}</div><label class="cat-bento-search">${ic('search', 20)}<input id="catq" type="search" placeholder="Search categories" autocomplete="off" aria-label="Search categories" aria-controls="catgrid"><button type="button" data-act="categoryclear" aria-label="Clear category search" hidden>${ic('close', 18)}</button></label></div><div class="cat-bento-intro"><h2>Shop your everyday</h2><span aria-hidden="true"></span></div><div class="cat-bento-grid" id="catgrid">${J(cats.map(tile))}</div><p class="sr-only" id="category-match-count" role="status" aria-live="polite">${cats.length} categories</p><div class="cat-bento-empty" id="catempty" hidden><h3>No matching categories</h3><p>No category matches “<b id="catqv"></b>”.</p><button class="btn ghost" data-act="categoryclear">Clear search</button><button class="btn" data-act="catsearch">Search products instead</button></div></div>`,
    after: () => {
      const input = $('#catq'), grid = $('#catgrid');
      input.addEventListener('input', () => {
        const value = input.value.trim().toLowerCase(); let shown = 0;
        $$('.cat-bento-tile', grid).forEach(tile => { const visible = !value || value.split(/\s+/).every(word => tile.dataset.name.includes(word)); tile.hidden = !visible; if (visible) shown++; });
        grid.classList.toggle('is-searching', !!value);
        $('.cat-bento-search [data-act="categoryclear"]').hidden = !input.value;
        $('#catempty').hidden = shown > 0; $('#catqv').textContent = input.value.trim();
        $('#category-match-count').textContent = shown + ' categor' + (shown === 1 ? 'y' : 'ies');
      });
      input.addEventListener('keydown', event => { if (event.key === 'Enter' && !$$('.cat-bento-tile:not([hidden])', grid).length) { event.preventDefault(); ACT.catsearch(); } });
    }
  };
}
function railListing({ key, items, active, title, products, tab, ph }) {
  const st = lst(key), r = applyList(products, st), fc = fCount(st);
  LSRC[key] = products;
  return {
    tab, topless: true, stonly: true, title,
    html: statusTopHTML() + hdr(title, products.length ? `<button class="ib" data-go="/discover/search" aria-label="${esc(ph || 'Search products')}">${ic('search', 20)}</button>` : '') + `<div class="cl-wrap">
      <nav class="cl-rail" aria-label="${esc(title)} categories">${J(items.map(c => `<button class="cl-item${c.id === active ? ' on' : ''}" data-act="clgo" data-path="${c.path}" ${c.id === active ? 'aria-current="true"' : ''}><span class="cl-ic"><i></i><img src="${c.img}" alt="" loading="lazy"></span><span class="cl-lab">${esc(c.short || c.name)}</span></button>`))}</nav>
      <div class="cl-main">
        <div class="cl-chips" ${products.length ? '' : 'hidden'}><button class="cl-chip" data-act="filtersheet" data-key="${key}"><img src="${FIG}ic-filter.svg" alt="">Filters${fc ? ` <b>${fc}</b>` : ''}</button>
          <button class="cl-chip" data-act="sortsheet" data-key="${key}">${SORTS[st.sort] === 'Recommended' ? 'Sort' : esc(SORTS[st.sort])}<img src="${FIG}ic-caret-small.svg" alt=""></button>
          <button class="cl-chip" data-act="filtersheet" data-key="${key}">Brands<img src="${FIG}ic-caret-small.svg" alt=""></button>
          <button class="cl-chip" data-act="filtersheet" data-key="${key}">Price<img src="${FIG}ic-caret-small.svg" alt=""></button></div>
        ${r.length ? `<div class="cl-grid">${J(r.map(p => pcard(p, { mini: true })))}</div>` : empty('🛒', fc ? 'No products match' : 'Coming soon', fc ? 'Try removing a filter.' : 'We’re stocking this aisle. Check back soon.', fc ? `<button class="btn sm" data-act="clearlist" data-key="${key}">Clear filters</button>` : `<button class="btn sm" data-go="/categories">All categories</button>`)}
      </div></div>`,
    after: () => { const a = $('.cl-item.on'); if (a) a.scrollIntoView({ block: 'nearest' }); }
  };
}
function categoryListScreen(id) {
  const c = CATEGORIES.find(x => x.id === id); if (!c) return notFound();
  return railListing({ key: 'cat-' + id, active: id, title: c.name, tab: 'categories', products: PRODUCTS.filter(c.match),
    items: CATEGORIES.map(x => ({ id: x.id, name: x.name, short: x.short, img: x.img, path: '/categories/' + x.id })) });
}

/* ---------- CAFE (Figma "CAFE" frame) ---------- */
const CAFE_MATCH = {
  coffee: p => (p.cat === 'Cafe' && (p.tags || []).includes('coffee')) || ['cold-coffee', 'hot-choc', 'masala-chai'].includes(p.id),
  juices: p => ['cp-juice', 'fresh-juice', 'cafe-juice-sandwich'].includes(p.id),
  smoothies: p => ['cafe-smoothie-bun', 'fresh-juice'].includes(p.id),
  puffs: p => ['baked-chips', 'nachos', 'makhana'].includes(p.id),
  buns: p => ['cafe-smoothie-bun', 'croissant', 'cafe-cappuccino-croissant'].includes(p.id),
  sandwiches: p => p.cafe === 'sandwiches',
  croissants: p => ['croissant', 'cafe-cappuccino-croissant', 'choc-pastry', 'cookies'].includes(p.id),
  coolers: p => ['cold-coffee', 'cafe-latte-brownie', 'cp-juice', 'fresh-juice'].includes(p.id)
};
Object.keys(CAFE_MATCH).forEach(k => { const m = CAFE_MATCH[k]; CAFE_MATCH[k] = p => p.gc ? p.cafe === k : m(p); });
['tea', 'shakes', 'wraps', 'desserts', 'cookies'].forEach(k => { CAFE_MATCH[k] = p => p.cafe === k; });
/* Ticket-style offer banner, shared across the app. Each banner picks a theme for its own look. */
const tkt = o => `<button class="tkt tk-${o.theme}" data-go="${o.go}" ${o.hide ? 'data-hide-on-search' : ''} aria-label="${esc(o.title.replace('<br>', ' '))}. ${esc(o.sub.replace(/<[^>]+>/g, ''))}">
  <span class="tk-txt"><em><i></i>${esc(o.pill)}</em><b>${o.title}</b><span class="tk-sub">${o.sub}</span><span class="tk-cta">${esc(o.cta)} ${ic('arrow', 14)}</span></span>
  <span class="tk-art"><i class="r1"></i><i class="r2"></i><img src="${o.img}" alt="" loading="lazy"><span class="tk-seal">${o.seal}</span></span></button>`;
const CAFE_CHRISTMAS = [
  { id: 'cafe-cappuccino', tone: 'pine', title: 'A cup of<br>Christmas cheer.', sub: 'Your favourite cappuccino, with a festive saving.', cta: 'Find your warm-up' },
  { id: 'cafe-cappuccino-croissant', tone: 'cranberry', title: 'The merriest<br>morning pair.', sub: 'Coffee and a buttery croissant. Better together.', cta: 'Unwrap the combo' },
  { id: 'croissant', tone: 'vanilla', title: 'Golden bakes.<br>Cosy Christmas.', sub: 'A flaky little treat for your holiday break.', cta: 'Pick your bake' },
  { id: 'cold-coffee', tone: 'ice', title: 'Chill sips.<br>Festive spirits.', sub: 'Make your Christmas coffee break a cool one.', cta: 'Sip something cool' },
  { id: 'choc-pastry', tone: 'cocoa', title: 'All I want is<br>chocolate.', sub: 'A little indulgence for your Christmas table.', cta: 'Treat yourself' }
];
function cafeChristmasBanner(o) {
  const p = PM[o.id], d = disc(p);
  return `<button class="cafe-festive festive-${o.tone}" data-go="/product/${p.id}" aria-label="${esc(o.title.replace('<br>', ' '))} ${esc(p.name)}, ${inr(p.price)}"><span class="festive-stars" aria-hidden="true">✦ <i>✧</i> ✦</span><span class="festive-ornaments" aria-hidden="true"><i></i><i></i></span><span class="festive-eyebrow">CHRISTMAS AT CAFE</span><strong>${o.title}</strong><span class="festive-sub">${esc(o.sub)}</span><span class="festive-art">${pimg(p)}</span>${d ? `<span class="festive-saving"><b>${d}%</b><small>OFF</small></span>` : ''}<span class="festive-footer"><span><small>${esc(p.name)}</small><b>${inr(p.price)} ${d ? `<s>${inr(p.mrp)}</s>` : ''}</b></span><span class="festive-cta">${esc(o.cta)} ${ic('arrow', 15)}</span></span></button>`;
}
let cafeTimer = 0;
function stopCafe() { clearInterval(cafeTimer); cafeTimer = 0; }
function initTktCarousel(path) {
  const box = $('#tkc'); if (!box) return;
  const dots = $$('#tkdots button'), n = dots.length;
  const cur = () => Math.round(box.scrollLeft / box.clientWidth);
  box.addEventListener('scroll', () => { const i = cur(); dots.forEach((d, j) => { d.classList.toggle('on', i === j); d.setAttribute('aria-current', i === j); }); }, { passive: true });
  dots.forEach((d, j) => d.addEventListener('click', () => { box.scrollTo({ left: j * box.clientWidth, behavior: REDUCED ? 'auto' : 'smooth' }); start(); }));
  const start = () => { stopCafe(); if (REDUCED) return; cafeTimer = setInterval(() => { if (document.hidden || curPath !== path || overlay.childElementCount) return; box.scrollTo({ left: ((cur() + 1) % n) * box.clientWidth, behavior: 'smooth' }); }, 5000); };
  box.addEventListener('pointerdown', stopCafe); box.addEventListener('pointerup', start); box.addEventListener('pointercancel', start);
  box.addEventListener('focusin', stopCafe); box.addEventListener('focusout', () => { if (curPath === path) start(); });
  start();
}
const cafeTile = c => `<button class="cg2-tile" data-go="/cafe/${c.id}" aria-label="${esc(c.name)}"><span class="cg2-ic"><img src="${c.img}" alt="" loading="lazy"></span><span class="cg2-name">${twoLines(c.name)}</span></button>`;
function cafeScreen() {
  const row = s => `<section class="f-sec">${fsecH(s.title, '/cafe/' + s.id)}<div class="hs f-row">${J(s.items.map(id => PM[id] && pcard(PM[id], { tag: PM[id].combo ? 'Combo' : '' })).filter(Boolean))}</div></section>`;
  const baked = ['croissant', 'cookies', 'butter-cookies'].map(id => PM[id]).filter(Boolean), u = unread();
  return {
    tab: 'cafe', topless: true, stonly: true, title: 'Cafe',
    html: `<div class="cafe-house cafe-village">${statusTopHTML()}<header class="cafe-village-header"><h1>Cafe</h1><button class="fs-bell" data-go="/notifications" aria-label="Notifications${u ? ', ' + u + ' unread' : ''}">${ic('bell', 21)}${u ? '<span class="dotbadge">' + u + '</span>' : ''}</button></header>
      <div class="cafe-village-search" role="search"><div class="cafe-glass-search"><button class="cafe-glass-field" data-go="/discover/search" aria-label="Search coffee, snacks and more">${ic('search', 18)}<span>Search for coffee, snacks and more…</span></button><button class="cafe-glass-mic" data-act="voicego" aria-label="Voice search">${ic('mic', 18)}</button></div></div>
      <section class="cafe-christmas" aria-label="Christmas at Cafe"><div class="tkc-wrap" role="region" aria-roledescription="carousel" aria-label="Christmas Cafe offers"><div class="tkc" id="tkc">${J(CAFE_CHRISTMAS.map((o, i) => `<div class="tkc-s" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${CAFE_CHRISTMAS.length}">${cafeChristmasBanner(o)}</div>`))}</div><div class="tkdots" id="tkdots">${J(CAFE_CHRISTMAS.map((o,i) => `<button class="${i ? '' : 'on'}" aria-label="Show Christmas offer ${i + 1}" aria-current="${i === 0}"></button>`))}</div></div></section>
      <nav class="cafe-village-cats hs" aria-label="All Cafe categories">${J(CAFE_CATS.map((c,i) => `<button data-go="/cafe/${c.id}" aria-label="${esc(c.name)}"><span class="cafe-3d-icon" style="--cx:${i % 4 * 100 / 3}%;--cy:${Math.floor(i / 4) * 100 / 3}%" aria-hidden="true"></span><span>${esc(c.name)}</span></button>`))}</nav>
      <div class="cafe-village-menu">${row(CAFE_SECTIONS[0])}
      <section class="f-sec cafe-house-bakes">${fsecH('Fresh from the oven', '/cafe/bakes')}<div class="hs f-row">${J(baked.map(p => pcard(p)))}</div></section>
      ${row(CAFE_SECTIONS[1])}${row(CAFE_SECTIONS[2])}
      <div class="cafe-house-menu"><div><h2>Find your favourite</h2><p>${CAFE_CATS.length} categories. A whole menu to explore.</p></div><button class="btn ghost" data-go="/cafe/menu">Full menu ${ic('arrow', 16)}</button></div></div></div>`,
    after: () => {
      initTktCarousel('/cafe');
      const root = $('.cafe-village'), update = () => {
        const scrolled = screen.scrollTop >= $('.cafe-village-header').offsetHeight;
        root.classList.toggle('cafe-scrolled', scrolled);
        root.classList.toggle('cafe-categories-pinned', scrolled && $('.cafe-village-cats').getBoundingClientRect().top <= $('.cafe-village-search').getBoundingClientRect().bottom + 1);
      };
      screen.onscroll = update; update();
    }
  };
}
// "View All" for a Cafe home section: the section's picks first, then more matching products.
const CAFE_SEC_INFO = {
  'cafe-popular': { sub: 'What everyone’s ordering right now', more: p => p.cat === 'Cafe' && !p.combo, sort: (a, b) => b.trend - a.trend },
  'cafe-combos': { sub: 'Great pairings at a special price', more: p => !!p.combo, sort: (a, b) => (b.mrp - b.price) - (a.mrp - a.price) },
  'cafe-sweet': { sub: 'Cakes, brownies, cookies & more', more: p => ['desserts', 'cookies'].includes(p.cafe), sort: (a, b) => b.trend - a.trend }
};
function cafeSectionScreen(id) {
  const s = CAFE_SECTIONS.find(x => x.id === id), info = CAFE_SEC_INFO[id];
  const first = s.items.map(i => PM[i]).filter(Boolean);
  const prods = [...first, ...PRODUCTS.filter(p => info.more(p) && !s.items.includes(p.id)).sort(info.sort)].slice(0, 24);
  return {
    tab: 'cafe', topless: true, stonly: true, title: s.title,
    html: statusTopHTML() + hdr(s.title, searchIconBtn + cartIcon()) + `<p class="cs-sub">${esc(info.sub)}</p><section class="sec">${listing('cs-' + id, prods)}</section>`
  };
}
function cafeAllScreen() {
  return {
    tab: 'cafe', topless: true, stonly: true, title: 'Cafe Menu',
    html: statusTopHTML() + hdr('Cafe Menu', searchIconBtn + cartIcon()) + `<div class="cg2">
      <div class="cg2-grid cf-allgrid">${J(CAFE_CATS.map(cafeTile))}</div>
      <div class="cf-sec0">${tkt({ theme: 'amber', go: '/cafe/croissants', pill: 'COMBO ₹149', title: 'Croissant +<br>Cappuccino', sub: 'Morning combo, <strong>save ₹70</strong>', cta: 'Get the combo', img: 'assets/products/fig-cafe-cappuccino-croissant.webp', seal: 'BEST<br>COMBO' })}</div></div>`
  };
}
function cafeListScreen(id) {
  if (id === 'all') return cafeAllScreen();
  if (id === 'bakes') {
    const first = ['croissant', 'cookies', 'butter-cookies'];
    const products = [...first.map(id => PM[id]).filter(Boolean), ...PRODUCTS.filter(p => !first.includes(p.id) && ['croissants', 'buns', 'cookies'].some(c => CAFE_MATCH[c](p)))];
    return { tab: 'cafe', topless: true, stonly: true, title: 'Fresh from the oven', html: statusTopHTML() + hdr('Fresh from the oven', searchIconBtn + cartIcon()) + `<section class="sec">${listing('cafe-bakes', products)}</section>` };
  }
  if (id === 'menu') {
    const featured = new Set(CAFE_SECTIONS.flatMap(s => s.items));
    const products = PRODUCTS.filter(p => p.cat === 'Cafe' || featured.has(p.id) || CAFE_CATS.some(c => CAFE_MATCH[c.id](p)));
    return { tab: 'cafe', topless: true, stonly: true, title: 'Cafe menu', html: statusTopHTML() + hdr('Cafe menu', searchIconBtn + cartIcon()) + `<section class="sec">${listing('cafe-full-menu', products)}</section>` };
  }
  if (CAFE_SECTIONS.some(s => s.id === id)) return cafeSectionScreen(id);
  const c = CAFE_CATS.find(x => x.id === id); if (!c) return notFound();
  return railListing({ key: 'cafe-' + id, active: id, title: c.name, tab: 'cafe', ph: 'Search for coffee, snacks and more...', products: PRODUCTS.filter(CAFE_MATCH[id]),
    items: CAFE_CATS.map(x => ({ id: x.id, name: x.name, short: x.name.split(' & ')[0], img: x.img, path: '/cafe/' + x.id })) });
}

function homeSectionScreen(id) {
  if (id === 'picked') return { tab: 'home', title: 'Picked for you', html: hdr('Picked for you', searchIconBtn + cartIcon()) + listing('home-picked', pickedList(HOME_ALL)) };
  const s = HOME_SECTIONS.find(x => x.id === id); if (!s) return notFound();
  return { tab: 'home', title: s.title, html: hdr(s.title, searchIconBtn + cartIcon()) + listing('home-' + id, homeSecItems(id).map(([p]) => p)) };
}

/* ---------- Profile photo + edit details ---------- */
const userInitial = () => esc(S.user && S.user.name ? S.user.name.trim()[0].toUpperCase() : 'G');
const userAv = (cls = '', inner = false) => S.user && S.user.photo ? (inner ? `<img class="av-img" src="${S.user.photo}" alt="">` : `<span class="${cls} has-img"><img class="av-img" src="${S.user.photo}" alt=""></span>`) : (inner ? userInitial() : `<span class="${cls}">${userInitial()}</span>`);
function readPhoto(file, done) {
  if (!file || !/^image\//.test(file.type)) return toast('Choose an image file');
  const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 256, 256); done(c.toDataURL('image/jpeg', .85)); }; im.onerror = () => toast('Couldn’t read that image'); im.src = r.result; };
  r.readAsDataURL(file);
}
let PF_TMP = null, LOC_BACK = '';
document.addEventListener('change', e => {
  const f = e.target; if (f.id !== 'pfinput' || !S.user) return;
  readPhoto(f.files[0], url => {
    if (f.dataset.tmp) { PF_TMP.photo = url; const av = $('#pfeav'); if (av) av.innerHTML = `<img class="av-img" src="${url}" alt="">`; const rm = $('#pferm'); if (rm) rm.hidden = false; const l = $('#pfelab'); if (l) l.textContent = 'Change photo'; }
    else { S.user.photo = url; persist(); rerender(); }
  });
  f.value = '';
});
function profEditSheet() {
  PF_TMP = { photo: S.user.photo || '' };
  openSheet({ title: 'Edit profile', render: () => `<div class="pfe">
      <div class="pfe-top"><span class="pfe-av" id="pfeav">${PF_TMP.photo ? `<img class="av-img" src="${PF_TMP.photo}" alt="">` : userInitial()}</span>
        <div class="pfe-btns"><button class="pfe-b" data-act="pfpick" data-tmp="1">${ic('cam', 15)} <span id="pfelab">${PF_TMP.photo ? 'Change photo' : 'Add photo'}</span></button>
        <button class="pfe-b ghost" id="pferm" data-act="pfrm" ${PF_TMP.photo ? '' : 'hidden'}>Remove</button></div></div>
      <label class="pfe-f"><span>Full name</span><input id="pfname" value="${esc(S.user.name)}" maxlength="40" autocomplete="name"></label>
      <label class="pfe-f"><span>Mobile number</span><div class="pfe-ph"><b>+91</b><input id="pfphone" value="${esc(S.user.phone)}" inputmode="numeric" maxlength="10" autocomplete="tel-national"></div></label>
      <label class="pfe-f"><span>Email <i>(optional)</i></span><input id="pfemail" type="email" value="${esc(S.user.email || '')}" placeholder="you@example.com" autocomplete="email"></label>
      <div class="pfe-f"><span>Delivery address</span><div class="pfe-ads" role="radiogroup" aria-label="Delivery address">${J(allAddrs().map((a, i) => `<button class="pfe-ad${S.addr === i ? ' on' : ''}" role="radio" aria-checked="${S.addr === i}" data-act="pfaddr" data-i="${i}"><span class="pfe-adi">${a.icon || '📍'}</span><span class="pfe-adt"><b>${esc(a.label)}</b><small>${esc((a.flat ? a.flat + ', ' : '') + a.line)}</small></span><i class="pfe-rd"></i></button>`))}</div>
        <button class="pfe-new" data-act="pfnewaddr"><span class="pfe-pin">📍</span><span><b>Add new address</b><small>Pick it on the map or search your area</small></span>${ic('chev', 18)}</button></div>
      <p class="pfe-err" id="pferr" role="alert"></p></div>`,
    foot: `<button class="btn block" data-act="pfsave">Save changes</button>` });
}
const PF_ACTS = {
  profedit: () => profEditSheet(),
  pfpick: el => {
    let f = $('#pfinput'); if (!f) { f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.id = 'pfinput'; f.hidden = true; document.body.appendChild(f); }
    if (el.dataset.tmp) f.dataset.tmp = '1'; else delete f.dataset.tmp; f.click();
  },
  pfaddr: el => { S.addr = +el.dataset.i; persist(); $$('.pfe-ad').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); },
  pfnewaddr: () => { closeSheet(true); LOC_BACK = '/profile'; go('/cart/location'); },
  pfrm: () => { PF_TMP.photo = ''; const av = $('#pfeav'); if (av) av.innerHTML = userInitial(); const rm = $('#pferm'); if (rm) rm.hidden = true; },
  pfsave: () => {
    const name = $('#pfname').value.trim(), phone = $('#pfphone').value.replace(/\D/g, ''), email = $('#pfemail').value.trim(), err = $('#pferr');
    if (name.length < 2) { err.textContent = 'Enter your name'; return; }
    if (!/^[6-9]\d{9}$/.test(phone)) { err.textContent = 'Enter a valid 10-digit mobile number'; return; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Enter a valid email'; return; }
    Object.assign(S.user, { name, phone, email, photo: PF_TMP.photo }); persist(); closeSheet(); rerender(); toast('Profile updated', '', null, { kind: 'ok' });
  }
};
function profileScreen() {
  const a = curAddr();
  return {
    tab: 'home', statusTop: true, cartbar: false, title: 'Profile',
    html: hdr('Profile') + `<div class="profhead">${S.user ? `<button class="pf-av" data-act="pfpick" aria-label="Set profile photo">${userAv('avatar')}<span class="pf-cam">${ic('cam', 13)}</span></button>` : `<span class="avatar">G</span>`}<div style="flex:1;min-width:0"><b style="font-size:17px">${esc(S.user ? S.user.name : 'Guest user')}</b>${S.user ? `<p class="muted" style="font-size:12.5px;margin-top:2px">+91 ${esc(S.user.phone.replace(/(\d{5})(\d{5})/, '$1 $2'))}</p>${S.user.email ? `<p class="muted" style="font-size:12.5px;margin-top:2px">${esc(S.user.email)}</p>` : ''}` : ''}<p class="muted" style="font-size:12.5px;margin-top:2px">Delivering to ${esc(a.label)} · ${esc(a.line)}</p></div>${S.user ? `<button class="pf-edit" data-act="profedit" aria-label="Edit profile">${ic('edit', 15)} Edit</button>` : `<button class="btn sm" data-go="/login">Log in</button>`}</div>
      <div class="mlist">${mrow('📦', 'Your orders', (S.orders.length ? `${S.orders.length} order${S.orders.length === 1 ? '' : 's'}` : 'No orders yet'), '/orders')}${mrow('🛒', 'Cart', `${cartCount()} items`, '/cart')}${mrow('🔖', 'Saved', 'Offers, videos and collections', '/discover/saved')}${mrow('🔔', 'Notifications', `${unread()} unread`, '/notifications')}${mrow('🌿', 'Our Quality Promise', 'How we pick products', '/quality')}</div>
      <div class="mlist" style="margin-top:12px"><button class="mrow" data-act="locsheet"><span class="mthumb">📍</span><span class="mtx"><b>Delivery addresses</b><span>${allAddrs().length} saved</span></span><span class="mchev">${ic('chev', 18)}</span></button><button class="mrow" data-act="wallet"><span class="mthumb">👛</span><span class="mtx"><b>Wallet</b><span>Balance ${inr(S.wallet || 0)}</span></span><span class="mchev">${ic('chev', 18)}</span></button></div>
      ${S.user ? `<button class="logout" data-act="logout">${ic('larrow', 18)} Log out</button>` : `<div class="login-cta"><b>Log in for a faster checkout</b><p>Save your addresses, track orders and keep your cart across devices.</p><button class="btn block" data-go="/login">Log in or sign up</button></div>`}
      <p class="ver">FirstClub · version 1.0</p>`
  };
}
/* ---------- ONBOARDING: logo animation -> Get started -> 3 USP slides -> login -> taste quiz -> Home ---------- */
const OB_ROUTES = /^\/(welcome|start|story|intro|login|setup)$/;
const PIMG = f => `assets/products/${f}`;
// Animated logo, then Get started
function welcomeScreen() {
  return {
    title: 'FirstClub', nav: false, cartbar: false, immersive: true, topless: true,
    html: `<div class="ob-splash"><div class="ob-rings"><i></i><i></i><i></i></div>
      <div class="ob-mark"><span class="ob-tile">${LEAFMARK}</span></div>
      <h1 class="ob-word">${J('FirstClub'.split('').map((c, i) => `<span style="--i:${i}">${c}</span>`))}</h1>
      <p class="ob-tag">Fresh. Fast. First.</p></div>`,
    after: () => { const t = setTimeout(() => { if (curPath === '/welcome') go('/start', true); }, REDUCED ? 600 : 2600); }
  };
}
function startScreen() {
  const art = [['fig-red-apples.webp', 6, 10, 92], ['fig-cafe-cappuccino.webp', 62, 7, 104], ['fig-bananas.webp', 34, 34, 120], ['eggs.webp', 2, 55, 86], ['fig-tomatoes.webp', 70, 47, 88], ['fig-cafe-croissant.webp', 40, 68, 80], ['strawberries.webp', 8, 82, 70], ['avocado.webp', 74, 79, 72]];
  return {
    title: 'Welcome', nav: false, cartbar: false, immersive: true, topless: true,
    html: `<div class="ob-start"><div class="ob-art"><div class="ob-blob"></div>${J(art.map(([f, x, y, s], i) => `<span class="ob-fl" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;--d:${i * 0.4}s"><img src="${PIMG(f)}" alt=""></span>`))}</div>
      <div class="ob-sheet"><span class="ob-pill">⚡ Delivery in 15 minutes</span><h1>Everything you love,<br>at your door.</h1><p>Fresh groceries, daily essentials and cafe favourites, picked with care and delivered fast.</p>
        <button class="btn block ob-cta" data-go="/intro">Get started ${ic('arrow', 18)}</button>
        <button class="ob-link" data-act="obhave">I already have an account</button></div></div>`
  };
}
const USPS = [
  { t: 'Delivered in 15 minutes', d: 'Dark stores in your neighbourhood mean your order is packed in 2 minutes and at your door in about 15.', img: 'assets/anim/scooter.webp', badge: '⏱️', chips: ['15 min', 'Live tracking'], c: '#E6F4EA' },
  { t: 'Fresh, quality-checked', d: 'Every fruit, vegetable and dairy pack is checked for freshness and expiry before it leaves the store.', img: 'assets/figma/p-apple-basket.png', badge: '✅', chips: ['Farm fresh', '500+ products'], c: '#FFF3E0' },
  { t: 'Cafe & daily deals', d: 'Freshly brewed coffee, snacks and bakes from our cafe, plus offers of up to 25% off every day.', img: 'assets/products/fig-cafe-cappuccino-croissant.webp', badge: '🎉', chips: ['Up to 25% off', 'Freshly made'], c: '#F3E8FF' }
];
function introScreen() {
  return {
    title: 'Why FirstClub', nav: false, cartbar: false, immersive: true, topless: true,
    html: `<div class="ob-intro"><div class="ob-top">${statusTopHTML()}<div class="ob-bar"><span class="ob-mini">F</span><button class="ob-skip" data-act="obskip">Skip</button></div></div>
      <div class="ob-slides" id="obs">${J(USPS.map((u, i) => `<section class="ob-slide"><div class="ob-ill" style="--c:${u.c}"><div class="ob-disc"></div><img src="${u.img}" alt=""><span class="ob-badge">${u.badge}</span>${J(u.chips.map((c, j) => `<span class="ob-chip c${j}">${esc(c)}</span>`))}</div>
        <div class="ob-copy"><span class="ob-step">0${i + 1} / 03</span><h2>${esc(u.t)}</h2><p>${esc(u.d)}</p></div></section>`))}</div>
      <div class="ob-foot"><div class="ob-dots" id="obd">${J(USPS.map((u, i) => `<i class="${i ? '' : 'on'}"></i>`))}</div><button class="ob-next" id="obn" data-act="obnext" aria-label="Next">${ic('arrow', 22)}</button></div></div>`,
    after: () => {
      const s = $('#obs'), dots = $$('#obd i'), nx = $('#obn');
      s.addEventListener('scroll', () => { const i = Math.round(s.scrollLeft / s.clientWidth); dots.forEach((d, j) => d.classList.toggle('on', i === j)); nx.classList.toggle('last', i === USPS.length - 1); nx.innerHTML = i === USPS.length - 1 ? `Let’s go ${ic('arrow', 18)}` : ic('arrow', 22); }, { passive: true });
    }
  };
}
// Taste quiz: answers personalise Home ("Picked for you") and sorting
const QUIZ = [
  { k: 'who', q: 'Who are you shopping for?', sub: 'We’ll suggest the right pack sizes.', multi: false, opts: [['me', '🙋', 'Just me'], ['couple', '💑', 'Two of us'], ['family', '👨‍👩‍👧', 'My family'], ['flat', '🏠', 'Flatmates']] },
  { k: 'cats', q: 'What do you shop for most?', sub: 'Pick as many as you like.', multi: true, opts: [['fruits-veg', 'fig-red-apples.webp', 'Fruits & veg'], ['dairy', 'fig-eggs.webp', 'Dairy & eggs'], ['snacks', 'fig-wavy-chips.webp', 'Snacks'], ['bakery', 'fig-bread.webp', 'Bakery'], ['staples', 'fig-whole-wheat-atta.webp', 'Atta & dal'], ['wellness', 'mixed-nuts.webp', 'Healthy picks'], ['sweets', 'dark-choc.webp', 'Sweets'], ['cleaning', 'fig-handwash.webp', 'Home care']] },
  { k: 'diet', q: 'Any food preference?', sub: 'We’ll hide what you don’t eat.', multi: false, opts: [['veg', '🥦', 'Vegetarian'], ['egg', '🥚', 'Eggetarian'], ['nonveg', '🍗', 'Non-veg'], ['vegan', '🌱', 'Vegan']] },
  { k: 'cafe', q: 'Your cafe favourites?', sub: 'For your Cafe tab and morning picks.', multi: true, opts: [['coffee', 'fig-cafe-cappuccino.webp', 'Coffee'], ['tea', 'masala-chai.webp', 'Tea & chai'], ['juices', 'fresh-juice.webp', 'Fresh juices'], ['desserts', 'choc-pastry.webp', 'Desserts']] }
];
let QZ = { i: 0, a: {} };
function setupScreen() {
  const q = QUIZ[QZ.i], sel = QZ.a[q.k] || (q.multi ? [] : ''), isOn = v => q.multi ? sel.includes(v) : sel === v, img = o => /\.(webp|png)$/.test(o[1]);
  const ready = q.multi ? sel.length > 0 : !!sel;
  return {
    title: 'Personalise', nav: false, cartbar: false, immersive: true, topless: true,
    html: `<div class="ob-quiz">${statusTopHTML()}<div class="qz-bar">${QZ.i ? `<button class="bkb" data-act="qzback" aria-label="Back">${ic('larrow', 20)}</button>` : '<span style="width:46px"></span>'}
        <div class="qz-prog"><i style="width:${((QZ.i + 1) / QUIZ.length) * 100}%"></i></div><button class="ob-skip" data-act="qzskip">Skip</button></div>
      <div class="qz-body"><span class="ob-step">Question ${QZ.i + 1} of ${QUIZ.length}</span><h2>${esc(q.q)}</h2><p>${esc(q.sub)}</p>
        <div class="qz-opts${img(q.opts[0]) ? ' pics' : ''}">${J(q.opts.map(o => `<button class="qz-opt${isOn(o[0]) ? ' on' : ''}" data-act="qzpick" data-v="${o[0]}" aria-pressed="${isOn(o[0])}">${img(o) ? `<span class="qz-pic"><img src="${PIMG(o[1])}" alt=""></span>` : `<span class="qz-emo">${o[1]}</span>`}<b>${esc(o[2])}</b><i class="qz-tick"><svg viewBox="0 0 24 24" width="14" height="14"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></i></button>`))}</div></div>
      <div class="qz-foot"><button class="btn block" data-act="qznext" ${ready ? '' : 'disabled'}>${QZ.i === QUIZ.length - 1 ? 'Build my store' : 'Continue'}</button></div></div>`
  };
}
function finishSetup(prefs) {
  S.prefs = prefs || null; S.onboarded = true;
  if (prefs && prefs.cats) prefs.cats.forEach(id => { const c = CATEGORIES.find(x => x.id === id); if (c) PRODUCTS.filter(c.match).forEach(p => { S.aff[p.cat] = (S.aff[p.cat] || 0) + 1; }); });
  if (prefs && prefs.cafe && prefs.cafe.length) S.aff.Cafe = (S.aff.Cafe || 0) + 3;
  persist();
  const el = document.createElement('div'); el.className = 'ob-build';
  el.innerHTML = `<div class="spin"></div><b>Building your store…</b><span>Picking products you’ll love</span>`;
  phone.appendChild(el);
  setTimeout(() => { go('/home', true); el.classList.add('out'); setTimeout(() => el.remove(), 400); }, REDUCED ? 300 : 1600);
}
// Products matching the quiz, shown at the top of Home
const NONVEG = /chicken|egg|fish|ham|sausage|tuna|meat|mutton|prawn|seafood/i, EGG = /egg/i;
function pickedList(n) {
  const pf = S.prefs || {}, diet = pf.diet;
  const ok = p => diet === 'veg' || diet === 'vegan' ? !NONVEG.test(p.name) && !(diet === 'vegan' && /milk|dahi|cheese|paneer|butter|ghee|cream|lassi|curd|yogurt/i.test(p.name)) : diet === 'egg' ? !NONVEG.test(p.name) || EGG.test(p.name) && !/chicken|fish|ham|tuna|meat/i.test(p.name) : true;
  const cats = (pf.cats || []).map(id => CATEGORIES.find(c => c.id === id)).filter(Boolean);
  const wantsCafe = pf.cafe && pf.cafe.length;
  const buckets = cats.map(c => PRODUCTS.filter(p => c.match(p) && hasPhoto(p) && ok(p)).sort((a, b) => b.trend - a.trend));
  if (wantsCafe) buckets.push(PRODUCTS.filter(p => p.cat === 'Cafe' && hasPhoto(p) && ok(p)).sort((a, b) => b.trend - a.trend));
  const mix = []; for (let r = 0; r < 30; r++) buckets.forEach(b => b[r] && mix.push(b[r]));
  // top up with what the shopper is most likely to want, so the section always fills
  const rest = PRODUCTS.filter(p => hasPhoto(p) && ok(p)).sort((a, b) => ((S.aff[b.cat] || 0) - (S.aff[a.cat] || 0)) || b.trend - a.trend);
  return uniqPhotos([...mix, ...rest], n);
}
function pickedForYou() {
  const pf = S.prefs; if (!pf || !(pf.cats && pf.cats.length)) return '';
  const list = pickedList(HOME_ROW);
  if (!list.length) return '';
  return `<section class="f-sec"><div class="f-sech pf-h"><h2>Picked for you</h2><button class="pf-va" data-go="/home/section/picked">View All</button></div><div class="hs f-row">${J(list.map(p => pcard(p, { tag: 'For You' })))}</div></section>`;
}
const OB_ACTS = {
  obhave: () => { S.onboardSeen = true; go('/login'); },
  obskip: () => go('/login'),
  obnext: () => { const s = $('#obs'), i = Math.round(s.scrollLeft / s.clientWidth); if (i >= USPS.length - 1) return go('/login'); s.scrollTo({ left: (i + 1) * s.clientWidth, behavior: REDUCED ? 'auto' : 'smooth' }); },
  qzpick: el => { const q = QUIZ[QZ.i], v = el.dataset.v; if (q.multi) { const a = QZ.a[q.k] || []; QZ.a[q.k] = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; } else QZ.a[q.k] = v; rerender(); },
  qznext: () => { if (QZ.i < QUIZ.length - 1) { QZ.i++; rerender(); } else { const a = QZ.a; QZ = { i: 0, a: {} }; finishSetup(a); } },
  qzback: () => { if (QZ.i) { QZ.i--; rerender(); } },
  qzskip: () => { QZ = { i: 0, a: {} }; finishSetup(null); },
  qzredo: () => { QZ = { i: 0, a: { ...(S.prefs || {}) } }; go('/setup'); }
};
/* ---------- ONBOARDING v2: warm Get started + story-style animated USPs ---------- */
function startScreen2() {
  return {
    title: 'Welcome', nav: false, cartbar: false, immersive: true, topless: true,
    html: `<div class="g3"><div class="ob-status">${statusHTML()}</div><span class="g3-leaf a">🍃</span><span class="g3-leaf b">🍃</span><span class="g3-leaf c">🍃</span>
      <div class="g3-brand"><span class="g3-mark">${LEAFMARK}</span><h1>First<em>Club</em></h1><p>Freshness. Delivered.</p></div>
      <div class="g3-hero"><img src="assets/anim/ob-bag.webp" alt="A paper bag full of fresh groceries"></div>
      <div class="g3-panel"><svg class="g3-wave" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40 C 90 0, 200 70, 400 18 L400 60 L0 60Z" fill="#fff"/></svg>
        <h2>Fresh groceries<br><em>at your doorstep</em></h2><p>Fruits, vegetables, dairy and cafe favourites, fresher than ever.</p>
        <button class="btn block g3-cta" data-go="/story">Get started</button><button class="ob-link" data-act="obhave">I already have an account</button></div></div>`
  };
}
const LEAFMARK = `<svg viewBox="0 0 64 44" width="64" height="44" aria-hidden="true"><path d="M30 42 C 10 40, 2 22, 10 6 C 24 8, 34 22, 30 42Z" fill="#7ED957"/><path d="M34 42 C 54 40, 62 22, 54 6 C 40 8, 30 22, 34 42Z" fill="#4CC23A"/><path d="M32 42 C 24 30, 18 20, 12 10 M32 42 C 40 30, 46 20, 52 10" stroke="#0B5A35" stroke-width="2" fill="none" stroke-linecap="round" opacity=".5"/></svg>`;
const LAUREL = `<svg viewBox="0 0 30 56" width="26" height="50" aria-hidden="true"><path d="M22 54 C 8 44, 4 26, 12 4" stroke="#B08A4E" stroke-width="1.8" fill="none" stroke-linecap="round"/><g fill="#B08A4E">${[[12, 8, -20], [9, 17, -35], [8, 27, -50], [10, 37, -65], [15, 46, -80]].map(([x, y, r]) => `<path d="M0 0 C 4 -3, 9 -3, 12 0 C 9 3, 4 3, 0 0Z" transform="translate(${x} ${y}) rotate(${r + 180})"/><path d="M0 0 C 4 -3, 9 -3, 12 0 C 9 3, 4 3, 0 0Z" transform="translate(${x + 1} ${y}) rotate(${r + 120})" opacity=".85"/>`).join('')}</g></svg>`;
// Story steps: each plays its own animation, with progress bars like a video
const STORY = [
  { k: 'fresh', h: ['Eat healthy,', '<em>live happy</em>'], p: 'Farm-fresh products for a healthier you.', bg: 'linear-gradient(180deg,#FAFCF7 0%,#EEF6EA 100%)' },
  { k: 'fast', h: ['Delivered in', '<em>15 minutes</em>'], p: 'Quick. Easy. Tracked live to your door.', bg: 'linear-gradient(180deg,#DCEFFB 0%,#EAF5EC 62%,#F4FAF1 100%)' },
  { k: 'cafe', h: ['Cafe treats &', '<em>daily deals</em>'], p: 'Freshly brewed coffee and offers every day.', bg: 'linear-gradient(180deg,#FFF6EA 0%,#FBEBD5 100%)' }
];
const STORY_MS = 4200;
function storyArt(k) {
  const feats = (list) => `<div class="s3-feats">${J(list.map(([e, t], i) => `<span style="--d:${1 + i * .2}s"><i>${e}</i>${t}</span>`))}</div>`;
  if (k === 'fresh') return `<div class="st-art s3"><div class="s3-disc"></div><img class="s3-img bowl" src="assets/anim/ob-bowl.webp" alt=""><span class="s3-badge">🌿 100%<br><b>Fresh</b></span><span class="g3-leaf s1">🍃</span><span class="g3-leaf s2">🍃</span>${feats([['🌱', 'Fresh<br>produce'], ['🚚', 'On-time<br>delivery'], ['🛡️', 'Secure<br>payments']])}</div>`;
  if (k === 'fast') return `<div class="st-art s3"><div class="s3-phone"><span class="s3-cart">🛒</span><span class="s3-ok">✓</span><small>Order confirmed</small></div><img class="s3-img rider" src="assets/anim/ob-rider.webp" alt=""><svg class="s3-wave" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 C 120 0, 240 60, 400 20 L400 60 L0 60Z" fill="#F4FAF1"/></svg><span class="s3-chip"><i>🚚</i><span>Fast delivery<br><b>in 15 mins</b></span></span></div>`;
  return `<div class="st-art s3"><div class="s3-disc warm"></div><img class="s3-img cafe" src="assets/products/fig-cafe-cappuccino-croissant.webp" alt=""><span class="s3-tag t1">☕ Freshly brewed</span><span class="s3-tag t2">🔥 Up to 25% off</span>${feats([['☕', 'Coffee<br>& chai'], ['🥐', 'Fresh<br>bakes'], ['🏷️', 'Daily<br>offers']])}</div>`;
}
let storyT = 0, storyI = 0;
function stopStory() { clearTimeout(storyT); storyT = 0; }
function storyScreen() {
  return {
    title: 'Why FirstClub', nav: false, cartbar: false, immersive: true, topless: true,
    html: `<div class="st" id="st">${STORY.map((s, i) => `<section class="st-step${s.dark ? ' dark' : ''}" data-i="${i}" style="background:${s.bg}">
        <div class="st-copy"><h2>${s.h.map(l => `<span>${l}</span>`).join('')}</h2><p>${esc(s.p)}</p></div>${storyArt(s.k)}</section>`).join('')}
      <div class="st-top"><div class="ob-status">${statusHTML()}</div><div class="st-bars">${STORY.map(() => '<i><b></b></i>').join('')}</div>
        <div class="st-bar"><button class="bkb" data-go="/start" aria-label="Back to Get started">${ic('larrow', 20)}</button><button class="ob-skip" data-go="/login">Skip</button></div></div>
      <button class="st-tap l" data-act="stprev" aria-label="Previous"></button><button class="st-tap r" data-act="stnext" aria-label="Next"></button>
      <div class="st-foot"><button class="btn block st-cta" data-act="stnext">Continue ${ic('arrow', 18)}</button></div></div>`,
    after: () => { storyI = 0; showStory(0); }
  };
}
function showStory(i) {
  stopStory(); storyI = i; const st = $('#st'); if (!st) return;
  $$('.st-step', st).forEach((s, j) => { s.classList.toggle('on', j === i); if (j === i) { s.classList.remove('play'); void s.offsetWidth; s.classList.add('play'); } });
  $$('.st-bars i', st).forEach((b, j) => { b.className = j < i ? 'done' : j === i ? 'run' : ''; });
  st.classList.toggle('dark', !!STORY[i].dark);
  const cta = $('.st-cta', st); cta.innerHTML = i === STORY.length - 1 ? `Start shopping ${ic('arrow', 18)}` : `Continue ${ic('arrow', 18)}`;
  if (i < STORY.length - 1 && !REDUCED) storyT = setTimeout(() => curPath === '/story' && showStory(i + 1), STORY_MS);
}
const ST_ACTS = {
  stnext: () => storyI >= STORY.length - 1 ? go('/login') : showStory(storyI + 1),
  stprev: () => showStory(Math.max(0, storyI - 1))
};

/* Login: phone number -> OTP (demo: any 6 digits) -> name for new users. */
let LOGIN = { step: 'phone', phone: '' };
function loginScreen() {
  const st = LOGIN.step;
  return {
    title: 'Log in', nav: false, cartbar: false, statusTop: true,
    html: hdr('') + `<div class="lg">
      <div class="lg-hero"><span class="lg-logo">F</span><h1>${st === 'phone' ? 'Log in or sign up' : st === 'otp' ? 'Verify your number' : 'What should we call you?'}</h1>
        <p>${st === 'phone' ? 'Groceries and cafe favourites, delivered in minutes.' : st === 'otp' ? `Enter the 6-digit code sent to +91 ${esc(LOGIN.phone)}` : 'Add your name so riders know who to ask for.'}</p></div>
      <form id="lgform" class="lg-form" novalidate>
        ${st === 'phone' ? `<label class="lg-phone"><span>+91</span><input id="lgin" inputmode="numeric" maxlength="10" placeholder="Mobile number" autocomplete="tel-national" aria-label="Mobile number"></label>`
        : st === 'otp' ? `<input id="lgin" class="pm-in otp" inputmode="numeric" maxlength="6" placeholder="••••••" autocomplete="one-time-code" aria-label="OTP"><p class="pm-note">Demo: any 6 digits will work. <button type="button" class="co-link" data-act="lgback">Change number</button></p>`
        : `<input id="lgin" class="pm-in" placeholder="Your full name" autocomplete="name" maxlength="40" aria-label="Your name">`}
        <p class="pm-err" id="lgerr" hidden></p>
        <button class="btn block" type="submit">${st === 'phone' ? 'Continue' : st === 'otp' ? 'Verify' : 'Get started'}</button>
        ${st === 'phone' ? `<p class="lg-terms">By continuing you agree to our Terms of Service and Privacy Policy.</p><button type="button" class="lg-skip" data-act="lgskip">Continue as guest</button>` : ''}
      </form></div>`,
    after: () => {
      const f = $('#lgform'), i = $('#lgin'), err = $('#lgerr'); setTimeout(() => i.focus(), 50);
      f.addEventListener('submit', e => {
        e.preventDefault(); const v = i.value.trim(), fail = m => { err.textContent = m; err.hidden = false; };
        if (LOGIN.step === 'phone') { const d = v.replace(/\D/g, ''); if (!/^[6-9]\d{9}$/.test(d)) return fail('Enter a valid 10-digit mobile number'); LOGIN = { step: 'otp', phone: d }; toast('OTP sent'); return rerender(); }
        if (LOGIN.step === 'otp') { if (!/^\d{6}$/.test(v)) return fail('Enter the 6-digit OTP'); if (S.knownUsers && S.knownUsers[LOGIN.phone]) return finishLogin(S.knownUsers[LOGIN.phone]); LOGIN.step = 'name'; return rerender(); }
        if (v.length < 2) return fail('Enter your name'); finishLogin(v);
      });
    }
  };
}
function finishLogin(name) {
  S.user = { name, phone: LOGIN.phone }; S.knownUsers = { ...(S.knownUsers || {}), [LOGIN.phone]: name };
  ADDRESSES.forEach(a => { if (a.name === 'Demo Customer' || a.name === 'You') a.name = name; });
  LOGIN = { step: 'phone', phone: '' }; persist(); go(S.onboarded ? '/profile' : '/setup', true);
}
const LG_ACTS = {
  lgback: () => { LOGIN = { step: 'phone', phone: '' }; rerender(); },
  lgskip: () => { LOGIN = { step: 'phone', phone: '' }; go(S.onboarded ? '/home' : '/setup', true); },
  logout: () => confirmDlg('Log out?', 'Your cart, orders, saved addresses and payment details will be removed from this device.', 'Log out', () => {
    const known = S.knownUsers; S = DEF(); S.knownUsers = known; persist(); closeSheet(true); go('/welcome', true);
  })
};
function qualityScreen() {
  const P3 = [['✅', 'Quality standards', 'Every batch is checked for freshness, packaging and expiry before it reaches you.'], ['🌿', 'Product selection', 'We stock products our team has tried, compared and would buy ourselves.'], ['🤝', 'Careful sourcing', 'We work directly with farms and trusted brands to keep products fresh and fairly priced.']];
  return { tab: 'home', statusTop: true, title: 'Our Quality Promise', html: hdr('Our Quality Promise') + `<div class="qb" style="margin-top:4px"><h3>Quality matters.</h3><p>Thoughtfully chosen products for your everyday needs.</p></div><div style="height:16px"></div>${J(P3.map(([e, h, p]) => `<div class="pillar"><span class="nic">${e}</span><div><h3>${h}</h3><p>${p}</p></div></div>`))}<div class="pad"><button class="btn block" data-go="/home">Start shopping</button></div>` };
}

/* Wallet top-ups use the same local demo-payment model as checkout.
   A live gateway must verify payment on a server before crediting real funds. */
let WT = null;
const WALLET_LIMIT = 10000;
const walletFormat = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 });
const walletMoney = n => Math.round(Number(n) * 100) / 100;
const walletActivity = () => S.walletActivity || (S.walletActivity = []);
function walletRecord(delta, entry) {
  if (walletActivity().some(t => t.id === entry.id)) return false;
  S.wallet = walletMoney((S.wallet || 0) + delta);
  walletActivity().unshift({ at: Date.now(), status: 'completed', amount: Math.abs(delta), ...entry });
  persist(); return true;
}
// Interrupted local payments never become successful on reload.
if (walletActivity().some(t => t.status === 'pending')) {
  walletActivity().forEach(t => { if (t.status === 'pending') t.status = 'cancelled'; }); persist();
}
function walletAbort() {
  if (WT?.transaction?.status === 'pending') { WT.transaction.status = 'cancelled'; persist(); }
  WT = null;
}
function walletAmount(value) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(String(value).trim())) return null;
  const n = Number(value); return n >= 1 && n <= WALLET_LIMIT ? walletMoney(n) : null;
}
const walletDemoNote = '<p class="wallet-demo">Demo payment · No real money is charged.</p>';
function walletHistory() {
  const list = walletActivity().slice(0, 8);
  return `<section class="wallet-history"><h4>Recent activity</h4>${list.length ? list.map(t => `<div class="wallet-tx"><span class="wallet-tx-icon ${t.type === 'payment' ? 'debit' : ''}">${ic(t.status !== 'completed' ? 'close' : t.type === 'payment' ? 'arrow' : 'check', 16)}</span><div><b>${esc(t.title || 'Wallet top-up')}</b><small>${esc(t.method || '')}${t.method ? ' · ' : ''}${new Date(t.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</small><small class="wallet-status ${t.status}">${t.status === 'completed' ? (t.demo ? 'Completed · Demo' : 'Completed') : t.status === 'pending' ? 'Processing' : t.status === 'failed' ? 'Failed · Not charged' : 'Cancelled · Not charged'}</small></div><strong class="${t.status === 'completed' && t.type !== 'payment' ? 'g' : ''}">${t.status === 'completed' ? (t.type === 'payment' ? '− ' : '+ ') : ''}${walletFormat(t.amount)}</strong></div>`).join('') : '<p class="muted">Your top-ups, payments, and refunds will appear here.</p>'}</section>`;
}
function walletOpen(value = '') {
  walletAbort(); WT = { amount: value ? String(value) : '', method: 'gpay', phase: 'amount', transaction: null };
  walletRender();
}
function walletRender() {
  if (!WT) return;
  const phase = WT.phase, amount = walletAmount(WT.amount), app = UPI_APPS.find(x => x.id === WT.method) || UPI_APPS[0];
  const appBadge = `<span class="wallet-app-icon" style="--app-color:${app.c}">${esc(app.t)}</span>`;
  let title = 'FirstClub Wallet', body = '', foot = '';
  if (phase === 'amount') {
    body = `<div class="wallet-balance"><span class="wallet-label">AVAILABLE BALANCE</span><b>${walletFormat(S.wallet || 0)}</b><span>FirstClub Wallet</span></div><section class="wallet-entry"><label for="wallet-amount">Add money</label><div class="wallet-amount-box"><span aria-hidden="true">₹</span><input id="wallet-amount" inputmode="decimal" autocomplete="off" placeholder="Enter amount" value="${esc(WT.amount)}" maxlength="10" aria-label="Amount to add in rupees" aria-describedby="wallet-amount-help wallet-amount-error"></div><p id="wallet-amount-help" class="wallet-help">Enter ₹1 to ₹10,000. Up to 2 decimal places.</p><p id="wallet-amount-error" class="pm-err" role="alert" hidden></p><div class="wallet-presets">${[200, 500, 1000].map(n => `<button data-act="walletpreset" data-v="${n}" aria-pressed="${amount === n}">+ ${walletFormat(n)}</button>`).join('')}</div></section>${walletDemoNote}${walletHistory()}`;
    foot = '<button class="btn" data-act="walletcontinue">Continue</button>';
  } else if (phase === 'review') {
    title = 'Add money';
    body = `<div class="wallet-pay-amount"><span>Amount to add</span><b>${walletFormat(amount)}</b><button class="co-link" data-act="walletedit">Edit amount</button></div><h4 class="wallet-section-title">Pay using UPI</h4><div class="wallet-methods">${UPI_APPS.slice(0, 3).map(x => `<button data-act="walletmethod" data-id="${x.id}" aria-pressed="${WT.method === x.id}" class="wallet-method${WT.method === x.id ? ' selected' : ''}"><span class="wallet-app-icon" style="--app-color:${x.c}">${esc(x.t)}</span><b>${esc(x.name)}</b><span class="wallet-radio"></span></button>`).join('')}</div><div class="wallet-summary"><div><span>Top-up amount</span><b>${walletFormat(amount)}</b></div><div><span>Fee</span><b class="g">FREE</b></div><div><span>Balance after top-up</span><b>${walletFormat(walletMoney((S.wallet || 0) + amount))}</b></div></div>${walletDemoNote}`;
    foot = '<button class="btn ghost" data-act="walletedit">Back</button><button class="btn" data-act="walletreview">Review payment</button>';
  } else if (phase === 'authorize') {
    title = 'Confirm payment';
    body = `<div class="wallet-result">${appBadge}<h2>${walletFormat(amount)}</h2><p>Add to FirstClub Wallet using<br><b>${esc(app.name)}</b></p></div>${walletDemoNote}<p class="wallet-help">Confirm below to complete this demo top-up. Your UPI app will not be opened or charged.</p><button class="wallet-test-failure" data-act="walletfail">Simulate a failed payment</button>`;
    foot = '<button class="btn ghost" data-act="walletcancel">Cancel</button><button class="btn" data-act="walletpay">Confirm demo payment</button>';
  } else if (phase === 'processing') {
    title = 'Processing top-up';
    body = `<div class="wallet-result" role="status" aria-live="polite"><div class="spin"></div><h2>Processing ${walletFormat(amount)}</h2><p>Please wait while your demo payment is confirmed.</p></div>${walletDemoNote}`;
    foot = '<button class="btn ghost" data-act="walletcancel">Cancel payment</button>';
  } else if (phase === 'success') {
    title = 'Money added';
    body = `<div class="wallet-result" role="status"><span class="wallet-success">${ic('check', 30)}</span><h2>${walletFormat(amount)} added</h2><p>Your demo wallet is ready to use.</p></div><div class="wallet-summary"><div><span>Available balance</span><b>${walletFormat(S.wallet || 0)}</b></div><div><span>Paid using</span><b>${esc(app.name)}</b></div><div><span>Reference</span><b class="wallet-ref">${esc(WT.transaction.id)}</b></div></div>${walletDemoNote}`;
    foot = '<button class="btn" data-act="walletreturn">Back to wallet</button>';
  } else {
    title = phase === 'failed' ? 'Payment failed' : 'Payment cancelled';
    body = `<div class="wallet-result" role="status"><span class="wallet-failed">${ic(phase === 'failed' ? 'info' : 'close', 28)}</span><h2>${phase === 'failed' ? 'Top-up unsuccessful' : 'Top-up cancelled'}</h2><p>No money was added or charged.<br>Your balance is still <b>${walletFormat(S.wallet || 0)}</b>.</p></div>${walletDemoNote}`;
    foot = '<button class="btn ghost" data-act="walletreturn">Back to wallet</button><button class="btn" data-act="walletretry">Try again</button>';
  }
  openSheet({ title, render: () => '<div class="wallet-flow">' + body + '</div>', foot, walletFlow: true });
  const input = $('#wallet-amount');
  if (input) {
    input.addEventListener('input', () => { if (WT?.phase !== 'amount') return; WT.amount = input.value; input.removeAttribute('aria-invalid'); $('#wallet-amount-error').hidden = true; $$('.wallet-presets button').forEach(b => b.setAttribute('aria-pressed', String(walletAmount(input.value) === +b.dataset.v))); });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); walletContinue(); } });
  }
}
function walletContinue() {
  if (!WT || WT.phase !== 'amount') return;
  const input = $('#wallet-amount'), value = walletAmount(input?.value || '');
  if (value === null) { const err = $('#wallet-amount-error'); err.textContent = 'Enter an amount from ₹1 to ₹10,000, with up to 2 decimal places.'; err.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
  WT.amount = String(value); WT.phase = 'review'; walletRender();
}
function walletPay(fail = false) {
  if (!WT || WT.phase !== 'authorize' || walletAmount(WT.amount) === null) return;
  const flow = WT, app = UPI_APPS.find(x => x.id === flow.method);
  if (!app) return;
  const entry = { id: 'DEMO-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2)), at: Date.now(), amount: walletAmount(flow.amount), type: 'topup', title: 'Wallet top-up', method: app.name, status: 'pending', demo: true };
  walletActivity().unshift(entry); flow.transaction = entry; flow.phase = 'processing'; persist(); walletRender();
  const sheet = SH;
  setTimeout(() => {
    if (WT !== flow || flow.phase !== 'processing' || entry.status !== 'pending') return;
    if (SH !== sheet) { entry.status = 'cancelled'; persist(); WT = null; return; }
    if (fail) { entry.status = 'failed'; flow.phase = 'failed'; }
    else { S.wallet = walletMoney((S.wallet || 0) + entry.amount); entry.status = 'completed'; flow.phase = 'success'; }
    persist(); SH = null; rerender(); walletRender();
  }, REDUCED ? 300 : 1500);
}
function walletCancel() {
  if (!WT) return;
  if (WT.transaction?.status === 'pending') { WT.transaction.status = 'cancelled'; persist(); }
  WT.phase = 'cancelled'; walletRender();
}

/* ---------- actions ---------- */
function santaGiftSheet() {
  const used = santaReward() === 'redeemed', percent = santaPercent();
  const order = used ? S.orders.find(o => o.santaDiscount > 0) : null;
  const lines = (order?.lines || []).filter(([id]) => PM[id]);
  openSheet({ title: used ? 'Your Santa gift' : 'A little Christmas magic', render: () => `<div class="santa-reward${used ? ' santa-redeemed' : ''}"><img src="assets/anim/santa-sleigh.webp" alt="Santa bringing your gift"><span class="eyebrow">${used ? 'GIFT REDEEMED' : 'YOU CAUGHT SANTA!'}</span><h2>${used ? 'A little magic, already enjoyed.' : percent + '% off your next order'}</h2><p>${used ? 'You accepted Santa’s gift and used it on your order. We hope it made your day a little brighter.' : 'Your gift is saved and applies automatically at checkout.'}</p><strong>${esc(order?.santaCode || santaCode())}<small>${order?.santaPercent || percent}% OFF · ${used ? 'Redeemed' : 'Ready to use'}</small></strong>
    ${order ? `<div class="santa-receipt"><div class="santa-receipt-head"><b>Order #${order.id}</b><span>${order.items} items</span></div>${lines.length ? `<div class="santa-order-photos">${J(lines.slice(0, 4).map(([id]) => `<span>${pimg(PM[id], 100)}</span>`))}${lines.length > 4 ? `<span>+${lines.length - 4}</span>` : ''}</div>` : ''}<div class="kv"><span>Saved with Santa</span><b class="g">${inr(order.santaDiscount)}</b></div><div class="kv"><span>Total paid</span><b>${inr(order.total)}</b></div><button class="btn ghost block" data-act="santaorder" data-id="${order.id}">View order items ${ic('arrow', 16)}</button></div>` : ''}
    <p class="note">${used ? 'This one-time gift has been used. Thank you for celebrating with FirstClub.' : 'One use on this device. ' + percent + '% off the item subtotal; delivery fee excluded.'}</p><button class="btn block" data-act="santashop">Continue shopping</button></div>` });
}
function catchSanta(el) {
  if (santaReward() === 'redeemed') return santaGiftSheet();
  if (el.disabled) return;
  el.disabled = true; const santa = $('#santa'); santa?.classList.add('caught'); santaSound();
  santaPercent();
  if (!santaReward()) setSantaReward('claimed');
  setTimeout(() => {
    el.disabled = false; santa?.classList.remove('caught');
    if (curPath === '/home') santaGiftSheet();
  }, REDUCED ? 0 : 950);
}
const ACT = {
  santagift: catchSanta,
  santashop: () => closeSheet(true),
  santaorder: el => { closeSheet(true); ACT.tkdetails(el); },
  back: () => back(),
  hcat: el => {
    homeCat = el.dataset.v;
    $$('.h-cat').forEach(c => { const on = c.dataset.v === homeCat; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); });
    $('#hbody').innerHTML = homeBody(); initOfferBanners();
    const cats = $('.screen .h-cats'); if (cats && screen.scrollTop > cats.offsetTop) screen.scrollTop = cats.offsetTop;
  },
  clgo: el => go(el.dataset.path, true),
  hdot: el => { stopHero(); const hs = $('#hslides'); hs.scrollTo({ left: hs.clientWidth * +el.dataset.i, behavior: REDUCED ? 'auto' : 'smooth' }); },
  hvid: () => { const v = $('#hvid'); if (!v) return; if (v.paused) { delete v.dataset.userPaused; v.play().catch(() => { }); } else { v.dataset.userPaused = '1'; v.pause(); } },
  locsheet: () => openSheet({ title: 'Choose delivery address', render: () => J(allAddrs().map((a, i) => `<button class="opt ${S.addr === i ? 'on' : ''}" data-act="addrpick" data-i="${i}" aria-pressed="${S.addr === i}"><span><b style="display:block">${esc(a.label)}</b><span class="muted" style="font-size:12.5px;font-weight:400">${esc(a.line)}</span></span><span class="rd"></span></button>`)) }),
  addrinfo: el => { const i = +el.dataset.i, a = ADDRESSES[i]; openSheet({ title: `${a.icon} ${a.label} address`, render: () => `<div class="co-det"><div class="kv"><span>Name</span><b>${esc(a.name)}</b></div><div class="kv"><span>Phone</span><b>${esc(a.phone)}</b></div><div class="kv"><span>Address</span><b>${esc(a.flat)}, ${esc(a.street)}, ${esc(a.line)}</b></div><div class="kv"><span>Landmark</span><b>${esc(a.landmark)}</b></div><div class="kv"><span>Instructions</span><b>${esc(a.note)}</b></div></div><p class="note">Estimated delivery here: about ${18 + i * 4} mins</p><button class="btn block" data-act="addrset" data-i="${i}">${S.addr === i ? '✓ Delivering here' : 'Deliver here'}</button>` }); },
  addrset: el => { S.addr = +el.dataset.i; persist(); closeSheet(); rerender(); },
  payinfo: el => { const m = PAYMENTS.find(x => x.id === el.dataset.id); openSheet({ title: `${m.icon} ${m.title}`, render: () => `<p class="muted" style="line-height:1.5">${esc(m.detail)}</p><div class="co-det">${J(m.items.map(([k, v]) => `<div class="kv"><span>${esc(k)}</span><b>${esc(v)}</b></div>`))}</div><button class="btn block" data-act="payset" data-id="${m.id}">${S.pay === m.id ? '✓ Selected' : 'Use ' + esc(m.label)}</button>` }); },
  payset: el => { S.pay = el.dataset.id; persist(); closeSheet(); rerender(); },
  addrpick: el => { S.addr = +el.dataset.i; persist(); closeSheet(); rerender(); },
  wallet: () => walletOpen(),
  walletpreset: el => { if (WT?.phase !== 'amount') return; WT.amount = el.dataset.v; walletRender(); },
  walletcontinue: walletContinue,
  walletedit: () => { if (!WT || !['review', 'authorize'].includes(WT.phase)) return; WT.phase = 'amount'; walletRender(); },
  walletmethod: el => { if (WT?.phase !== 'review' || !UPI_APPS.slice(0, 3).some(a => a.id === el.dataset.id)) return; WT.method = el.dataset.id; walletRender(); },
  walletreview: () => { if (WT?.phase !== 'review') return; WT.phase = 'authorize'; walletRender(); },
  walletpay: () => walletPay(),
  walletfail: () => walletPay(true),
  walletcancel: walletCancel,
  walletretry: () => { if (!WT || !['failed', 'cancelled'].includes(WT.phase)) return; WT.transaction = null; WT.phase = 'review'; walletRender(); },
  walletreturn: () => walletOpen(),
  cartshow: () => { S.cartTuck = false; persist(); updateCartBar(); const b = cartbar.querySelector('.cbv'); if (b) b.classList.add('cbv-back'); },
  add: el => {
    const p = PM[el.dataset.id]; if (!p || !p.stock || tapLock[p.id]) return;
    tapLock[p.id] = 1; setTimeout(() => delete tapLock[p.id], 400);
    setQty(p.id, 1); bump(p.cat, 2);
  },
  inc: el => { const p = PM[el.dataset.id], q = S.cart[p.id] || 0; if (q >= maxQty(p)) { toast(p.stock <= 10 ? `Only ${p.stock} in stock` : 'Maximum 10 per order'); return; } setQty(p.id, q + 1); },
  dec: el => { const p = PM[el.dataset.id], q = S.cart[p.id] || 0; setQty(p.id, q - 1); if (q === 1 && curPath === '/cart') toast(`${p.name} removed from cart`, 'Undo', () => { if (!S.cart[p.id] && PM[p.id]?.stock) setQty(p.id, 1); }, { kind: 'out' }); },
  notify: el => { const id = el.dataset.id; S.notify[id] = !S.notify[id]; persist(); refreshCtl(id); },
  filter: el => {
    const v = el.dataset.v; if (!FILTERS.some(f => f[0] === v)) return;
    S.filter = v; persist(); stopCarousel();
    $$('#fchips .chip').forEach(c => { const on = c.dataset.v === v; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); });
    const feed = $('#feed'); feed.innerHTML = safeFeed(); mountFeed();
    const chips = $('#fchips'); if (screen.scrollTop > chips.offsetTop) screen.scrollTop = chips.offsetTop;
    $('#fchips .chip.on').scrollIntoView({ inline: 'nearest', block: 'nearest' });
  },
  retry: () => { $('#feed').innerHTML = safeFeed(); mountFeed(); },
  dot: el => { stopCarousel(); const car = $('#car'), it = car.children[+el.dataset.i]; car.scrollTo({ left: it.offsetLeft - 16, behavior: REDUCED ? 'auto' : 'smooth' }); },
  gdot: el => { const g = $('#gal'); g.scrollTo({ left: g.clientWidth * +el.dataset.i, behavior: REDUCED ? 'auto' : 'smooth' }); },
  share: el => share(el.dataset.title, el.dataset.path),
  copy: async () => {
    const input = $('#shurl'); if (!input) return; let copied = false;
    try { await navigator.clipboard.writeText(input.value); copied = true; }
    catch { input.focus(); input.select(); try { copied = document.execCommand('copy'); } catch {} }
    if (copied) { closeSheet(); toast('Link copied'); }
    else toast('Couldn’t copy the link. Select and copy it manually.', '', null, { kind: 'warn' });
  },
  adinfo: () => openSheet({ title: 'About Sponsored content', render: () => `<p style="line-height:1.55;font-size:14px">Products marked <b>Sponsored</b> are paid placements from FirstClub’s brand partners. They’re always labelled and never mixed into organic recommendations like Trending or For You ordering.</p>`, foot: `<button class="btn" data-act="sheetx">Got it</button>` }),
  bdclose: (el, e) => { if (e.target === el) { if (el.classList.contains('pbd')) closeProductSheet(); else closeSheet(); } },
  psclose: () => closeProductSheet(),
  categoryclear: () => { const input = $('#catq'); if (!input) return; input.value = ''; input.dispatchEvent(new Event('input')); input.focus(); },
  catsearch: () => { const v = ($('#catq') || {}).value || ''; SQ.q = v.trim(); SQ.ph = ''; go('/discover/search'); },
  psphoto: el => {
    const image = $('.ps-img img'); if (!image) return;
    image.src = el.dataset.src;
    $$('.ps-gallery button').forEach(button => button.setAttribute('aria-pressed', String(button === el)));
  },
  psmore: el => { const d = $('.ps-desc', el.parentNode); d.classList.toggle('clamp'); el.textContent = d.classList.contains('clamp') ? 'Read more' : 'Show less'; },
  pssave: el => { const on = toggleSaved('offers', el.dataset.id); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); el.innerHTML = ic('heart', 19, on); if (on) dismissToast(); else savedRemovalToast('offers', el.dataset.id, () => { const saved = isSaved('offers', el.dataset.id); el.classList.toggle('on', saved); el.setAttribute('aria-pressed', String(saved)); el.innerHTML = ic('heart', 19, saved); }); },
  sheetx: () => closeSheet(),
  dlgok: () => { const f = DLG; closeSheet(); f && f(); },
  pick: el => { const t = SH.temp, g = el.dataset.g, v = el.dataset.v; if (el.dataset.m === '1') t[g] = t[g].includes(v) ? t[g].filter(x => x !== v) : [...t[g], v]; else t[g] = t[g] === v ? '' : v; reSheet(); },
  sheetclear: () => { SH.onClear(SH.temp); reSheet(); },
  sheetapply: () => { const s = SH; closeSheet(); s.onApply(s.temp); },
  sortsheet: el => sortSheet(el.dataset.key),
  sortpick: el => { lst(el.dataset.key).sort = el.dataset.v; closeSheet(); rerender(); },
  filtersheet: el => filterSheet(el.dataset.key),
  facetsection: el => { if (!SH?.facetGroups?.some(g => g.id === el.dataset.g)) return; SH.active = el.dataset.g; reSheet(); $('.facet-sidebar [aria-pressed="true"]')?.focus({ preventScroll: true }); },
  facetpick: el => {
    const group = SH?.facetGroups?.find(g => g.id === el.dataset.g), value = el.dataset.v;
    if (!group || !(value === '' && group.all) && !group.options.some(([v]) => v === value)) return;
    const t = SH.temp;
    if (group.multi) t[group.id] = value ? t[group.id].includes(value) ? t[group.id].filter(v => v !== value) : [...t[group.id], value] : [];
    else t[group.id] = value;
    reSheet(); updateFacetCount();
    const focus = $$('.facet-choice').find(button => button.dataset.v === value); focus?.focus({ preventScroll: true });
  },
  lchip: el => { lst(el.dataset.key).chip = el.dataset.v; rerender(); },
  clearlist: el => { const k = el.dataset.key, s = lst(k).sort; LST[k] = { ...blankLst(), sort: s }; rerender(); },
  videofilter: () => openSheet({
    title: 'Filter videos', temp: { vc: [...VF] },
    render: () => optGroup('vc', 'Video type', VIDEO_CATS, true),
    foot: `<button class="btn ghost" data-act="sheetclear">Clear</button><button class="btn" data-act="sheetapply">Apply</button>`,
    onClear: t => { t.vc = []; }, onApply: t => { VF = t.vc; if (curPath === '/discover') { $('#feed').innerHTML = safeFeed(); } else rerender(); }
  }),
  vfclear: () => { VF = []; if (curPath === '/discover') $('#feed').innerHTML = safeFeed(); else rerender(); },
  scrollto: el => { const t = document.getElementById(el.dataset.target); if (t) screen.scrollTo({ top: t.offsetTop - 56, behavior: REDUCED ? 'auto' : 'smooth' }); },
  campaignfull: el => { const id = el.dataset.id; if (!CM[id]) return; LST['camp-' + id] = blankLst(); go('/discover/campaign/' + id); },
  campaignoffers: el => { const key = el.dataset.key; if (!LSRC[key]) return; lst(key).disc = '1'; rerender(); const target = $('#camp-products'); if (target) screen.scrollTo({ top: Math.max(0, target.offsetTop - 105), behavior: REDUCED ? 'auto' : 'smooth' }); },
  brandoffers: el => {
    const id = el.dataset.id; if (!BM[id]) return;
    LST['brand-offers-' + id] = blankLst();
    go('/discover/brand/' + id + '/offers');
  },
  brandsearchclear: el => {
    const id = el.dataset.id, input = $('#brand-query'); if (!BM[id] || !input) return;
    BRAND_QUERIES[id] = ''; input.value = ''; $('.brand-search-bar [data-act="brandsearchclear"]').hidden = true;
    $('#brand-search-results').innerHTML = brandSearchResults(id); input.focus();
  },
  savecoll: el => { const on = toggleSaved('collections', el.dataset.id); rerender(); if (on) dismissToast(); else savedRemovalToast('collections', el.dataset.id, rerender); },
  saveoffer: el => { const on = toggleSaved('offers', el.dataset.id); rerender(); if (on) dismissToast(); else savedRemovalToast('offers', el.dataset.id, rerender); },
  addall: el => {
    const c = COLL[el.dataset.id], ps = c.products.map(id => PM[id]);
    if (ps.some(p => !p.stock)) return;
    const todo = ps.filter(p => !S.cart[p.id]);
    if (!todo.length) { toast('Everything here is already in your cart'); return; }
    confirmDlg('Add all to cart?', `${todo.length} item${todo.length > 1 ? 's' : ''} (1 of each) worth ${inr(todo.reduce((s, p) => s + p.price, 0))} will be added from ${c.title}.`, 'Add all', () => {
      todo.forEach(p => { S.cart[p.id] = 1; }); persist(); ps.forEach(p => refreshCtl(p.id)); updateCartBar();
      toast(`${todo.length} items added to cart`, 'View cart', () => go('/cart'));
    });
  },
  vtoggle: el => { const s = el.closest('.vs'); if (s !== V.active) return; V.playing = !V.playing; s.classList.toggle('playing', V.playing); const pp = $('.vpp', s); pp.innerHTML = ic(V.playing ? 'pause' : 'play', 22); pp.setAttribute('aria-label', V.playing ? 'Pause' : 'Play'); },
  vfollow: el => { S.follow = S.follow || {}; const c = el.dataset.c, on = !S.follow[c]; if (on) S.follow[c] = 1; else delete S.follow[c]; persist(); $$('.vfol').forEach(b => { if (b.dataset.c === c) { b.classList.toggle('on', on); b.textContent = on ? 'Following' : 'Follow'; b.setAttribute('aria-pressed', on); } }); },
  vseek: () => { },
  vlike: el => setVideoLike(el.dataset.id),
  vshare: el => videoShareSheet(el.dataset.id),
  vlinkcopy: el => videoCopyLink(el.dataset.id),
  vdeviceshare: el => videoDeviceShare(el.dataset.id),
  vproducts: el => videoProductsSheet(el.dataset.id),
  vproduct: el => openProductSheet(el.dataset.id),
  vsave: el => { const on = toggleSaved('videos', el.dataset.id); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); $('i', el).innerHTML = ic('bookmark', 21, on); $('span', el).textContent = on ? 'Saved' : 'Save'; if (on) dismissToast(); else savedRemovalToast('videos', el.dataset.id, rerender); },
  vmute: () => { S.muted = !S.muted; persist(); $$('.vbtn.vm').forEach(b => { b.innerHTML = ic(S.muted ? 'mute' : 'vol', 21); b.setAttribute('aria-label', S.muted ? 'Unmute' : 'Mute'); }); },
  voicego: () => { SQ.voice = true; go('/discover/search'); },
  voice: () => startVoice(),
  qclear: () => { setQuery(''); $('#q').focus(); },
  sterm: el => { setQuery(el.dataset.q); commitSearch(el.dataset.q); },
  stype: el => { SQ.type = el.dataset.v; $('#stypes').innerHTML = typeChips(); $('#sres').innerHTML = searchBody(); },
  sopen: (el, e) => { if (e.target.closest('.ctl')) return; commitSearch(SQ.q); const pm = /^\/product\/([\w-]+)$/.exec(el.dataset.path); if (pm) openProductSheet(pm[1]); else go(el.dataset.path); },
  rmrecent: el => { S.recent.searches = S.recent.searches.filter(x => x !== el.dataset.q); persist(); $('#sres').innerHTML = searchBody(); },
  clearrecent: () => confirmDlg('Clear recent searches?', 'This removes all your recent searches.', 'Clear', () => { S.recent.searches = []; persist(); $('#sres').innerHTML = searchBody(); }),
  savedtab: el => { savedTab = el.dataset.v; rerender(); },
  unsave: el => { const t = el.dataset.t, id = el.dataset.id; toggleSaved(t, id); rerender(); savedRemovalToast(t, id, rerender); },
  notif: el => { const n = NOTIFS.find(x => x.id === el.dataset.id); S.read[n.id] = 1; persist(); go(n.go); },
  readall: () => { NOTIFS.forEach(n => { S.read[n.id] = 1; }); persist(); rerender(); },
  clearcart: () => confirmDlg('Clear your cart?', 'All items will be removed.', 'Clear cart', () => { const ids = Object.keys(S.cart); S.cart = {}; persist(); ids.forEach(refreshCtl); rerender(); }),
  reorder: el => { const o = S.orders.find(x => String(x.id) === el.dataset.id); if (!o || !o.lines) return; let added = 0; o.lines.forEach(([id, q]) => { const p = PM[id]; if (p && p.stock) { const before = S.cart[id] || 0; S.cart[id] = Math.max(before, Math.min(before + q, maxQty(p))); added += S.cart[id] - before; } }); persist(); updateCartBar(); toast(added ? `${added} item${added === 1 ? '' : 's'} added to cart` : 'No items added. Check stock or your cart quantity limits.', added ? 'View cart' : '', () => go('/cart'), { kind: added ? 'ok' : 'warn' }); }
};
Object.assign(ACT, PF_ACTS, HS_ACTS, CO_ACTS, LOC_ACTS, TK_ACTS, LG_ACTS, OB_ACTS, ST_ACTS);

/* ---------- global events ---------- */
let drag = null, suppress = false;
document.addEventListener('click', e => {
  if (suppress) { e.preventDefault(); e.stopPropagation(); return; }
  const el = e.target.closest('[data-act],[data-go]');
  if (!el || el.disabled) return;
  if (el.dataset.act) { const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el, e); } return; }
  e.preventDefault();
  const pm = /^\/product\/([\w-]+)$/.exec(el.dataset.go);
  if (pm && !(curView && curView.immersive)) { openProductSheet(pm[1]); return; }
  const fromPs = psOpen();
  if (overlay.firstChild) closeSheet(true);
  go(el.dataset.go, fromPs && !!(history.state && history.state.ps));
}, true);
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-go]:not(button),[data-act]:not(button)') && !e.target.matches('input')) { e.preventDefault(); e.target.click(); return; }
  if (e.key === 'Escape') { if (psOpen()) closeProductSheet(); else if (overlay.firstChild) closeSheet(); else if (curView && curView.immersive) back(); return; }
  if (curView && curView.immersive && !e.target.matches('input')) {
    const list = $('#vlist'); if (!list) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); list.scrollBy({ top: list.clientHeight, behavior: 'smooth' }); }
    if (e.key === 'ArrowUp') { e.preventDefault(); list.scrollBy({ top: -list.clientHeight, behavior: 'smooth' }); }
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); V.active && ACT.vtoggle($('.vs-tap', V.active)); }
    if (e.key === 'm') ACT.vmute();
  }
});
// Mouse drag-to-scroll for horizontal carousels on desktop
document.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  const sc = e.target.closest('.hs,.carousel,.chips,.gal,.offer-track'); if (!sc) return;
  drag = { sc, x: e.clientX, sl: sc.scrollLeft, moved: false };
});
document.addEventListener('pointermove', e => {
  if (!drag) return; const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 6) { drag.moved = true; drag.sc.style.scrollSnapType = 'none'; drag.sc.style.scrollBehavior = 'auto'; drag.sc.scrollLeft = drag.sl - dx; }
});
document.addEventListener('pointerup', () => {
  if (!drag) return;
  if (drag.moved) { suppress = true; setTimeout(() => { suppress = false; }, 60); const sc = drag.sc; sc.style.scrollSnapType = ''; sc.style.scrollBehavior = ''; }
  drag = null;
});

// clock
const tickClock = () => { const t = clockText(); $('#clock').textContent = t; $$('[data-clock]').forEach(n => { n.textContent = t; }); };
tickClock(); setInterval(tickClock, 30000);

// boot
if (!location.hash || location.hash === '#' || location.hash === '#/') history.replaceState({ d: 0 }, '', '#/home');
else if (!history.state) history.replaceState({ d: 0 }, '', location.hash);
render(true);

// Installable app: register the service worker (works on https and localhost)
// Local development (localhost / 127.0.0.1): no service worker, so edits and images always come fresh
// from the local server. Any worker and cache left from an earlier visit are removed.
const isLocalDev = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const isFirstClubAndroid = navigator.userAgent.includes('FirstClubAndroid/');
if (isFirstClubAndroid) {
  const currentVersion = document.querySelector('meta[name="firstclub-version"]')?.content;
  let checking = false;
  const checkForUpdate = async () => {
    if (!currentVersion || checking || document.hidden) return;
    checking = true;
    try {
      const response = await fetch(location.pathname, { cache: 'no-store' });
      if (!response.ok) return;
      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const nextVersion = page.querySelector('meta[name="firstclub-version"]')?.content;
      if (nextVersion && nextVersion !== currentVersion) location.reload();
    } catch {
      // Retry when the connection returns.
    } finally {
      checking = false;
    }
  };
  setInterval(checkForUpdate, 30000);
  document.addEventListener('visibilitychange', checkForUpdate);
}

if ('serviceWorker' in navigator && !isFirstClubAndroid) {
  if (isLocalDev) {
    navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.unregister())).catch(() => { });
    if (window.caches) caches.keys().then(keys => keys.forEach(k => caches.delete(k))).catch(() => { });
  } else if (location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  }
}

// Our own images: if one fails to load (e.g. a file was still syncing), retry it once, bypassing caches.
// Remote photos keep their own onerror fallback (imgFail), so they are left alone here.
document.addEventListener('error', e => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.hasAttribute('onerror') || img.dataset.retried) return;
  const src = img.getAttribute('src') || '';
  if (!src || /^(https?:)?\/\//.test(src) || src.startsWith('data:')) return;
  img.dataset.retried = '1';
  img.src = src + (src.includes('?') ? '&' : '?') + 'r=' + Date.now();
}, true);
