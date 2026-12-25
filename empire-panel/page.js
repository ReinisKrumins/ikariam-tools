// Runs next to the game and only READS what the game has already loaded for the open city.
// It sends nothing to the server and changes nothing. The numbers go to panel.js.
(() => {
  'use strict';
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  // yes / no / the game doesn't say (null)
  const flag = (v) => (v === true || v === 1 || v === '1' || v === 'true' ? true : v === false || v === 0 || v === '0' || v === 'false' ? false : null);
  const KEYS = ['resource', '1', '2', '3', '4'];              // wood, wine, marble, crystal, sulphur
  let lastId = null;
  // The game's own tooltip on the wine amount shows what the tavern uses per hour. Prefer that number, so ours is the same.
  function wineUse(m) {
    const e = document.getElementById('js_GlobalMenu_WineConsumption'), x = e ? e.textContent.trim() : '';
    return /^\d[\d.,\s]*$/.test(x) ? num(x.replace(/\D/g, '')) : num(m.wineSpendings);
  }

  function read() {
    const ik = window.ikariam, m = ik && ik.model, rel = m && m.relatedCityData;
    if (!rel) return;
    const cities = Object.keys(rel).filter((k) => /^city_\d+$/.test(k) && rel[k] && rel[k].relationship === 'ownCity')
      .map((k) => ({ id: String(rel[k].id), name: String(rel[k].name || ''), coords: String(rel[k].coords || '').trim(), good: num(rel[k].tradegood) }));
    if (!cities.length) return;
    const out = { cities, current: null, city: null, buildings: null, queue: [] };
    const sel = rel[rel.selectedCity];
    if (sel && sel.relationship === 'ownCity') {
      out.current = String(sel.id);
      const cur = m.currentResources, max = m.maxResourcesWithModifier || m.maxResources;
      // right after switching city the game may still hold the old numbers: wait for the next round
      if (cur && lastId === out.current) {
        out.city = {
          res: KEYS.map((k) => num(cur[k])), max: KEYS.map((k) => num(max && max[k])),
          wood: num(m.resourceProduction) * 3600, good: num(m.tradegoodProduction) * 3600,   // the game counts per second
          goodType: num(m.producedTradegood), wineUse: wineUse(m),                            // per hour
        };
      }
      lastId = out.current;
    }
    try {
      const s = ik.getScreen().data;
      if (s && Array.isArray(s.position) && cities.some((c) => c.id === String(s.id))) {
        out.buildings = { id: String(s.id), list: s.position.map((p, i) => ({ p, i })).filter(({ p }) => p && p.building && !/buildingGround/.test(p.building))
          .map(({ p, i }) => ({ pos: i, type: String(p.building).replace('constructionSite', '').trim().split(/\s+/)[0], name: String(p.name || p.building), level: num(p.level), done: num(p.completed),
            known: /^\d+$/.test(String(p.level)), site: /constructionSite/.test(p.building), can: flag(p.canUpgrade), busy: flag(p.isBusy), top: flag(p.isMaxLevel) })) };
      }
    } catch (e) { /* not a city view */ }
    out.queue = (Array.isArray(m.queueETA) ? m.queueETA : []).filter((e) => e && num(e.timestamp)).map((e) => ({ city: String(e.cityName || ''), done: num(e.timestamp) }));
    window.postMessage({ source: 'empire-panel', data: out }, location.origin);
  }
  setInterval(() => { try { read(); } catch (e) { /* the game is reloading */ } }, 1500);
  read();
})();
