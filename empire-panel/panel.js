(() => {
  'use strict';
  if (window.top !== window || document.getElementById('empire-panel-host') || !document.getElementById('worldview')) return;

  /* ---------- texts ---------- */
  const TXT = {
    lv: { title: 'Mana impērija', visit: 'Atver šo pilsētu, lai redzētu resursus', wine: 'Vīns', forever: 'pietiek', empty: 'beidzies!', build: 'Būvē', idle: 'Nekas netiek būvēts', done: 'pabeigts',
      ago: 'pirms', now: 'tagad', goal: 'Mērķis', note: 'Piezīme', notePh: 'Piemēram: Pils 4. līmenis', missing: 'Trūkst', ready: 'Resursu pietiek!', transport: 'Sūtīt uz šejieni', open: 'Atvērt', edit: 'Mērķis un piezīme',
      settings: 'Iestatījumi', lang: 'Valoda', color: 'Krāsa', warn: 'Brīdināt par vīnu, ja paliek mazāk par (h)', full: 'pilns', order: 'Pilsētu secība', up: 'Uz augšu', down: 'Uz leju', total: 'Kopā', reset: 'Paneli atpakaļ vietā', d: 'd', h: 'h', m: 'min', fold: 'Sakļaut',
      level: 'līmenis', upTo: 'Uzlabot uz', max: 'Augstākais līmenis', upgrading: 'Tiek uzlabota', queue: 'Pievienot rindai', poor: 'Spēle rāda, ka uzlabot vēl nevar', busy: 'Ēka ir aizņemta', noLevel: 'Spēle nerāda līmeni',
      opening: 'Atver ēku…', pressed: 'Spēles poga nospiesta', refused: 'Spēle to tagad neatļauj, skaties ēkas logā', unsure: 'Spēles pogu neatradu, nekas nav nospiests', strange: 'Spēles poga ir citāda, nekas nav nospiests', stopped: 'Apturēts, nekas nav nospiests',
      noCost: 'Cenu redzēšu, kad ēka būs atvērta', enoughIn: 'Pietiks pēc', cap: 'neietilpst noliktavā', none: 'netiek ražots', falls: 'krājumi samazinās', never: 'Pilsēta pati nesaražos', show: 'Ko rādīt', icon: 'Ja panelis ir izslēgts, iestatījumus atver ar paplašinājuma ikonu pārlūka rīkjoslā.',
      sw: ['Panelis', 'Resursi panelī', 'Vīna laiks', 'Brīdinājums par vīnu', 'Būvniecības laiki', 'Mērķi', 'Piezīmes', 'Poga "Sūtīt uz šejieni"', 'Kopsumma', 'Izmaiņa stundā resursu joslā', 'Ēku līmeņi pilsētā', 'Uzlabošanas un rindas poga', 'Cik ilgi jāgaida trūkstošie resursi', 'Gaidīšanas laiks arī ēkas logā'] },
    en: { title: 'My empire', visit: 'Open this city once to see its resources', wine: 'Wine', forever: 'enough', empty: 'run out!', build: 'Building', idle: 'Nothing being built', done: 'finished',
      ago: 'ago', now: 'now', goal: 'Goal', note: 'Note', notePh: 'For example: Palace level 4', missing: 'Missing', ready: 'You have enough!', transport: 'Send goods here', open: 'Open', edit: 'Goal and note',
      settings: 'Settings', lang: 'Language', color: 'Colour', warn: 'Warn about wine below (h)', full: 'full', order: 'City order', up: 'Move up', down: 'Move down', total: 'Total', reset: 'Put panel back', d: 'd', h: 'h', m: 'min', fold: 'Fold',
      level: 'level', upTo: 'Upgrade to', max: 'Highest level', upgrading: 'Being upgraded', queue: 'Add to queue', poor: 'The game says it cannot be upgraded yet', busy: 'The building is busy', noLevel: 'The game does not show the level',
      opening: 'Opening the building…', pressed: 'Pressed the game’s button', refused: 'The game does not allow it now, see the building’s window', unsure: 'Did not find the game’s button, nothing was pressed', strange: 'The game’s button is a different one, nothing was pressed', stopped: 'Stopped, nothing was pressed',
      noCost: 'I will know the cost once the building has been opened', enoughIn: 'Enough in', cap: 'more than the warehouse holds', none: 'not produced here', falls: 'stock is shrinking', never: 'This city can’t produce it all', show: 'What to show', icon: 'When the panel is off, open the settings with the extension’s icon in the browser toolbar.',
      sw: ['The panel', 'Resources in the panel', 'Wine time', 'Wine warning', 'Building timers', 'Goals', 'Notes', '"Send goods here" button', 'Total', 'Hourly change in the resource bar', 'Building levels in the city', 'Upgrade and queue button', 'Waiting time for missing resources', 'Waiting time also in the building’s window'] },
  };
  const RES = [['wood', 'K', 'Koks', 'Wood'], ['wine', 'V', 'Vīns', 'Wine'], ['marble', 'M', 'Marmors', 'Marble'], ['glass', 'S', 'Stikls', 'Crystal'], ['sulfur', 'Sē', 'Sērs', 'Sulphur']];
  const SWITCHES = ['panel', 'res', 'wine', 'warn', 'build', 'goals', 'notes', 'send', 'total', 'rates', 'levels', 'upgrade', 'wait', 'side'];   // same order as the texts in sw
  const COLORS = { bronze: '#7c4a1b', sea: '#1d5f7a', olive: '#5b6b24', wine: '#7a2440' };

  /* ---------- saved data: separate for each game world ---------- */
  const KEY = 'world:' + location.hostname;
  const state = { cities: [], snap: {}, build: {}, notes: {}, goals: {}, costs: {}, order: [], cfg: { lang: 'auto', color: 'bronze', warn: 12, folded: false, x: null, y: null } };
  let loaded = false, fresh = false, current = null, queue = [], editing = null, settings = false, saveTimer = 0;
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { chrome.storage.local.set({ [KEY]: state }); } catch (e) { /* extension was reloaded */ } }, 300); };
  const on = (k) => !(state.cfg.off && state.cfg.off[k]);     // everything is on until you switch it off
  const lang = () => (state.cfg.lang !== 'auto' ? state.cfg.lang : /-lv\./.test(location.hostname) ? 'lv' : 'en');
  const t = (k) => TXT[lang()][k];
  const resName = (i) => RES[i][lang() === 'lv' ? 2 : 3];

  /* ---------- sums ---------- */
  function now(id) {                                        // last visit + production since then
    const s = state.snap[id];
    if (!s) return null;
    const h = (Date.now() - s.t) / 3600e3, perHour = [s.wood, 0, 0, 0, 0];
    if (s.goodType >= 1 && s.goodType <= 4) perHour[s.goodType] += s.good;
    perHour[1] -= s.wineUse;
    const res = s.res.map((v, i) => { const x = v + perHour[i] * h; return Math.max(0, s.max[i] ? Math.min(Math.max(s.max[i], v), x) : x); });
    return { res, perHour, max: s.max, t: s.t, wineH: perHour[1] < 0 ? res[1] / -perHour[1] : Infinity };
  }
  const n = (v) => Math.floor(v).toLocaleString('en-US');
  function span(sec) {
    sec = Math.max(0, sec);
    const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
    return d ? d + t('d') + ' ' + h + t('h') : h ? h + t('h') + ' ' + m + t('m') : Math.max(1, m) + ' ' + t('m');
  }
  // For each resource the city lacks: how long its own production needs for the rest, or why it never gets there.
  function waits(id, need) {
    const d = now(id);
    if (!d || !need) return null;
    return need.map((x, i) => {
      const miss = Math.ceil(x - d.res[i]);
      if (!(miss > 0)) return null;
      const why = d.max[i] && x > d.max[i] ? 'cap' : d.perHour[i] > 0 ? '' : d.perHour[i] < 0 ? 'falls' : 'none';
      return { i, miss, why, sec: why ? Infinity : miss / d.perHour[i] * 3600 };
    }).filter(Boolean);
  }
  const waitText = (w) => (w.why ? t(w.why) : span(w.sec));
  const waitAll = (ws) => { const m = Math.max(...ws.map((w) => w.sec)); return m === Infinity ? t('never') : t('enoughIn') + ' ' + span(m); };
  function builds(c) {
    const s = Date.now() / 1000, seen = [];
    (state.build[c.id] || []).forEach((b) => { if (b.done > s) seen.push({ name: b.name + ' → ' + (b.level + 1), done: b.done }); });
    if (!seen.length) queue.filter((q) => q.city === c.name && q.done > s).forEach((q) => seen.push({ name: '', done: q.done }));
    return seen.sort((a, b) => a.done - b.done);
  }
  function sorted() {
    const pos = (c) => { const i = state.order.indexOf(c.id); return i < 0 ? 999 : i; };
    return state.cities.map((c, i) => [c, i]).sort((a, b) => pos(a[0]) - pos(b[0]) || a[1] - b[1]).map((x) => x[0]);
  }

  /* ---------- the game's own buttons, pressed only when you click ---------- */
  function openCity(id) {
    if (id === current) return;
    const btn = document.querySelector('#js_citySelectContainer .dropDownButton');
    const li = document.querySelector('#dropDown_js_citySelectContainer li[selectvalue="' + CSS.escape(id) + '"]');
    if (!btn || !li) return;
    btn.click();                                            // the game accepts a choice only while its list is open
    let k = 0;
    const w = setInterval(() => { if (btn.classList.contains('active') || ++k > 12) { clearInterval(w); li.click(); } }, 30);
  }
  const transportLink = (id) => document.querySelector('#js_transportPanel .transportPanel_city[data-city-id="' + CSS.escape(id) + '"] .action_transport:not(.disabled)');

  /* ---------- drawing ---------- */
  const host = document.createElement('div');
  host.id = 'empire-panel-host';
  host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
  const root = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :host { all: initial; }
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    #p { position: fixed; width: 316px; max-height: calc(100vh - 16px); display: flex; flex-direction: column; background: #fbf1d3; color: #43260b; border: 1px solid var(--c); border-radius: 8px; box-shadow: 0 4px 18px rgba(40,20,0,.45); overflow: hidden; font-size: 13px; line-height: 1.35; }
    header { display: flex; align-items: center; background: var(--c); color: #fff6dc; cursor: move; user-select: none; touch-action: none; }
    header b { flex: 1; padding: 8px 10px; font-size: 14px; }
    button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
    button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible { outline: 2px solid #1d5f8a; outline-offset: 1px; }
    header button { width: 32px; height: 34px; font-size: 15px; }
    header button:hover { background: rgba(255,255,255,.16); }
    main { overflow-y: auto; }
    .city { padding: 8px 10px 9px; border-bottom: 1px solid #dfc793; }
    .city.on { background: #f5e2b0; }
    .top { display: flex; align-items: baseline; gap: 6px; }
    .name { font-weight: 700; font-size: 14px; padding: 0; text-align: left; }
    .name:hover { text-decoration: underline; }
    .dim { color: #7b5c36; font-size: 11px; }
    .top .dim:last-child { margin-left: auto; }
    .res { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; margin: 6px 0; }
    .res div { min-width: 0; font-variant-numeric: tabular-nums; font-size: 11.5px; font-weight: 700; }
    .res span { display: flex; align-items: center; gap: 2px; white-space: nowrap; }
    .res img { width: 16px; height: 13px; object-fit: contain; }
    .res i { font-style: normal; color: #7b5c36; }
    .bar { height: 4px; margin-top: 2px; background: #e6d3a2; border-radius: 2px; overflow: hidden; }
    .bar u { display: block; height: 100%; background: #6f8f3a; }
    .bar u.hi { background: #c98a1b; } .bar u.full { background: #b0301f; }
    .line { display: flex; justify-content: space-between; gap: 8px; }
    .bad { color: #a3261b; font-weight: 700; } .good { color: #45691a; font-weight: 700; }
    .acts { display: flex; gap: 6px; margin-top: 7px; }
    .btn { padding: 4px 9px; border: 1px solid #c39a57; border-radius: 5px; background: #fff9e6; font-size: 12px; }
    .btn:hover { background: #f1dba5; }
    .note { margin-top: 5px; padding: 4px 7px; background: #fff9e6; border-left: 3px solid var(--c); white-space: pre-wrap; overflow-wrap: anywhere; }
    .form { margin-top: 7px; display: grid; gap: 6px; }
    .form .g { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
    label { display: grid; gap: 2px; font-size: 11px; color: #7b5c36; }
    input, select, textarea { width: 100%; font: 12px Arial, sans-serif; color: #43260b; background: #fff; border: 1px solid #c39a57; border-radius: 4px; padding: 4px 5px; }
    textarea { resize: vertical; min-height: 44px; }
    .set { padding: 10px; display: grid; gap: 10px; }
    .sw { display: flex; gap: 8px; } .sw button { width: 28px; height: 28px; border-radius: 50%; border: 2px solid transparent; } .sw button.on { border-color: #43260b; box-shadow: inset 0 0 0 2px #fbf1d3; }
    .ord { display: flex; align-items: center; gap: 4px; } .ord span { flex: 1; color: #43260b; font-size: 13px; }
    .total { padding: 7px 10px; background: #f0dcaa; } .total .res { margin: 3px 0 0; }
    .tog { display: flex; align-items: center; gap: 7px; padding: 3px 0; font-size: 13px; color: #43260b; cursor: pointer; } .tog input { width: 15px; height: 15px; margin: 0; flex: none; }
    .hide { display: none; }
  `);
  root.adoptedStyleSheets = [sheet];
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
  const panel = el('div'); panel.id = 'p';
  root.appendChild(panel);

  function resRow(vals, max, per) {
    const r = el('div', 'res');
    vals.forEach((v, i) => {
      const d = el('div'), s = el('span'), im = el('img');
      im.alt = resName(i);
      im.onerror = () => im.replaceWith(el('i', '', RES[i][1]));
      im.src = location.origin + '/cdn/all/both/resources/icon_' + RES[i][0] + '.png';
      s.append(im, document.createTextNode(v >= 100000 ? n(v / 1000) + 'k' : n(v)));
      d.appendChild(s);
      d.title = resName(i) + ': ' + n(v) + (max && max[i] ? ' / ' + n(max[i]) : '') + (per && Math.round(per[i]) ? ' (' + (per[i] > 0 ? '+' : '−') + n(Math.abs(per[i])) + '/h)' : '');
      if (max && max[i]) {
        const b = el('div', 'bar'), u = el('u'), f = Math.min(1, v / max[i]);
        u.style.width = (f * 100).toFixed(1) + '%';
        if (f >= 0.97) u.className = 'full'; else if (f >= 0.85) u.className = 'hi';
        b.appendChild(u); d.appendChild(b);
      }
      r.appendChild(d);
    });
    return r;
  }
  function line(a, b, cls) { const l = el('div', 'line'); l.append(el('span', 'dim', a), el('span', cls || '', b)); return l; }

  function cityCard(c) {
    const card = el('div', 'city' + (c.id === current ? ' on' : '')), d = now(c.id);
    card.dataset.id = c.id;
    const head = el('div', 'top'), nm = el('button', 'name', c.name);
    nm.title = t('open'); nm.onclick = () => openCity(c.id);
    head.append(nm, el('span', 'dim', c.coords));
    if (d) { const a = (Date.now() - d.t) / 1000; head.appendChild(el('span', 'dim', a < 90 ? t('now') : lang() === 'lv' ? t('ago') + ' ' + span(a) : span(a) + ' ' + t('ago'))); }
    card.appendChild(head);
    if (d) {
      if (on('res')) card.appendChild(resRow(d.res, d.max, d.perHour));
      if (on('wine')) card.appendChild(line(t('wine'), d.wineH === Infinity ? t('forever') : d.res[1] < 1 ? t('empty') : span(d.wineH * 3600), on('warn') && d.wineH < state.cfg.warn ? 'bad' : ''));
    } else card.appendChild(el('div', 'dim', t('visit')));
    const bs = builds(c);
    if (!on('build')) { /* switched off */ } else if (bs.length) bs.forEach((b) => card.appendChild(line(t('build') + (b.name ? ': ' + b.name : ''), span(b.done - Date.now() / 1000))));
    else card.appendChild(line(t('build'), t('idle'), 'dim'));

    const g = state.goals[c.id];
    if (on('goals') && g && g.some((x) => x > 0) && d) {
      const miss = g.map((x, i) => Math.max(0, x - d.res[i])).map(Math.ceil), ws = on('wait') ? waits(c.id, g) : [];
      if (ws.length) {
        ws.forEach((w) => card.appendChild(line(t('missing') + ': ' + n(w.miss) + ' ' + resName(w.i).toLowerCase(), waitText(w))));
        if (ws.length > 1) card.appendChild(line(t('goal'), waitAll(ws)));
      } else
      card.appendChild(line(t('goal'), miss.some((x) => x > 0) ? t('missing') + ': ' + miss.map((x, i) => (x ? n(x) + ' ' + resName(i).toLowerCase() : '')).filter(Boolean).join(', ') : t('ready'), miss.some((x) => x > 0) ? '' : 'good'));
    }
    if (on('notes') && state.notes[c.id] && editing !== c.id) card.appendChild(el('div', 'note', state.notes[c.id]));
    const acts = el('div', 'acts'), ed = el('button', 'btn', t(on('goals') && on('notes') ? 'edit' : on('goals') ? 'goal' : 'note'));
    ed.setAttribute('aria-expanded', editing === c.id);
    ed.onclick = () => { editing = editing === c.id ? null : c.id; draw(true); };
    if (on('goals') || on('notes')) acts.appendChild(ed);
    if (on('send') && c.id !== current && transportLink(c.id)) { const tr = el('button', 'btn', t('transport')); tr.onclick = () => { const a = transportLink(c.id); if (a) a.click(); }; acts.appendChild(tr); }
    if (acts.childNodes.length) card.appendChild(acts);
    if (editing === c.id && (on('goals') || on('notes'))) {
      const f = el('div', 'form'), grid = el('div', 'g');
      RES.forEach((_, i) => {
        const l = el('label', '', resName(i)), x = el('input');
        x.type = 'number'; x.min = 0; x.value = (g && g[i]) || '';
        x.onchange = () => { const a = (state.goals[c.id] || [0, 0, 0, 0, 0]).slice(); a[i] = Math.max(0, Math.floor(+x.value || 0)); state.goals[c.id] = a; save(); };
        l.appendChild(x); grid.appendChild(l);
      });
      const l = el('label', '', t('note')), a = el('textarea');
      a.value = state.notes[c.id] || ''; a.placeholder = t('notePh'); a.maxLength = 600;
      a.oninput = () => { state.notes[c.id] = a.value.trim(); save(); };
      l.appendChild(a); if (on('goals')) f.append(grid); if (on('notes')) f.append(l); card.appendChild(f);
    }
    return card;
  }
  function settingsView() {
    const s = el('div', 'set');
    const l1 = el('label', '', t('lang')), sel = el('select');
    [['auto', 'Auto'], ['lv', 'Latviešu'], ['en', 'English']].forEach(([v, x]) => { const o = el('option', '', x); o.value = v; o.selected = state.cfg.lang === v; sel.appendChild(o); });
    sel.onchange = () => { state.cfg.lang = sel.value; save(); draw(true); };
    l1.appendChild(sel);
    const l2 = el('label', '', t('color')), sw = el('div', 'sw');
    Object.entries(COLORS).forEach(([k, v]) => { const b = el('button', state.cfg.color === k ? 'on' : ''); b.style.background = v; b.setAttribute('aria-label', k); b.onclick = () => { state.cfg.color = k; save(); draw(true); }; sw.appendChild(b); });
    l2.appendChild(sw);
    const l3 = el('label', '', t('warn')), w = el('input');
    w.type = 'number'; w.min = 0; w.max = 240; w.value = state.cfg.warn; w.onchange = () => { state.cfg.warn = Math.max(0, +w.value || 0); save(); };
    l3.appendChild(w);
    const l4 = el('div'); l4.appendChild(el('div', 'dim', t('order')));
    const cs = sorted();
    cs.forEach((c, i) => {
      const o = el('div', 'ord'); o.appendChild(el('span', '', c.name));
      [['▲', -1, 'up'], ['▼', 1, 'down']].forEach(([x, dir, k]) => { const b = el('button', 'btn', x); b.setAttribute('aria-label', t(k) + ': ' + c.name); b.disabled = !cs[i + dir]; b.onclick = () => { const ids = cs.map((q) => q.id); [ids[i], ids[i + dir]] = [ids[i + dir], ids[i]]; state.order = ids; save(); draw(true); }; o.appendChild(b); });
      l4.appendChild(o);
    });
    const r = el('button', 'btn', t('reset')); r.onclick = () => { state.cfg.x = state.cfg.y = null; save(); place(); };
    const l0 = el('div'); l0.appendChild(el('div', 'dim', t('show')));
    SWITCHES.forEach((k, i) => {
      const l = el('label', 'tog'), x = el('input');
      x.type = 'checkbox'; x.checked = on(k); x.dataset.k = k;
      x.onchange = () => { state.cfg.off = Object.assign({}, state.cfg.off, { [k]: !x.checked }); save(); rates(); drawLevels(); drawSide(); };
      l.append(x, el('span', '', t('sw')[i])); l0.appendChild(l);
    });
    l0.appendChild(el('div', 'dim', t('icon')));
    s.append(l0, l1, l2, l3, l4, r);
    return s;
  }
  function place() {
    const w = 316, h = Math.min(panel.offsetHeight || 40, innerHeight - 16);
    const x = state.cfg.x === null ? innerWidth - w - 60 : state.cfg.x, y = state.cfg.y === null ? 190 : state.cfg.y;
    panel.style.left = Math.max(0, Math.min(innerWidth - w, x)) + 'px';
    panel.style.top = Math.max(0, Math.min(Math.max(0, innerHeight - Math.min(h, 200)), y)) + 'px';
    panel.style.maxHeight = Math.max(160, innerHeight - parseFloat(panel.style.top) - 8) + 'px';
  }
  function draw(force) {
    // never redraw under your cursor while you are typing
    if (!force && root.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(root.activeElement.tagName)) return;
    panel.style.display = on('panel') || settings ? '' : 'none';
    const old = root.querySelector('main'), scroll = old ? old.scrollTop : 0;
    panel.style.setProperty('--c', COLORS[state.cfg.color] || COLORS.bronze);
    const head = el('header'), gear = el('button', '', '⚙'), fold = el('button', '', state.cfg.folded ? '+' : '−');
    gear.title = t('settings'); gear.setAttribute('aria-label', t('settings')); gear.onclick = () => { settings = !settings; state.cfg.folded = false; draw(true); };
    fold.title = t('fold'); fold.setAttribute('aria-label', t('fold')); fold.onclick = () => { state.cfg.folded = !state.cfg.folded; save(); draw(true); };
    head.append(el('b', '', t('title')), gear, fold);
    head.onpointerdown = drag;
    panel.replaceChildren(head);
    if (!state.cfg.folded) {
      const m = el('main');
      if (settings) m.appendChild(settingsView());
      else {
        const cs = sorted();
        cs.forEach((c) => m.appendChild(cityCard(c)));
        const all = cs.map((c) => now(c.id)).filter(Boolean);
        if (on('total') && all.length > 1) { const tt = el('div', 'total'); tt.append(el('b', '', t('total')), resRow([0, 1, 2, 3, 4].map((i) => all.reduce((a, d) => a + d.res[i], 0)))); m.appendChild(tt); }
      }
      panel.appendChild(m);
      m.scrollTop = scroll;
    }
    place();
  }
  function drag(e) {
    if (e.target.closest('button')) return;
    const r = panel.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    e.preventDefault();
    const move = (ev) => { state.cfg.x = ev.clientX - dx; state.cfg.y = Math.max(0, ev.clientY - dy); place(); };
    const up = () => { removeEventListener('pointermove', move, true); removeEventListener('pointerup', up, true); save(); };
    addEventListener('pointermove', move, true); addEventListener('pointerup', up, true);
  }

  /* ---------- hourly change under each amount in the game's own resource bar ---------- */
  const AMOUNTS = ['wood', 'wine', 'marble', 'crystal', 'sulfur'].map((k) => 'js_GlobalMenu_' + k);
  function rates() {                                        // fresh: the numbers belong to the city that is open now
    const d = on('rates') && fresh && current ? now(current) : null;
    AMOUNTS.forEach((id, i) => {
      const amount = document.getElementById(id), box = amount && amount.closest('li');
      if (!box) return;
      let tag = box.querySelector('.empire-panel-rate');
      const v = d ? Math.round(d.perHour[i]) : 0, full = v > 0 && d.max[i] > 0 && d.res[i] >= d.max[i];   // a full warehouse gains nothing
      const text = !v ? '' : full ? t('full') : (v > 0 ? '+' : '−') + n(Math.abs(v));
      if (!tag) {
        if (!text) return;
        tag = el('span', 'empire-panel-rate');
        // takes no room and no clicks, so the bar, its tooltips and its buttons stay as they were
        tag.style.cssText = 'position:absolute;pointer-events:none;white-space:nowrap;font:bold 11px/12px Arial,Helvetica,sans-serif';
        box.prepend(tag);
      }
      if (tag.textContent !== text) tag.textContent = text;
      tag.style.color = full ? '#7b5c36' : v > 0 ? '#3a6b12' : '#b0201a';
      const a = amount.getBoundingClientRect(), b = box.getBoundingClientRect();
      tag.style.left = Math.round(a.left - b.left) + 'px'; tag.style.top = Math.round(a.bottom - b.top) + 'px';
    });
  }

  /* ---------- level next to each building in the city, and its upgrade button on hover ---------- */
  const lv = { host: null, box: null, list: [], key: '', open: null, timer: 0, say: null, job: null };
  const lvSheet = new CSSStyleSheet();
  lvSheet.replaceSync(`
    :host { all: initial; }
    .b { position: absolute; font: bold 12px/18px Arial, Helvetica, sans-serif; white-space: nowrap; }
    .n { display: block; min-width: 20px; box-sizing: border-box; padding: 0 5px; text-align: center; border: 1px solid #7c4a1b; border-radius: 10px; background: #fbf1d3; color: #43260b; box-shadow: 0 1px 3px rgba(40,20,0,.5); cursor: default; }
    .n.up { background: #dcebc0; border-color: #45691a; color: #2f4c0e; } .n.top { background: #f3d179; }
    .t { display: none; position: absolute; left: 100%; top: -5px; padding-left: 4px; }
    .quiet .n { display: none; } .t small.w { display: flex; justify-content: space-between; gap: 10px; }
    .b.open { z-index: 2; } .b.open .t { display: block; }
    .t div { padding: 4px; background: #fbf1d3; color: #43260b; border: 1px solid #7c4a1b; border-radius: 6px; box-shadow: 0 2px 8px rgba(40,20,0,.45); }
    .t small { display: block; padding: 1px 4px; font: 11px/15px Arial, Helvetica, sans-serif; }
    button { display: block; width: 100%; font: bold 12px/18px Arial, Helvetica, sans-serif; padding: 2px 8px; color: #fff; background: #45691a; border: 1px solid #2f4c0e; border-radius: 4px; cursor: pointer; }
    button:hover { background: #56811f; } button:focus-visible { outline: 2px solid #1d5f8a; outline-offset: 1px; }
  `);
  const inWork = (b) => b.site || b.done > Date.now() / 1000;
  function openTip(pos, wait) {                             // a short wait, so the mouse can travel from the building to the button
    clearTimeout(lv.timer);
    if (pos === lv.open) return;
    lv.timer = setTimeout(() => { lv.open = pos; markTip(); }, wait);
  }
  function markTip() {
    if (lv.box) lv.box.querySelectorAll('.b').forEach((e) => e.classList.toggle('open', +e.dataset.pos === lv.open || !!lv.say && +e.dataset.pos === lv.say.pos));
  }
  function say(pos, key, more) {
    const s = lv.say = { pos, key, more };
    drawLevels();
    if (key !== 'opening') setTimeout(() => { if (lv.say === s) { lv.say = null; drawLevels(); } }, key === 'strange' ? 20000 : 6000);
  }
  // The game's own upgrade button, only when its address is for exactly this building in this city.
  // While something is being built, the same button adds to the game's queue. The level in it may then be higher, if this building is already in there.
  function gameButton(b, city, queued) {
    const a = document.querySelector('#buildingUpgrade #js_buildingUpgradeButton, #buildingUpgrade li.upgrade a');
    if (!a) return null;
    let q;
    try { q = new URL(a.getAttribute('href') || '', location.origin + '/').searchParams; } catch (e) { return null; }
    if (q.get('position') !== String(b.pos) || q.has('cityId') && q.get('cityId') !== city) return null;
    if (q.has('level') && !(queued ? +q.get('level') >= b.level : q.get('level') === String(b.level))) return null;
    return { a, off: a.classList.contains('disabled'), ok: q.get('action') === 'UpgradeExistingBuilding', kind: (q.get('action') || q.get('view') || '?').slice(0, 40) };
  }
  // What the next level costs, read from a building's window while you have it open and remembered. The game shows it nowhere else.
  function learnCost() {
    const box = document.getElementById('buildingUpgrade'), ul = box && box.querySelector('ul.resources');
    if (!ul || !current || !lv.list.length) return;
    const spots = new Set(); let level = null;
    for (const a of box.querySelectorAll('a[href]')) {
      let q; try { q = new URL(a.getAttribute('href'), location.origin + '/').searchParams; } catch (e) { continue; }
      if (!q.has('position')) continue;
      if (q.has('cityId') && q.get('cityId') !== current) return;
      spots.add(+q.get('position'));
      if (q.get('action') === 'UpgradeExistingBuilding' && /^\d+$/.test(q.get('level') || '')) level = +q.get('level');
    }
    if (level === null) {
      const m = /\d+/.exec((box.querySelector('.buildingLevel') || ul).textContent);
      if (!m || !box.querySelector('.buildingLevel') || box.classList.contains('upgrading')) return;
      level = +m[0];
    }
    let b = null;
    if (spots.size === 1) b = lv.list.find((x) => spots.has(x.pos));
    else if (!spots.size) {                                 // no address in the window: only if just one building fits
      const fit = lv.list.filter((x) => x.level === level && (document.getElementById(x.type) || document.getElementById(x.type + '_c')));
      if (fit.length === 1) b = fit[0];
    }
    if (!b || level < b.level) return;
    const need = readNeed(ul);
    if (!need) return;
    const c = state.costs[current] || (state.costs[current] = {}), was = JSON.stringify(c[b.pos]), v = { level, need };
    if (was !== JSON.stringify(v)) { c[b.pos] = v; save(); }
  }
  function readNeed(ul) {                                   // the costs listed in the window, null if they can't be read for sure
    const need = [0, 0, 0, 0, 0]; let found = false;
    for (const li of ul.children) {
      const i = ['wood', 'wine', 'marble', 'glass', 'sulfur'].findIndex((k) => li.classList.contains(k) || k === 'glass' && li.classList.contains('crystal'));
      if (i < 0) continue;
      const m = [li.title, li.textContent].map((x) => /(\d[\d.,\s]*)([a-z]?)/i.exec(x || '')).find(Boolean);
      if (!m || m[2]) return null;                               // no number, or a shortened one such as 12k
      need[i] = +m[1].replace(/\D/g, ''); found = true;
    }
    return found ? need : null;
  }
  function waitRows(box, ws) {
    ws.forEach((w) => { const s = box.appendChild(el('small', 'w')); s.append(el('span', '', t('missing') + ': ' + n(w.miss) + ' ' + resName(w.i).toLowerCase()), el('span', '', waitText(w))); });
    if (ws.length > 1) box.appendChild(el('small', '', waitAll(ws)));
  }
  // The same lines under the costs in the left column of an open building window.
  const sideSheet = new CSSStyleSheet();
  sideSheet.replaceSync(`
    :host { all: initial; }
    small { display: block; font: 11px/15px Arial, Helvetica, sans-serif; color: #43260b; text-align: left; }
    small.w { display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: 8px; } small.w span + span { margin-left: auto; font-weight: bold; }
  `);
  const side = { host: null, key: '' };
  function drawSide() {
    const box = document.getElementById('buildingUpgrade'), ul = box && box.querySelector('ul.resources');
    // an open window of another city: these are not its resources
    const other = box && [...box.querySelectorAll('a[href*="cityId="]')].some((a) => (/[?&]cityId=(\d+)/.exec(a.getAttribute('href')) || [])[1] !== current);
    const ws = loaded && on('side') && ul && current && fresh && !other && waits(current, readNeed(ul)) || [];
    if (!ws.length) { if (side.host) side.host.remove(); side.key = ''; return; }
    if (!side.host) { side.host = document.createElement('div'); side.host.id = 'empire-panel-side'; side.host.style.cssText = 'display:block;clear:both;box-sizing:border-box;padding:2px 10px 6px';   // inline, or the game's own reset wins
      side.host.attachShadow({ mode: 'open' }).adoptedStyleSheets = [sideSheet]; }
    if (box.nextSibling !== side.host) box.after(side.host);
    const key = JSON.stringify([lang(), ws.map((w) => [w.i, w.miss, waitText(w)])]);
    if (key === side.key) return;
    side.key = key;
    side.host.shadowRoot.replaceChildren(); waitRows(side.host.shadowRoot, ws);
  }
  setInterval(drawSide, 400);                               // the game swaps the window's content without telling
  function costOf(b) {
    const c = (state.costs[current] || {})[b.pos];
    return c && c.level >= b.level + (inWork(b) ? 1 : 0) ? c.need : null;
  }
  // One click on our button: open the building as a click on it would, then press the game's own button once. Never twice, never later.
  function upgrade(b, queued) {
    const link = document.getElementById('js_CityPosition' + b.pos + 'Link'), city = current;
    if (lv.job || !link || !city) return;
    const end = (key, more) => { clearInterval(lv.job); lv.job = null; removeEventListener('pointerdown', stop, true); removeEventListener('keydown', stop, true); say(b.pos, key, more); };
    const stop = (e) => { if (e.target !== lv.host) end('stopped'); };   // you did something else meanwhile; a double click is not that
    const look = () => {
      if (current !== city || document.body.id !== 'city') return end('stopped');
      const g = gameButton(b, city, queued);
      if (g && g.off) return end('refused');
      if (g && g.ok) { end('pressed'); g.a.click(); return; }
      if (Date.now() - t0 > 8000) { if (g) end('strange', ' (' + g.kind + ')'); else end('unsure'); }
    };
    const t0 = Date.now();
    say(b.pos, 'opening');
    lv.job = setInterval(look, 150);
    addEventListener('pointerdown', stop, true); addEventListener('keydown', stop, true);
    if (!gameButton(b, city, queued)) link.click();
  }
  function levels(d) {
    lv.list = d.buildings && d.current && d.buildings.id === d.current && document.body.id === 'city' ? d.buildings.list : [];
    learnCost();
    drawLevels();
  }
  function drawLevels() {
    const map = document.getElementById('worldmap'), loc = document.getElementById('locations');
    if (!lv.list.length || !map || !loc || !(on('levels') || on('upgrade') || on('wait'))) { if (lv.host) lv.host.remove(); lv.key = ''; return; }
    if (!lv.host) {
      lv.host = document.createElement('div'); lv.host.id = 'empire-panel-levels';
      const r = lv.host.attachShadow({ mode: 'open' }); r.adoptedStyleSheets = [lvSheet];
      lv.box = r.appendChild(el('div'));
    }
    if (lv.host.parentNode !== map) map.appendChild(lv.host);
    const spots = lv.list.map((b) => {                      // the middle of the clickable part of the building
      const p = document.getElementById('position' + b.pos), a = document.getElementById('js_CityPosition' + b.pos + 'Link');
      if (!p || !a) return null;
      return { b, need: costOf(b), ws: on('wait') && !b.top && waits(current, costOf(b)) || [], x: p.offsetLeft + a.offsetLeft + a.offsetWidth / 2, y: p.offsetTop + a.offsetTop + a.offsetHeight / 2 };
    }).filter(Boolean);
    const any = lv.list.some(inWork), min = Math.floor(Date.now() / 60000);
    const key = JSON.stringify([lang(), loc.offsetLeft, loc.offsetTop, any && min, lv.say, state.cfg.off, spots.map((s) => [s.b, s.x, s.y, !!s.need, s.ws.map(waitText), inWork(s.b)])]);
    if (key === lv.key || lv.box.querySelector('button:active')) return;   // never swap the button while you press it
    lv.key = key;
    lv.host.style.cssText = 'position:absolute;z-index:400;width:0;height:0;left:' + loc.offsetLeft + 'px;top:' + loc.offsetTop + 'px';
    lv.box.replaceChildren(...spots.map(({ b, need, ws, x, y }) => {
      const e = el('div', 'b' + (on('levels') ? '' : ' quiet')), work = inWork(b), left = b.done - Date.now() / 1000;
      e.dataset.pos = b.pos; e.style.left = Math.round(x + 12) + 'px'; e.style.top = Math.round(y - 16) + 'px';
      const num = el('span', 'n' + (work ? ' up' : b.top ? ' top' : ''), (b.known ? b.level : '?') + (work ? ' ▲' : ''));
      num.setAttribute('aria-label', b.name + ', ' + t('level') + ' ' + (b.known ? b.level : '?'));
      const tip = el('div', 't'), c = el('div'), both = on('levels') || on('upgrade'), note = (k, more) => both && c.appendChild(el('small', '', t(k) + (more || '')));
      if (lv.say && lv.say.pos === b.pos) note(lv.say.key, lv.say.more);
      else if (b.top) note('max');
      else if (!b.known) note('noLevel');
      else {
        if (work) note('upgrading', left > 0 ? ': ' + span(left) : '');
        const u = el('button', '', any ? '+ ' + t('queue') : '▲ ' + t('upTo') + ' ' + (b.level + 1));
        // without these the game would take the press as a click or a drag on the map
        ['pointerdown', 'mousedown', 'mouseup'].forEach((k) => u.addEventListener(k, (ev) => ev.stopPropagation()));
        u.addEventListener('click', (ev) => { ev.stopPropagation(); if (ev.isTrusted) upgrade(b, any); });
        if (on('upgrade')) c.appendChild(u);
        if (b.busy && !work) note('busy'); else if (b.can === false && !any && !ws.length) note('poor');   // the game's button decides, this may be out of date
      }
      if (!b.top && b.known) {
        waitRows(c, ws);
        if (on('wait') && !need && b.can !== true) c.appendChild(el('small', '', t('noCost')));
      }
      e.append(num); if (c.childNodes.length) { tip.appendChild(c); e.append(tip); }
      e.addEventListener('mouseenter', () => openTip(b.pos, 0));
      return e;
    }));
    markTip();
  }
  document.addEventListener('mouseover', (e) => {
    if (e.target === lv.host) { clearTimeout(lv.timer); return; }
    const p = lv.list.length && e.target.closest && e.target.closest('#locations [id^="position"]');
    const pos = p && lv.list.some((b) => 'position' + b.pos === p.id) ? +p.id.slice(8) : null;
    openTip(pos, lv.open === null ? 60 : 350);
  });

  /* ---------- data from page.js ---------- */
  addEventListener('message', (e) => {
    if (e.source !== window || e.origin !== location.origin || !e.data || e.data.source !== 'empire-panel') return;
    const d = e.data.data;
    if (!loaded || !d || !Array.isArray(d.cities)) return;   // first your saved settings, or a save would wipe them
    const before = JSON.stringify([current, state.cities]);
    state.cities = d.cities; current = d.current; queue = d.queue || [];
    if (d.city && d.current) state.snap[d.current] = Object.assign({ t: Date.now() }, d.city);
    if (d.buildings) state.build[d.buildings.id] = d.buildings.list;
    save();
    fresh = !!d.city; rates();
    levels(d);
    if (before !== JSON.stringify([current, state.cities]) || !drawnCity) { drawnCity = !!d.city; draw(); }
  });
  let drawnCity = false;

  // the toolbar icon opens and closes the settings, also when the panel is switched off
  chrome.runtime.onMessage.addListener((m) => { if (m === 'empire-panel-settings' && loaded) { settings = !settings || state.cfg.folded; state.cfg.folded = false; draw(true); } });
  chrome.runtime.sendMessage('empire-panel-here').catch(() => { /* the icon stays grey */ });

  // typing in the panel must not trigger the game's keyboard shortcuts
  ['keydown', 'keyup', 'keypress'].forEach((k) => host.addEventListener(k, (e) => e.stopPropagation()));
  addEventListener('resize', place);
  chrome.storage.local.get(KEY).then((s) => {
    const v = s[KEY];
    loaded = true;
    if (v) { Object.assign(state, v, { cfg: Object.assign(state.cfg, v.cfg), cities: state.cities.length ? state.cities : v.cities || [], snap: Object.assign({}, v.snap, state.snap), build: Object.assign({}, v.build, state.build) }); }
    document.documentElement.appendChild(host);
    draw(true);
    setInterval(() => draw(), 10000);
  });
})();
