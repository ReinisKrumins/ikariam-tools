// ==UserScript==
// @name         Ikariam Phone View
// @namespace    ikariam-phone-view
// @version      1.7.2
// @description  Phone layout for Ikariam: bars that fit the screen, drag and pinch map, full-width windows. Layout only, it never plays for you. Looks on GitHub once a day for a new version.
// @match        https://*.ikariam.gameforge.com/*
// @exclude      https://lobby.ikariam.gameforge.com/*
// @updateURL    https://raw.githubusercontent.com/ReinisKrumins/ikariam-tools/main/phone-view/ikariam-phone-view.user.js
// @downloadURL  https://raw.githubusercontent.com/ReinisKrumins/ikariam-tools/main/phone-view/ikariam-phone-view.user.js
// @run-at       document-start
// @inject-into  auto
// @grant        none
// ==/UserScript==

(function () {
  'use strict';
  // Only rearranges what the game already shows. It sends the game no requests of its own,
  // has no timers that act in the game, and every action comes from your tap.
  // Its one request goes to GitHub, at most once a day per game world: it reads this file's
  // newest version number (see "new version?" below) and never installs anything itself.

  if (window.top !== window.self) return;
  // If several copies are installed, only the newest runs. The early marker also stops copies
  // older than 1.4, which give up when they find it.
  const VERSION = '1.7.2';
  const rank = VERSION.split('.').reduce((n, x) => n * 1000 + +x, 0);
  let html, oldRunning;
  function early() {
    html = document.documentElement;
    html.dataset.ipv = Math.max(rank, +html.dataset.ipv || 0);
    oldRunning = !!document.getElementById('ipv-top');
    if (!document.getElementById('ipv-style')) {
      const m = document.createElement('style');
      m.id = 'ipv-style';
      html.appendChild(m);
    }
  }
  function start() {
    if (!html) early();
    if (+html.dataset.ipv !== rank || html.dataset.ipvOn) return;
    html.dataset.ipvOn = VERSION;
    main();
  }
  if (document.documentElement) early();
  else {                                                        // so early that the page is still empty
    const o = new MutationObserver(() => { if (document.documentElement) { o.disconnect(); if (!html) early(); } });
    o.observe(document, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);

  function main() {
  if (!document.getElementById('worldview')) return;            // login or error page
  if (oldRunning) {
    const b = document.createElement('div');
    b.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:2147483646;padding:14px;background:#a3261b;color:#fff;font:600 16px sans-serif';
    b.textContent = /-lv\./.test(location.hostname) ? 'Darbojas veca Ikariam Phone View kopija. Izdzēs to Userscripts mapē un pārlādē lapu.' : 'An old copy of Ikariam Phone View is running. Delete it from the Userscripts folder and reload.';
    b.onclick = () => b.remove();
    document.body.appendChild(b);
    return;
  }

  /* ---------- settings ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ipv.' + k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('ipv.' + k, v); } catch (e) { /* private mode */ } },
  };
  const LV = /-lv\./.test(location.hostname);
  const T = LV ? {
    city: 'Pilsēta', island: 'Sala', world: 'Pasaule', advisors: 'Padomnieki', more: 'Vairāk',
    buildings: 'Ēkas', cities: 'Manas pilsētas', trade: 'Pilsētas un tirdzniecība', military: 'Militārais',
    research: 'Pētniecība', diplomacy: 'Diplomātija', news: 'Jaunumi', info: 'Info un darbības',
    cityMenu: 'Pilsētas izvēlne', gameMenu: 'Spēles izvēlne', view: 'Skats', desktop: 'Pārslēgt uz datora skatu', phone: 'Telefona skats',
    diag: 'Kopēt diagnostiku', copied: 'Nokopēts', close: 'Aizvērt', prev: 'Iepriekšējā pilsēta', next: 'Nākamā pilsēta',
    size: 'Teksta izmērs', none: 'Šeit nekā nav',
    newer: 'Pieejama jauna Phone View versija', how: 'Kā atjaunināt',
  } : {
    city: 'City', island: 'Island', world: 'World', advisors: 'Advisors', more: 'More',
    buildings: 'Buildings', cities: 'My cities', trade: 'Cities and trade', military: 'Military',
    research: 'Research', diplomacy: 'Diplomacy', news: 'News', info: 'Info and actions',
    cityMenu: 'City menu', gameMenu: 'Game menu', view: 'View', desktop: 'Switch to desktop view', phone: 'Phone view',
    diag: 'Copy diagnostics', copied: 'Copied', close: 'Close', prev: 'Previous city', next: 'Next city',
    size: 'Text size', none: 'Nothing here',
    newer: 'New Phone View version', how: 'How to update',
  };

  /* ---------- small helpers ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const root = document.documentElement;
  function mk(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    if (tag === 'button') e.type = 'button';
    return e;
  }
  const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  // Press one of the game's own buttons the way a tap does.
  function press(e) {
    ['mousedown', 'mouseup'].forEach((t) => e.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true })));
    e.click();
  }
  const SVG = 'http://www.w3.org/2000/svg';
  function icon(d) {
    const s = document.createElementNS(SVG, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    s.appendChild(p);
    return s;
  }
  const ICONS = {
    city: 'M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18',
    island: 'M3 19q9-7 18 0M12 15V8M12 8q-4-4-7-1M12 8q4-4 7-1M12 8q0-4 3-5',
    world: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3q-5 9 0 18M12 3q5 9 0 18',
    advisors: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
    more: 'M4 7h16M4 12h16M4 17h16',
    prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', ship: 'M3 16h18l-3 5H6zM12 3v13M12 4q7 4 6 9h-6M12 7q-5 2-6 6h6', close: 'M6 6l12 12M18 6L6 18', down: 'M6 9l6 6 6-6',
  };

  /* ---------- desktop view: only a button to come back ---------- */
  const css = $('#ipv-style');
  if (store.get('off', '0') === '1') {
    css.textContent = '#ipv-back{position:fixed;left:12px;bottom:12px;z-index:2147483000;font:600 28px sans-serif;padding:20px 28px;border:2px solid #6b3f14;border-radius:14px;background:#fbeecb;color:#4a2a0c}';
    document.head.appendChild(css);
    const b = mk('button', '', T.phone);
    b.id = 'ipv-back';
    b.onclick = () => { store.set('off', '0'); location.reload(); };
    document.body.appendChild(b);
    return;
  }

  /* ---------- styles ---------- */
  css.textContent = `
html.ipv, html.ipv body { position:fixed !important; inset:0 !important; width:100% !important; min-width:0 !important; height:100% !important; margin:0 !important; overflow:hidden !important; -webkit-text-size-adjust:100%; }
html.ipv #container { position:absolute !important; inset:0 !important; width:100% !important; min-width:0 !important; height:100% !important; margin:0 !important; overflow:hidden !important; }
/* moved away, not removed: their buttons and numbers are still used */
html.ipv #header, html.ipv #GF_toolbar, html.ipv .slot_menu, html.ipv #js_viewCityMenu, html.ipv #js_viewFriends, html.ipv #dropDown_js_citySelectContainer
  { position:fixed !important; left:-6000px !important; right:auto !important; visibility:hidden !important; pointer-events:none !important; }
html.ipv #footer, html.ipv #breadcrumbs, html.ipv #eventDiv { display:none !important; }
html.ipv #worldview { position:fixed !important; left:var(--ipv-l,0px) !important; right:0 !important; top:var(--ipv-top,96px) !important; bottom:var(--ipv-bot,58px) !important; width:auto !important; min-width:0 !important; height:auto !important; margin:0 !important; overflow:hidden !important; -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
html.ipv body:is(#city,#island) #worldview { touch-action:none; }
html.ipv body:is(#city,#island) #scrollcover { overflow:visible !important; }

/* game windows: the whole space between the bars. The box scrolls, not the game's inner panel. */
html.ipv .templateView, html.ipv .ipv-anchor { transform:none !important; position:fixed !important; left:var(--ipv-l,0px) !important; right:auto !important; top:calc(var(--ipv-top,96px) + 11px) !important; bottom:auto !important; width:0 !important; min-width:0 !important; height:0 !important; min-height:0 !important; margin:0 !important; padding:0 !important; border:0 !important; background:none !important; overflow:visible !important; }
html.ipv .mainContentBox { position:fixed !important; left:var(--ipv-l,0px) !important; right:0 !important; top:var(--ipv-top,96px) !important; bottom:var(--ipv-bot,58px) !important; width:auto !important; height:auto !important; max-height:none !important; margin:0 !important; padding:0 !important; overflow:auto !important; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; background:#fdf7dd !important; box-sizing:border-box; }
html.ipv.ipv-side .mainContentBox { bottom:calc(var(--ipv-bot,58px) + 42px) !important; }
html.ipv .mainContentBox > .mainHeader { position:sticky !important; left:0 !important; top:0 !important; z-index:20; width:100% !important; height:auto !important; min-height:0 !important; margin:0 !important; padding:0 !important; background:#e6bd80 !important; border-bottom:1px solid #b98947; }
html.ipv .mainContentBox > .mainHeader h3 { float:none !important; width:auto !important; height:auto !important; margin:0 !important; padding:9px 52px !important; font-size:17px !important; line-height:20px !important; text-align:center; white-space:normal; }
html.ipv .mainContentBox > .mainHeader .close { display:none !important; }
html.ipv .mainContentBox .mainContentScroll { position:static !important; width:auto !important; height:auto !important; max-height:none !important; overflow:visible !important; }
html.ipv .mainContentBox .scroll_area, html.ipv .mainContentBox .scroll_disabled, html.ipv .mainContentBox > .mainContentFooter, html.ipv .mainContentBox > .footer { display:none !important; }
html.ipv .mainContentBox .mainContent { position:relative !important; left:0 !important; top:0 !important; height:auto !important; min-height:0 !important; margin:0 !important; box-sizing:border-box !important; overflow:visible !important; zoom:var(--ipv-z,.73); width:var(--ipv-w,540px) !important; padding:8px !important; }
html.ipv .mainContent :is(.contentBox01h:not(.ipv-whole), .contentBox01h:not(.ipv-whole) > .header, .contentBox01h:not(.ipv-whole) > .content, .buildingDescription) { width:auto !important; max-width:100% !important; margin-left:0 !important; margin-right:0 !important; box-sizing:border-box !important; }
html.ipv .mainContent .contentBox01h:not(.ipv-whole) { background:none !important; border:1px solid #cfa566 !important; margin-bottom:12px !important; }
html.ipv .mainContent .contentBox01h:not(.ipv-whole) > .header { background:#efd3a0 !important; height:auto !important; min-height:0 !important; margin:0 !important; padding:7px 8px !important; line-height:18px !important; }
html.ipv .mainContent .contentBox01h:not(.ipv-whole) > .content { background:none !important; padding:4px 6px !important; }
html.ipv .mainContent .contentBox01h:not(.ipv-whole) > .footer { display:none !important; }
html.ipv .mainContent .buildingDescription { height:auto !important; display:flow-root !important; }   /* the frame goes around its floating lists too */
/* The building picture on a window's corner: the game draws it as .templateView::before (40px building)
   and ::after (50px frame), 145px below the window's own origin. Both go into the title bar. */
html.ipv #container .templateView::before, html.ipv #container .templateView::after { position:fixed !important; right:auto !important; bottom:auto !important; margin:0 !important; transform:scale(.64) !important; transform-origin:0 0 !important; pointer-events:none !important; }
html.ipv #container .templateView::after { left:calc(var(--ipv-l,0px) + 5px) !important; top:calc(var(--ipv-top,96px) + 2px) !important; z-index:101 !important; }
html.ipv #container .templateView::before { left:calc(var(--ipv-l,0px) + 8px) !important; top:calc(var(--ipv-top,96px) + 5px) !important; z-index:102 !important; }
html.ipv #container .templateView.ipv-back::before, html.ipv #container .templateView.ipv-back::after { display:none !important; }
html.ipv .mainContent ul.tabmenu { width:100% !important; box-sizing:border-box; }
html.ipv .mainContent ul.tabmenu > li:not(.tabNextPage):not(.tabPrevPage) { width:auto !important; }
html.ipv .mainContentBox .minimize { display:none !important; }
html.ipv .mainContentBox .mainHeader .back { position:absolute !important; left:11px !important; top:9px !important; margin:0 !important; transform:scale(1.25) !important; transform-origin:0 0; z-index:3; }
html.ipv .mainContentBox .mainHeader .back::before { content:""; position:absolute; left:-10px; top:-9px; width:44px; height:38px; }
/* the little "Transport" panel of the city menu */
html.ipv #leftMenu { position:static !important; }
html.ipv #js_transportPanel { position:fixed !important; left:8px !important; right:8px !important; margin:0 auto !important; top:auto !important; bottom:calc(var(--ipv-bot,58px) + 50px) !important; width:auto !important; max-width:440px; z-index:2147482300 !important; box-shadow:0 2px 14px rgba(60,30,0,.45); }
html.ipv #js_transportPanel .variableMainHeader { height:36px; font-size:16px; line-height:22px; }
html.ipv #js_transportPanel .close { top:9px !important; right:10px !important; left:auto !important; transform:scale(1.4); }
html.ipv #js_transportPanel .close::before { content:""; position:absolute; inset:-12px; }
html.ipv #js_transportPanel .variableMainContent { max-height:45vh !important; background:#fdf7dd; }
html.ipv #js_transportPanel .transportPanel_city { padding:9px 8px; }
html.ipv #js_transportPanel .transportPanel_cityName { font-size:15px; line-height:20px; }
html.ipv #js_transportPanel .transportPanel_actions { gap:8px; zoom:1.45; }
html.ipv .mainContent table { max-width:100%; }

/* upgrade box, town info, build queue: a drawer above the bottom bar */
html.ipv #sidebar { position:fixed !important; left:0 !important; right:0 !important; top:auto !important; bottom:var(--ipv-bot,58px) !important; width:auto !important; max-width:none !important; height:auto !important; margin:0 !important; padding:42px 0 0 !important; max-height:42px !important; box-sizing:border-box; overflow:hidden !important; background:#f6e4ba !important; border-top:1px solid #b98947; box-shadow:0 -3px 10px rgba(60,30,0,.3); z-index:2147482000 !important; }
html.ipv:not(.ipv-side) #sidebar { display:none !important; }
html.ipv.ipv-open #sidebar { max-height:58vh !important; overflow-y:auto !important; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; }
html.ipv #sidebar #sidebarWidget { position:static !important; width:auto !important; margin:0 !important; padding:6px 8px 12px !important; background:none !important; }
html.ipv #sidebar :is(li.accordionItem, .accordionTitle, .accordionContent, .accordionContent > .dynamic) { float:none !important; width:auto !important; max-width:none !important; box-sizing:border-box !important; }
html.ipv #sidebar .accordionContent { height:auto !important; font-size:14px; background:#fdf7dd !important; border:0 !important; padding:6px 8px 8px !important; }
html.ipv #sidebar li.accordionItem { background:none !important; border:1px solid #cfa566 !important; margin:0 0 8px !important; padding:0 !important; height:auto !important; }
html.ipv #sidebar .accordionTitle { background:#e6bd80 !important; height:auto !important; min-height:0 !important; margin:0 !important; padding:9px 12px !important; line-height:20px !important; font-size:15px !important; }
html.ipv #sidebar .accordionContent > .dynamic { background:none !important; margin:0 !important; }
html.ipv #sidebar .indicator, html.ipv #sidebar .scroll_area, html.ipv #sidebar .scroll_disabled { display:none !important; }
#ipv-grip { position:fixed; left:0; right:0; bottom:var(--ipv-bot,58px); height:42px; z-index:2147482001; display:none; }
html.ipv-side #ipv-grip { display:flex; }
html.ipv-side.ipv-open #ipv-grip { bottom:auto; top:var(--ipv-griptop,40vh); }

/* pop-ups and transport panel stay on screen */
html.ipv :is(#popupMessage, #multiPopup, #avatarNotes, #chatWindow) { position:fixed !important; left:0 !important; right:auto !important; top:0 !important; bottom:auto !important; margin:0 !important; transform-origin:0 0 !important; overflow:visible !important; z-index:2147482500 !important; }
html.ipv :is(#popupMessage, #multiPopup) { touch-action:none; }
html.ipv #popupMessage > .popupMessage { left:0 !important; top:0 !important; }

/* own bars */
.ipv-ui, .ipv-ui * { box-sizing:border-box; font-family:-apple-system,system-ui,sans-serif; }
.ipv-ui button { appearance:none; -webkit-appearance:none; margin:0; border:0; background:none; color:inherit; font-size:inherit; line-height:1.2; touch-action:manipulation; -webkit-tap-highlight-color:rgba(107,63,20,.18); }
.ipv-ui button:focus-visible { outline:3px solid #1d5f8a; outline-offset:-3px; }
.ipv-ui svg { width:24px; height:24px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; flex:none; }
#ipv-top { position:fixed; left:0; right:0; top:0; z-index:2147482600; background:#fbeecb; color:#4a2a0c; border-bottom:1px solid #b98947; }
#ipv-town { display:flex; align-items:stretch; height:46px; background:#7c4a1b; color:#fff6dc; }
#ipv-town button { min-width:48px; display:flex; align-items:center; justify-content:center; }
#ipv-name { flex:1; min-width:0; gap:5px; font-weight:700; font-size:17px !important; }
#ipv-name span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#ipv-name svg { width:16px; height:16px; }
#ipv-x { background:#4f2c0d !important; }
#ipv-top .row { display:flex; justify-content:space-between; gap:4px; padding:4px 10px; font-size:13px; font-weight:600; font-variant-numeric:tabular-nums; }
#ipv-top .row + .row { padding-top:0; padding-bottom:5px; }
#ipv-top .row span { display:inline-flex; align-items:center; gap:3px; white-space:nowrap; }
#ipv-top .row img { width:18px; height:16px; object-fit:contain; }
#ipv-top .row svg { width:17px; height:17px; }
#ipv-top .row i { font-style:normal; font-weight:500; font-size:11px; color:#7a5a35; }
#ipv-nav { position:fixed; left:0; right:0; bottom:0; z-index:2147482600; display:flex; background:#fbeecb; color:#4a2a0c; border-top:1px solid #b98947; padding-bottom:env(safe-area-inset-bottom,0); }
#ipv-nav button { flex:1 1 0; min-width:0; height:57px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:3px; font-size:11.5px; font-weight:600; position:relative; }
#ipv-nav button[aria-current=true] { background:#efd39a; }
.ipv-dot::after { content:""; position:absolute; top:7px; left:calc(50% + 11px); width:10px; height:10px; border-radius:50%; background:#c0271a; border:2px solid #fbeecb; }
#ipv-grip button { flex:1; background:#7c4a1b; color:#fff6dc; font-size:15px; font-weight:700; display:flex; align-items:center; justify-content:center; gap:6px; }
#ipv-grip svg { width:18px; height:18px; transform:rotate(180deg); }
html.ipv-open #ipv-grip svg { transform:none; }
#ipv-aa { position:fixed; right:4px; top:calc(var(--ipv-top,96px) + 1px); z-index:2147481900; width:44px; height:37px; font-size:17px !important; font-weight:700; color:#4a2a0c !important; display:none; }
html.ipv-win #ipv-aa { display:block; }
#ipv-sheet { position:fixed; inset:0; z-index:2147482700; background:rgba(40,20,0,.5); display:flex; align-items:flex-end; }
#ipv-sheet .card { width:100%; max-height:78%; display:flex; flex-direction:column; background:#fdf7dd; color:#4a2a0c; border-radius:14px 14px 0 0; overflow:hidden; padding-bottom:env(safe-area-inset-bottom,0); }
#ipv-sheet .head { display:flex; align-items:center; background:#7c4a1b; color:#fff6dc; font-weight:700; font-size:17px; padding-left:16px; }
#ipv-sheet .head span { flex:1; }
#ipv-sheet .head button { width:52px; height:48px; display:flex; align-items:center; justify-content:center; }
#ipv-sheet .body { overflow-y:auto; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; }
#ipv-sheet h4 { margin:0; padding:14px 16px 5px; font-size:13px; font-weight:600; color:#7a5a35; }
#ipv-sheet .item { position:relative; width:100%; min-height:50px; padding:10px 16px; text-align:left; font-size:16px; font-weight:600; display:flex; align-items:center; justify-content:space-between; gap:12px; border-bottom:1px solid #ead9ae; }
#ipv-sheet .item small { font-size:13px; font-weight:600; color:#a3261b; }
#ipv-sheet .item.on { background:#efd39a; }
#ipv-sheet p { margin:0; padding:18px 16px; }
#ipv-new { position:fixed; left:calc(var(--ipv-l,0px) + 8px); right:calc(env(safe-area-inset-right,0px) + 8px); bottom:calc(var(--ipv-bot,58px) + 50px); z-index:2147482400; max-width:440px; margin:0 auto; display:flex; align-items:center; background:#fdf7dd; color:#4a2a0c; border:1px solid #b98947; border-radius:10px; box-shadow:0 2px 14px rgba(60,30,0,.45); font-size:15px; line-height:1.3; }
#ipv-new span { flex:1; min-width:0; padding:8px 4px 8px 14px; }
#ipv-new a { padding:14px 10px; color:#1d5f8a; font-weight:700; }
#ipv-new button { width:46px; height:48px; display:flex; align-items:center; justify-content:center; flex:none; }

/* phone held sideways: one line on top, buttons down the left side, drawer on the right */
html.ipv-land #ipv-top { display:flex; align-items:center; height:38px; padding:0 env(safe-area-inset-right,0) 0 env(safe-area-inset-left,0); overflow:hidden; }
html.ipv-land #ipv-town { order:0; flex:0 0 200px; height:38px; }
html.ipv-land #ipv-town button { min-width:40px; }
html.ipv-land #ipv-name { font-size:15px !important; min-width:0 !important; }
html.ipv-land #ipv-x { position:fixed; right:0; top:0; height:38px; width:calc(52px + env(safe-area-inset-right,0px)); padding-right:env(safe-area-inset-right,0px); z-index:1; color:#fff6dc; }
html.ipv-land #ipv-top .row { flex:1 1 auto; padding:0 0 0 8px !important; gap:7px; font-size:12px; }
html.ipv-land #ipv-top .row:last-child { padding-right:8px !important; }
html.ipv-land.ipv-win #ipv-top .row:last-child { visibility:hidden; }
html.ipv-land #ipv-nav { top:38px; right:auto; bottom:0; flex-direction:column; width:calc(66px + env(safe-area-inset-left,0px)); padding:0 0 env(safe-area-inset-bottom,0) env(safe-area-inset-left,0); border-top:0; border-right:1px solid #b98947; }
html.ipv-land #ipv-nav button { height:auto; min-height:0; font-size:10px; gap:1px; }
html.ipv-land #ipv-nav svg { width:22px; height:22px; }
html.ipv-land .ipv-dot::after { top:3px; }
html.ipv.ipv-land .mainContentBox { right:env(safe-area-inset-right,0px) !important; bottom:0 !important; padding-bottom:56px !important; }
html.ipv.ipv-land #sidebar { display:none !important; left:auto !important; right:0 !important; top:var(--ipv-top,38px) !important; bottom:0 !important; width:calc(min(320px,45vw) + env(safe-area-inset-right,0px)) !important; max-height:none !important; padding:40px env(safe-area-inset-right,0) env(safe-area-inset-bottom,0) 0 !important; border-left:1px solid #b98947; }
html.ipv.ipv-land.ipv-side.ipv-open #sidebar { display:block !important; }
html.ipv-land #ipv-grip { left:auto; right:calc(env(safe-area-inset-right,0px) + 8px); bottom:calc(env(safe-area-inset-bottom,0px) + 6px); height:38px; width:180px; }
html.ipv-land #ipv-grip button { border-radius:19px; }
html.ipv-land.ipv-open #ipv-grip { top:var(--ipv-top,38px); right:0; height:40px; width:calc(min(320px,45vw) + env(safe-area-inset-right,0px)); }
html.ipv-land.ipv-open #ipv-grip button { border-radius:0; padding-right:env(safe-area-inset-right,0px); }
html.ipv-land #ipv-aa { right:calc(env(safe-area-inset-right,0px) + 4px); }
html.ipv-land.ipv-open #ipv-aa { display:none; }
html.ipv-land #ipv-sheet { justify-content:center; }
html.ipv-land #ipv-sheet .card { width:min(480px,70vw); max-height:94%; }
html.ipv-land #ipv-sheet .item { min-height:44px; }
`;
  document.head.appendChild(css);
  root.classList.add('ipv');

  /* ---------- real phone width instead of a shrunken desktop page ---------- */
  const VP = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no';
  const isLand = () => innerWidth > innerHeight && innerHeight < 560;     // phone held sideways
  function viewport() {
    let m = $('meta[name="viewport"]');
    if (!m) { m = mk('meta'); m.name = 'viewport'; document.head.appendChild(m); }
    const want = VP + (isLand() ? ', viewport-fit=cover' : '');       // sideways: use the strips beside the notch too
    if (m.content !== want) m.content = want;
  }
  viewport();

  /* ---------- bars ---------- */
  function iconBtn(id, ic, label, fn) {
    const b = mk('button');
    b.id = id;
    b.setAttribute('aria-label', label);
    b.appendChild(icon(ICONS[ic]));
    b.onclick = fn;
    return b;
  }
  const top = mk('div', 'ipv-ui'); top.id = 'ipv-top';
  const town = mk('div'); town.id = 'ipv-town';
  const nameBtn = mk('button'); nameBtn.id = 'ipv-name';
  const nameTxt = mk('span');
  nameBtn.append(nameTxt, icon(ICONS.down));
  nameBtn.onclick = citySheet;
  const xBtn = iconBtn('ipv-x', 'close', T.close, closeWindow);
  town.append(iconBtn('ipv-prev', 'prev', T.prev, () => stepCity(-1)), nameBtn, iconBtn('ipv-next', 'next', T.next, () => stepCity(1)), xBtn);
  top.appendChild(town);

  // [game counter, second counter shown in brackets, icon]
  const ROWS = [
    [['wood', null, 'wood'], ['wine', null, 'wine'], ['marble', null, 'marble'], ['crystal', null, 'glass'], ['sulfur', null, 'sulfur']],
    [['gold', null, 'gold'], ['citizens', 'population', 'citizen'], ['freeTransporters', 'maxTransporters', 'transport'], ['maxActionPoints', null, 'actionpoints']],
  ];
  const PATH = { gold: 'resources/icon_gold.png', citizen: 'characters/40h/citizen_r.png', actionpoints: 'resources/icon_actionpoints.png', transport: 'characters/fleet/40x40/ship_transport_r_40x40.png' };
  const NAMES = { gold: 'G', citizen: '\u263A', actionpoints: '\u21D2' };
  const cells = [];
  ROWS.forEach((r) => {
    const row = mk('div', 'row');
    r.forEach(([a, b, ic]) => {
      const c = mk('span');
      const im = mk('img');
      im.alt = '';
      im.onerror = () => im.replaceWith(ic === 'transport' ? icon(ICONS.ship) : mk('i', '', NAMES[ic] || a.slice(0, 2)));
      im.src = '/cdn/all/both/' + (PATH[ic] || 'resources/icon_' + ic + '.png');
      const v = mk('b');
      c.append(im, v);
      row.appendChild(c);
      cells.push({ a, b, v, c });
    });
    top.appendChild(row);
  });

  const nav = mk('nav', 'ipv-ui'); nav.id = 'ipv-nav';
  const navBtn = {};
  [['city', goCity], ['island', () => goLink('island')], ['world', () => goLink('world')], ['advisors', advisorSheet], ['more', moreSheet]].forEach(([k, fn]) => {
    const b = navBtn[k] = mk('button');
    b.append(icon(ICONS[k]), mk('span', '', T[k]));
    b.onclick = fn;
    nav.appendChild(b);
  });
  const grip = mk('div', 'ipv-ui'); grip.id = 'ipv-grip';
  const gripBtn = mk('button');
  gripBtn.append(mk('span', '', T.info), icon(ICONS.down));
  gripBtn.onclick = () => drawer(!root.classList.contains('ipv-open'));
  grip.appendChild(gripBtn);
  const aaWrap = mk('div', 'ipv-ui');
  const aa = mk('button', '', 'Aa'); aa.id = 'ipv-aa';
  aa.setAttribute('aria-label', T.size);
  aaWrap.appendChild(aa);
  document.body.append(top, nav, grip, aaWrap);

  /* ---------- numbers and town name, copied from the game's hidden header ---------- */
  const val = (k) => { const e = document.getElementById('js_GlobalMenu_' + k) || document.getElementById('resources_' + k); return e ? clean(e.textContent) : ''; };
  const setText = (e, s) => { if (e.textContent !== s) e.textContent = s; };
  const cities = () => $$('#dropDown_js_citySelectContainer li[selectvalue]');
  function currentCity() {
    const l = $('#js_citySelectContainer .dropDownButton');
    return l ? clean(l.textContent) : '';
  }
  function currentIndex(list) {
    const sel = list.findIndex((li) => /\b(selected|active)\b/.test(li.className));
    return sel >= 0 ? sel : list.findIndex((li) => clean(li.textContent) === currentCity());
  }
  function numbers() {
    cells.forEach(({ a, b, v, c }) => {
      const x = val(a), y = b ? val(b) : '';
      setText(v, y ? x + ' (' + y + ')' : x);
      c.style.display = x ? '' : 'none';
    });
    const n = cities().length;
    setText(nameTxt, currentCity().replace(/^\[[^\]]*\]\s*/, '') || T.city);
    $('#ipv-prev').style.visibility = $('#ipv-next').style.visibility = n > 1 ? '' : 'hidden';
    navBtn.advisors.classList.toggle('ipv-dot', ADV.some((a) => hasNews(a[1])));
    const view = document.body.id;
    navBtn.city.setAttribute('aria-current', view === 'city');
    navBtn.island.setAttribute('aria-current', view === 'island');
    navBtn.world.setAttribute('aria-current', view === 'worldmap_iso');
  }

  /* ---------- going places: always the game's own links ---------- */
  function goLink(k) {
    const id = { city: 'js_cityLink', island: 'js_islandLink', world: 'js_worldMapLink' }[k];
    const e = $('#' + id + ' a') || $('#' + id);
    if (e) press(e);
    else location.href = '?view=' + { city: 'city', island: 'island', world: 'worldmap_iso' }[k];
  }
  function goCity() {
    if (document.body.id !== 'city') goLink('city');
    else if (openWindow()) closeWindow();
    else buildingSheet();
  }
  let switching = false;
  function pickCity(li) {
    const btn = $('#js_citySelectContainer .dropDownButton');
    if (!btn || switching) return;
    switching = true;
    btn.click();                                   // the game only accepts a choice while its list is open
    let n = 0;
    const t = setInterval(() => {
      if (btn.classList.contains('active') || ++n > 12) { clearInterval(t); switching = false; press(li); }
    }, 30);
  }
  function stepCity(d) {
    const l = cities(), i = currentIndex(l);
    if (l.length > 1 && i >= 0) pickCity(l[(i + d + l.length) % l.length]);
    else if (l.length > 1) citySheet();
  }

  /* ---------- lists that slide up ---------- */
  function sheet(title) {
    closeSheet();
    const s = mk('div', 'ipv-ui'); s.id = 'ipv-sheet';
    s.setAttribute('role', 'dialog');
    s.setAttribute('aria-label', title);
    const card = mk('div', 'card'), head = mk('div', 'head'), body = mk('div', 'body');
    head.append(mk('span', '', title), iconBtn('ipv-sheetx', 'close', T.close, closeSheet));
    card.append(head, body);
    s.appendChild(card);
    s.onclick = (e) => { if (e.target === s) closeSheet(); };
    document.body.appendChild(s);
    return body;
  }
  function closeSheet() { const s = $('#ipv-sheet'); if (s) s.remove(); }
  function item(body, text, fn, note, on) {
    const b = mk('button', 'item' + (on ? ' on' : ''));
    b.appendChild(mk('span', '', text));
    if (note) b.appendChild(mk('small', '', note));
    b.onclick = () => { closeSheet(); setTimeout(fn, 0); };       // after this tap, or the game takes it as a tap elsewhere
    body.appendChild(b);
  }
  function citySheet() {
    const b = sheet(T.cities), l = cities(), cur = currentIndex(l);
    l.forEach((li, i) => item(b, clean(li.textContent), () => { if (i !== cur) pickCity(li); }, '', i === cur));
    if (!l.length) b.appendChild(mk('p', '', currentCity() || T.none));
  }
  function buildingSheet() {
    const b = sheet(T.buildings);
    let n = 0;
    for (let i = 0; i < 40; i++) {
      const a = document.getElementById('js_CityPosition' + i + 'Link');
      if (!a || /buildingGround/.test(a.getAttribute('href') || '')) continue;
      const nm = document.getElementById('js_CityPosition' + i + 'ScrollName');
      const text = clean(a.title) || clean(nm && nm.textContent);
      if (!text) continue;
      n++;
      item(b, text, () => press(a));
    }
    if (!n) b.appendChild(mk('p', '', T.none));
  }
  const ADV = [['trade', 'cities'], ['military', 'military'], ['research', 'research'], ['diplomacy', 'diplomacy']];
  function hasNews(k) {
    const a = document.getElementById('js_GlobalMenu_' + k);
    return !!a && /alert|active/i.test(a.className);
  }
  function advisorSheet() {
    const b = sheet(T.advisors);
    ADV.forEach(([label, k]) => {
      const a = document.getElementById('js_GlobalMenu_' + k);
      if (a) item(b, T[label], () => press(a), hasNews(k) ? T.news : '');
    });
  }
  function moreSheet() {
    const b = sheet(T.more);
    const group = (title, sel) => {
      const seen = new Set(), found = [];
      $$(sel).forEach((li) => {
        if (getComputedStyle(li).display === 'none' || $('#setCityBuildingsDraggable', li)) return;     // hidden by the game / needs a mouse
        const a = $('a', li) || li;
        const named = $('.namebox, .name', li);
        const text = clean(named && named.textContent) || clean(a.textContent) || clean(a.title || li.title);
        if (text && text.length < 60 && !seen.has(text)) { seen.add(text); found.push([text, $('[onclick]', li) || a]); }
      });
      if (found.length) b.appendChild(mk('h4', '', title));
      found.forEach(([t, e]) => item(b, t, () => press(e)));
    };
    group(T.cityMenu, '#js_viewCityMenu li');
    group(T.gameMenu, '#GF_toolbar li');
    b.appendChild(mk('h4', '', T.view));
    item(b, T.desktop, () => { store.set('off', '1'); location.reload(); });
    item(b, T.diag, diagnostics);
    if (newer()) item(b, T.how, () => window.open(GUIDE, '_blank', 'noopener,noreferrer'), newer());
    b.appendChild(mk('p', '', 'Ikariam Phone View ' + VERSION));
  }

  /* ---------- game windows ---------- */
  const SIZES = [480, 400, 340, 640];               // layout width squeezed into the screen: smaller = bigger text
  let size = clamp(parseInt(store.get('size', '0'), 10) || 0, 0, SIZES.length - 1);
  aa.onclick = () => { size = (size + 1) % SIZES.length; store.set('size', size); fit(); };
  function openWindow() {
    const w = $$('.mainContentBox').filter(shown);
    if (w.length < 2) return w[0] || null;
    const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    return (e && e.closest('.mainContentBox')) || w[w.length - 1];
  }
  // The game gives its pictures, columns and tables fixed desktop widths. Whatever sticks out past
  // the right edge is narrowed, or moved under its neighbour when too little room is left beside it.
  let changed = [], rows = new Set();
  function put(e, prop, v) {
    changed.push([e, prop, e.style.getPropertyValue(prop), e.style.getPropertyPriority(prop), v]);
    e.style.setProperty(prop, v, 'important');
  }
  function undo() {
    for (const [e, prop, old, prio, v] of changed.reverse()) {
      if (e.style.getPropertyPriority(prop) !== 'important') continue;     // the game has set its own since
      if (old) e.style.setProperty(prop, old, prio); else e.style.removeProperty(prop);
    }
    changed = [];
    $$('.ipv-whole').forEach((e) => e.classList.remove('ipv-whole'));
    rows = new Set();
  }
  function narrow(mc, W, z) {
    const M = mc.getBoundingClientRect(), k = W / M.width, limit = M.right - 8 / k;
    // Rows laid out by hand (unit name, slider, number box, button): scale the row, keep its arrangement.
    const shrinkRow = (c) => {
      let h = c.offsetParent;
      if (!h || h === mc || !mc.contains(h)) h = c.parentElement;
      if (!h || h === mc || rows.has(h)) return;
      const H = h.getBoundingClientRect(), right = Math.max(...$$('*', h).map((e) => e.getBoundingClientRect()).filter((q) => q.width).map((q) => q.right));
      const f = (limit - H.left) / (right - H.left);
      if (!(f > 0.4 && f < 1)) return;                  // too far out: the whole window is scaled instead
      const w = (right - H.left) * k, tall = h.offsetHeight;
      rows.add(h);
      put(h, 'max-width', 'none'); put(h, 'width', Math.ceil(w) + 'px'); put(h, 'box-sizing', 'border-box');
      put(h, 'transform-origin', '0 0'); put(h, 'transform', 'scale(' + f.toFixed(4) + ')');
      put(h, 'margin-right', -Math.ceil(w * (1 - f)) + 'px'); put(h, 'margin-bottom', -Math.floor(tall * (1 - f)) + 'px');
    };
    const innerRight = (e) => {
      const cs = getComputedStyle(e);
      return e.getBoundingClientRect().right - (parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth)) / k;
    };
    // Pictures in the cells (units, ships) can keep a table too wide even with narrow cells: its last
    // columns would be cut off, so the whole table is made smaller. Much too wide ones scroll instead.
    const shrinkTable = (t, edge) => {
      const r = t.getBoundingClientRect(), f = (edge - r.left) / r.width;
      if (!(f > 0.4 && f < 0.998)) return;
      const w = t.offsetWidth, h = t.offsetHeight;
      rows.add(t);
      put(t, 'max-width', 'none'); put(t, 'width', w + 'px');
      put(t, 'transform-origin', '0 0'); put(t, 'transform', 'scale(' + f.toFixed(4) + ')');
      put(t, 'margin-right', -Math.ceil(w * (1 - f)) + 'px'); put(t, 'margin-bottom', -Math.floor(h * (1 - f)) + 'px');
    };
    const walk = (p) => {
      for (const c of p.children) {
        if (/^(SCRIPT|STYLE|OPTION|SVG)$/i.test(c.tagName) ) continue;
        if (rows.has(c)) continue;
        const r = c.getBoundingClientRect();
        if (/slider/i.test(c.id + ' ' + c.getAttribute('class'))) { if (r.width && r.right > limit + 1.5) shrinkRow(c); continue; }
        const edge = c.tagName === 'TABLE' ? Math.min(limit, innerRight(p)) : limit;
        if (r.width && r.right > edge + 1.5) {
          const cs = getComputedStyle(c), tag = c.tagName;
          if (tag === 'TABLE') {
            put(c, 'width', '100%'); put(c, 'min-width', '0'); put(c, 'max-width', '100%'); put(c, 'table-layout', 'auto'); put(c, 'margin-left', '0'); put(c, 'margin-right', '0');
            $$('td, th, col', c).forEach((d) => {
              put(d, 'width', 'auto'); put(d, 'min-width', '0');
              if (d.tagName !== 'COL') { put(d, 'white-space', 'normal'); put(d, 'padding-left', '3px'); put(d, 'padding-right', '3px'); }
            });
            shrinkTable(c, edge);
          } else if (/^(TR|TBODY|THEAD|TFOOT|TD|TH|COL|COLGROUP|CAPTION)$/.test(tag)) {
            // follows its table
          } else if (cs.position === 'absolute' || cs.position === 'fixed') {
            shrinkRow(c);
          } else if (cs.display !== 'inline') {
            const room = (limit - r.left) * k;
            put(c, 'box-sizing', 'border-box'); put(c, 'min-width', '0');
            if (room >= W * 0.4) put(c, 'width', Math.floor(room) + 'px');
            else {
              put(c, 'float', 'none'); put(c, 'clear', 'both'); put(c, 'margin-left', '0'); put(c, 'margin-right', '0');
              put(c, 'width', 'auto');
            }
            put(c, 'max-width', '100%');
            if (tag === 'IMG') put(c, 'height', 'auto');
          }
        }
        if (rows.has(p)) return;
        if (c.children.length && !rows.has(c) && c.getBoundingClientRect().width) walk(c);
      }
    };
    const SL = '.sliderinput, [class*="slider"], [id^="slider"]';
    $$('.contentBox01h', mc).forEach((c) => {
      if (rows.has(c) || !$(SL, c) || $$('.contentBox01h', c).some((d) => $(SL, d))) return;
      const r = c.getBoundingClientRect();
      if (r.width) shrinkBox(c, (limit - r.left) * k, z);
    });
    walk(mc);
  }
  let fitted = '', extra = 1;
  // Boxes built around a slider (workers, scientists, training): everything in them is placed by hand
  // relative to the box, so the box keeps its 680px layout and is shrunk as one picture.
  const BOX = 680;
  function shrinkBox(c, room, z) {
    c.classList.add('ipv-whole');
    rows.add(c);
    put(c, 'width', BOX + 'px'); put(c, 'max-width', 'none'); put(c, 'box-sizing', 'content-box');
    if (room >= BOX) { put(c, 'margin-left', 'auto'); put(c, 'margin-right', 'auto'); return; }
    const least = isLand() ? 0 : [0, 0.75, 0.95, 0][size] / z;           // bigger text asked for: then it may scroll sideways
    const f = Math.min(1, Math.max(room / BOX, least)), tall = c.offsetHeight;
    put(c, 'transform-origin', '0 0'); put(c, 'transform', 'scale(' + f.toFixed(4) + ')');
    put(c, 'margin-left', '0'); put(c, 'margin-right', -Math.ceil(BOX * (1 - f)) + 'px'); put(c, 'margin-bottom', 10 - Math.floor(tall * (1 - f)) + 'px');
  }
  function fitContent(win, vw, z) {
    const mc = win && $('.mainContent', win);
    // things hung on the window's corner (the building picture) must move along with the window
    for (let p = win && win.parentElement; p && p !== document.body && p.id !== 'container' && !p.contains(wv); p = p.parentElement) {
      if (!p.classList.contains('ipv-anchor') && getComputedStyle(p).position !== 'static') p.classList.add('ipv-anchor');
    }
    const apply = (f) => {
      root.style.setProperty('--ipv-z', (z / f).toFixed(4));
      root.style.setProperty('--ipv-w', Math.floor(vw / z * f) + 'px');
    };
    // start over only for another window, text size or screen; otherwise just look after new content
    const tab = mc && $('.tabmenu .selected', mc);
    const key = [mc && (win.id || '') + (win.closest('.templateView') || {}).id, clean(tab && tab.textContent), vw, z].join('|');
    if (key !== fitted) { const t = win ? win.scrollTop : 0; undo(); fitted = key; extra = 1; apply(1); if (win) win.scrollTop = t; }
    if (!mc) return;
    for (let i = 0; i < 3; i++) {
      apply(extra);
      narrow(mc, Math.floor(vw / z * extra), z / extra);
      const over = win.scrollWidth / win.clientWidth;
      if (over < 1.01 || size === 1 || size === 2) break;      // bigger text was asked for: a wide table may scroll
      extra = Math.min(1.7, extra * over);
    }
    if (size !== 1 && size !== 2 && win.scrollLeft) win.scrollLeft = 0;
    badge(win);
  }
  // A back button needs the place where the building picture would go.
  function badge(win) {
    const tv = win.closest('.templateView');
    if (!tv) return;
    const back = $('.mainHeader .back', tv);
    tv.classList.toggle('ipv-back', !!back && shown(back));
  }
  /* ---------- pop-ups (news, offers, questions): shown whole, scaled to the screen ---------- */
  const pop = { y: 0, lo: 0, hi: 0, el: null, set: null };
  function fitPopups() {
    pop.el = null;
    $$('#chatWindow, #avatarNotes, #multiPopup, #popupMessage').forEach((p) => {
      const parts = $$('*', p).filter((e) => !/^(SCRIPT|STYLE|OPTION)$/.test(e.tagName));
      if (!parts.some(shown)) return;
      const before = p.style.transform;
      p.style.setProperty('transform', 'none', 'important');
      const o = p.getBoundingClientRect(), u = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity };
      parts.concat(p).forEach((e) => {
        const q = e.getBoundingClientRect();
        if (q.width < 2 || q.height < 2 || q.width > 1000 || getComputedStyle(e).visibility === 'hidden') return;
        u.l = Math.min(u.l, q.left); u.t = Math.min(u.t, q.top); u.r = Math.max(u.r, q.right); u.b = Math.max(u.b, q.bottom);
      });
      if (u.l === Infinity) { p.style.transform = before; return; }
      const land = isLand(), x0 = land ? nav.offsetWidth : 0, y0 = top.offsetHeight + 4;
      const w = innerWidth - x0 - 8, h = innerHeight - y0 - (land ? 4 : nav.offsetHeight + 4), W = u.r - u.l, H = u.b - u.t;
      const f = Math.min(1, w / W, Math.max(h / H, Math.min(0.75, w / W)));
      const x = x0 + 4 + (w - W * f) / 2 - (u.l - o.left) * f - o.left;
      const hi = y0 + Math.max(0, (h - H * f) / 3) - (u.t - o.top) * f - o.top, lo = Math.min(hi, hi + h - H * f);
      const same = pop.id === p.id && pop.H === H;
      Object.assign(pop, { id: p.id, H, el: p, lo, hi, y: same ? clamp(pop.y, lo, hi) : hi });
      pop.set = () => p.style.setProperty('transform', 'translate(' + x.toFixed(1) + 'px,' + pop.y.toFixed(1) + 'px) scale(' + f.toFixed(4) + ')', 'important');
      pop.set();
    });
  }
  // a pop-up taller than the screen can be pushed up and down with a finger
  let py = null, pyMoved = false;
  document.addEventListener('touchstart', (e) => { py = pop.el && pop.el.contains(e.target) && e.touches.length === 1 ? e.touches[0].clientY : null; pyMoved = false; }, { passive: true, capture: true });
  document.addEventListener('touchmove', (e) => {
    if (py === null || pop.lo >= pop.hi) return;
    const y = e.touches[0].clientY;
    if (!pyMoved && Math.abs(y - py) < 8) return;
    pyMoved = true;
    e.preventDefault();
    pop.y = clamp(pop.y + y - py, pop.lo, pop.hi);
    py = y;
    pop.set();
  }, { passive: false, capture: true });

  function closeWindow() {
    const w = openWindow();
    const x = w && ($('.mainHeader .close', w) || $('.close', w));
    if (x) press(x);
    setTimeout(fit, 60);
  }
  function drawer(open) { root.classList.toggle('ipv-open', open); placeGrip(); }
  function placeGrip() {
    const s = $('#sidebar');
    if (s && root.classList.contains('ipv-open')) root.style.setProperty('--ipv-griptop', Math.round(s.getBoundingClientRect().top) + 'px');
  }
  let sideKey = '';
  function fit() {
    const land = isLand();
    root.classList.toggle('ipv-land', land);
    viewport();
    root.style.setProperty('--ipv-top', top.offsetHeight + 'px');
    root.style.setProperty('--ipv-bot', (land ? 0 : nav.offsetHeight) + 'px');
    root.style.setProperty('--ipv-l', (land ? nav.offsetWidth : 0) + 'px');
    const win = openWindow();
    const vw = (win && win.clientWidth) || innerWidth;
    const z = land ? [1, 1.2, 1.45, 0.85][size] : vw / Math.max(vw, SIZES[size]);
    fitContent(win, vw, z);
    root.classList.toggle('ipv-win', !!win);
    xBtn.style.display = win ? '' : 'none';
    const s = $('#sidebar');
    const has = !!s && $$('.accordionItem, .accordionTitle, .accordionContent', s).some((e) => clean(e.textContent) || $('a, img', e));
    root.classList.toggle('ipv-side', has);
    // a town tapped on the island opens its info at once; elsewhere the drawer starts closed
    const key = has ? clean(s.textContent).replace(/\d/g, '').slice(0, 60) + (win ? win.id : '') : '';
    if (key !== sideKey) { sideKey = key; drawer(has && !win && document.body.id === 'island'); }
    placeGrip();
    fitPopups();
  }

  /* ---------- map: one finger drags, two fingers zoom (town and island) ---------- */
  const wv = $('#worldview');
  const cam = { s: 0, x: 0, y: 0, cover: null, view: '', box: null };
  const mapOn = () => /^(city|island)$/.test(document.body.id);
  // The game's own map boxes are smaller than what is drawn in them, so the edges are taken from
  // the ground pictures and the buildings themselves, in the map's own (unzoomed) coordinates.
  function measure(r, k) {
    const m = $('#worldmap');
    if (!m) return null;
    const box = () => ({ l: Infinity, t: Infinity, r: -Infinity, b: -Infinity });
    const add = (o, q) => { o.l = Math.min(o.l, q.left); o.t = Math.min(o.t, q.top); o.r = Math.max(o.r, q.right); o.b = Math.max(o.b, q.bottom); };
    const ground = box(), spots = box();
    $$('.building, .cityLocation, [id^="position"], [id^="js_CityPosition"][id$="Link"]', m).forEach((e) => {
      const q = e.getBoundingClientRect();
      if (q.width > 8 && q.height > 8) add(spots, q);
    });
    $$('*', m).forEach((e) => {
      if (e.closest('#walkers')) return;
      const q = e.getBoundingClientRect();
      if (q.width / k < 250 || q.height / k < 200) return;
      if (e.tagName === 'IMG' || getComputedStyle(e).backgroundImage !== 'none') add(ground, q);
    });
    if (ground.l === Infinity) add(ground, m.getBoundingClientRect());
    if (spots.l !== Infinity) {                      // every building can always be reached
      ground.l = Math.min(ground.l, spots.l - 40 * k); ground.t = Math.min(ground.t, spots.t - 40 * k);
      ground.r = Math.max(ground.r, spots.r + 40 * k); ground.b = Math.max(ground.b, spots.b + 40 * k);
    }
    if (!(ground.r > ground.l && ground.b > ground.t)) return null;
    return { l: (ground.l - r.left) / k, t: (ground.t - r.top) / k, w: (ground.r - ground.l) / k, h: (ground.b - ground.t) / k };
  }
  function mapGeo(fresh) {
    const c = $('#scrollcover');
    if (!c) return null;
    if (c !== cam.cover) {
      cam.cover = c; cam.x = cam.y = cam.s = 0; cam.box = null;
      c.style.setProperty('transform-origin', '0 0', 'important');
      c.style.setProperty('transform', 'none', 'important');
    }
    const o = wv.getBoundingClientRect(), r = c.getBoundingClientRect(), k = cam.s || 1;
    if (fresh || !cam.box) cam.box = measure(r, k);
    if (!cam.box || !o.width || !o.height) return null;
    return Object.assign({ bx: r.left - cam.x - o.left, by: r.top - cam.y - o.top, vw: o.width, vh: o.height, r, k }, cam.box);
  }
  const zoomTo = (g, s) => clamp(s, clamp(Math.max(g.vw / g.w, g.vh / g.h), 0.3, 0.7), 2);
  function draw(g, s, x, y) {
    s = zoomTo(g, s);
    const axis = (v, base, start, len, view) => {
      const hi = -base - start * s, lo = hi + view - len * s;
      return lo > hi ? (lo + hi) / 2 : clamp(v, lo, hi);
    };
    cam.x = axis(x, g.bx, g.l, g.w, g.vw);
    cam.y = axis(y, g.by, g.t, g.h, g.vh);
    cam.s = s;
    cam.cover.style.setProperty('transform', 'translate(' + cam.x.toFixed(1) + 'px,' + cam.y.toFixed(1) + 'px) scale(' + s.toFixed(4) + ')', 'important');
  }
  // Start on the town hall / your own town; after turning the phone keep the same middle.
  let mid0 = null;
  function mapStart() {
    if (!mapOn()) { if (cam.cover) { cam.cover.style.removeProperty('transform'); cam.cover = null; } return; }
    const g = mapGeo(true);
    if (!g) return;
    const view = document.body.id, size0 = g.vw + 'x' + g.vh;
    let cx, cy, s = cam.s;
    if (cam.s && cam.view === view) {
      if (mid0 && mid0.size !== size0) { cx = mid0.x; cy = mid0.y; } else { draw(g, cam.s, cam.x, cam.y); keepMid(g); return; }
    } else {
      cam.view = view;
      s = parseFloat(store.get('zoom2.' + view, '')) || 0.75;
      const f = view === 'city' ? $('#position0') || $('#js_CityPosition0Link') : $('#worldmap .cityLocation.own, #worldmap .own, #worldmap .cityLocation');
      cx = g.l + g.w / 2; cy = g.t + g.h / 2;
      if (f && shown(f)) { const q = f.getBoundingClientRect(); cx = (q.left + q.width / 2 - g.r.left) / g.k; cy = (q.top + q.height / 2 - g.r.top) / g.k; }
    }
    s = zoomTo(g, s);
    draw(g, s, g.vw / 2 - g.bx - cx * s, g.vh / 2 - g.by - cy * s);
    keepMid(g);
  }
  function keepMid(g) { mid0 = { size: g.vw + 'x' + g.vh, x: (g.vw / 2 - g.bx - cam.x) / cam.s, y: (g.vh / 2 - g.by - cam.y) / cam.s }; }
  let pts = null, moved = false, vx = 0, vy = 0, last = 0, raf = 0;
  const read = (e) => Array.from(e.touches).slice(0, 2).map((t) => [t.clientX, t.clientY]);
  wv.addEventListener('touchstart', (e) => {
    cancelAnimationFrame(raf);
    if (!mapOn()) return;
    if (!pts) { moved = false; vx = vy = 0; }
    if (!pts) mapGeo(true);                          // the game may have moved or redrawn the map
    pts = read(e);
  }, { passive: true, capture: true });
  wv.addEventListener('touchmove', (e) => {
    if (!pts || !mapOn()) return;
    e.preventDefault();
    e.stopPropagation();
    const n = read(e);
    if (n.length !== pts.length) { pts = n; return; }
    const dx = n[0][0] - pts[0][0], dy = n[0][1] - pts[0][1];
    if (!moved && n.length === 1 && Math.hypot(dx, dy) < 8) return;
    const g = mapGeo();
    if (!g) return;
    moved = true;
    if (n.length === 1) {
      draw(g, cam.s, cam.x + dx, cam.y + dy);
      const dt = Math.max(1, e.timeStamp - last);
      vx = 0.7 * dx / dt + 0.3 * vx; vy = 0.7 * dy / dt + 0.3 * vy;
    } else {
      const o = wv.getBoundingClientRect(), d = (p) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
      const mid = (p) => [(p[0][0] + p[1][0]) / 2 - o.left, (p[0][1] + p[1][1]) / 2 - o.top];
      const a = mid(pts), b = mid(n), s = zoomTo(g, cam.s * d(n) / Math.max(1, d(pts))), k = s / cam.s;
      draw(g, s, b[0] - g.bx - (a[0] - g.bx - cam.x) * k, b[1] - g.by - (a[1] - g.by - cam.y) * k);
      vx = vy = 0;
    }
    last = e.timeStamp;
    pts = n;
  }, { passive: false, capture: true });
  const lift = (e) => {
    pts = e.touches.length ? read(e) : null;
    if (pts || !moved) return;
    { const g = mapGeo(); if (g) keepMid(g); }
    store.set('zoom2.' + document.body.id, cam.s.toFixed(3));
    if (e.timeStamp - last > 60) return;
    let t0 = performance.now();
    const glide = (t) => {
      const dt = Math.min(40, t - t0), g = mapGeo();
      t0 = t;
      if (!g || Math.hypot(vx, vy) < 0.03) { if (g) keepMid(g); return; }
      draw(g, cam.s, cam.x + vx * dt, cam.y + vy * dt);
      const f = Math.pow(0.995, dt); vx *= f; vy *= f;
      raf = requestAnimationFrame(glide);
    };
    raf = requestAnimationFrame(glide);
  };
  wv.addEventListener('touchend', lift, { passive: true, capture: true });
  wv.addEventListener('touchcancel', lift, { passive: true, capture: true });
  // letting go after a drag must not open a building
  wv.addEventListener('click', (e) => { if (moved && e.isTrusted) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });

  /* ---------- report for fixing layout problems: names and sizes only, no texts ---------- */
  function diagnostics() {
    const out = ['Ikariam Phone View ' + VERSION, 'view=' + document.body.id, 'screen=' + innerWidth + 'x' + innerHeight, 'classes=' + root.className,
      'cam=' + [cam.s, cam.x, cam.y].map((n) => n.toFixed(2)).join(','), 'cities=' + cities().length, 'latest=' + (store.get('latest', '') || 'unknown'), 'box=' + JSON.stringify(cam.box),
      'missing=' + ['header', 'js_cityLink', 'js_islandLink', 'js_worldMapLink', 'js_citySelectContainer', 'js_viewCityMenu', 'GF_toolbar', 'scrollcover', 'worldmap', 'sidebar', 'js_GlobalMenu_wood', 'js_GlobalMenu_cities'].filter((i) => !document.getElementById(i)).join(' ')];
    const walk = (e, d) => {
      for (const c of e.children) {
        if (out.length > 220 || /^(SCRIPT|STYLE|LINK)$/.test(c.tagName) || c.classList.contains('ipv-ui') || !shown(c)) continue;
        const r = c.getBoundingClientRect();
        out.push('  '.repeat(d) + c.tagName.toLowerCase() + (c.id ? '#' + c.id : '') + (typeof c.className === 'string' && c.className ? '.' + clean(c.className).replace(/ /g, '.') : '') + ' ' + [r.left, r.top, r.width, r.height].map(Math.round).join(','));
        if (d < 5 && c.id !== 'worldmap') walk(c, d + 1);
      }
    };
    walk(document.body, 0);
    const w = openWindow(), seen = new Set();
    if (w) {
      const W = w.getBoundingClientRect();
      for (let y = W.top + 5; y < Math.min(W.bottom, W.top + 180); y += 14) for (let x = W.left + 5; x < W.right; x += 14) {
        const e = document.elementFromPoint(x, y);
        if (e && !seen.has(e) && !e.closest('.mainContent, .ipv-ui')) { seen.add(e); const path = []; for (let p = e; p && p !== document.body; p = p.parentElement) path.push(p.tagName.toLowerCase() + (p.id ? '#' + p.id : '') + (typeof p.className === 'string' && p.className ? '.' + clean(p.className).replace(/ /g, '.') : '') + '(' + getComputedStyle(p).position + ')'); out.push('over ' + Math.round(x) + ',' + Math.round(y) + ': ' + path.join(' < ')); }
      }
    }
    const text = out.join('\n');
    const done = () => { nameTxt.textContent = T.copied; };
    const fallback = () => {
      const a = mk('textarea'); a.value = text; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); done();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  /* ---------- new version? ---------- */
  // Reads the version number of the published script and shows a notice. Nothing is downloaded to run,
  // and no game or player data is sent. If the page or the network blocks it, nothing happens.
  const REPO = 'ReinisKrumins/ikariam-tools';
  const LATEST = 'https://raw.githubusercontent.com/' + REPO + '/main/phone-view/ikariam-phone-view.user.js';
  const GUIDE = 'https://github.com/' + REPO + '/blob/main/docs/install-iphone.md#update-to-a-new-version';
  const DAY = 864e5;
  // the newest version seen, if it is newer than this one
  function newer() {
    const v = store.get('latest', '');
    if (!/^\d+\.\d+\.\d+$/.test(v)) return '';
    const a = v.split('.'), b = VERSION.split('.'), i = a.findIndex((x, n) => +x !== +b[n]);
    return i >= 0 && +a[i] > +b[i] ? v : '';
  }
  function notice() {
    const v = newer(), old = $('#ipv-new');
    if (old) old.remove();
    if (!v || store.get('skip', '') === v) return;
    const n = mk('div', 'ipv-ui'); n.id = 'ipv-new';
    n.setAttribute('role', 'status');
    const a = mk('a', '', T.how);
    a.href = GUIDE; a.target = '_blank'; a.rel = 'noopener noreferrer';
    n.append(mk('span', '', T.newer + ': ' + v), a, iconBtn('ipv-newx', 'close', T.close, () => { store.set('skip', v); n.remove(); }));
    document.body.appendChild(n);
  }
  async function lookup() {
    const now = Date.now();
    if (document.hidden || Math.abs(now - store.get('checked', 0)) < DAY) return;
    store.set('checked', now);                       // before asking, so a failure also waits a day
    if (+store.get('checked', 0) !== now) return;    // nothing can be saved here: it would ask on every page
    try {
      const r = await fetch(LATEST, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      const m = r.ok && /^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m.exec(await r.text());
      if (m) { store.set('latest', m[1]); notice(); }
    } catch (e) { /* offline or blocked */ }
  }
  document.addEventListener('visibilitychange', lookup);
  notice(); lookup();

  /* ---------- keep up with the game ---------- */
  let q = 0;
  const later = () => { clearTimeout(q); q = setTimeout(() => { fit(); mapStart(); }, 80); };
  new MutationObserver((l) => { if (l.some((m) => !(m.target.closest && m.target.closest('.ipv-ui, #locations, #walkers')))) later(); })
    .observe(document.body, { childList: true, subtree: true });
  document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG' && !e.target.closest('.ipv-ui, #worldmap')) later(); }, true);
  addEventListener('resize', later);
  addEventListener('orientationchange', () => { later(); setTimeout(later, 500); });
  document.addEventListener('click', () => setTimeout(fit, 350), true);
  const pin = () => { if (scrollX || scrollY) scrollTo(0, 0); const c = $('#container'); if (c && (c.scrollTop || c.scrollLeft)) { c.scrollTop = 0; c.scrollLeft = 0; } if (wv.scrollTop || wv.scrollLeft) { wv.scrollTop = 0; wv.scrollLeft = 0; } };
  document.addEventListener('scroll', pin, { passive: true, capture: true });
  setInterval(() => { viewport(); numbers(); }, 1000);
  numbers(); fit(); mapStart();
  setTimeout(later, 600);
  }
})();
