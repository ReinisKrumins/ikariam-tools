(() => {
  document.getElementById('ipvSave')?.remove();
  const b = document.createElement('button');
  b.id = 'ipvSave'; b.textContent = 'Save this window';
  b.style.cssText = 'position:fixed;left:50%;bottom:12px;z-index:2147483647;padding:14px 22px;font:bold 16px sans-serif;background:#1d5f8a;color:#fff;border:0;border-radius:8px';
  const save = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); };
  const clean = (e) => {
    const c = e.cloneNode(true);
    c.querySelectorAll('script,iframe,input[type=hidden],input[type=password],input[type=email]').forEach((x) => x.remove());
    c.querySelectorAll('textarea').forEach((x) => { x.textContent = ''; });
    return c.outerHTML.replace(/[0-9a-f]{16,}/gi, 'REMOVED');
  };
  let css = false;
  b.onclick = async () => {
    const seen = [...document.querySelectorAll('.templateView, #multiPopup, #popupMessage, #sidebar, #leftMenu')].filter((e) => e.offsetHeight || e.children.length);
    const w = seen.find((e) => e.matches('.templateView')), id = w ? w.id : 'no-window';
    if (/diplomacy|message|chat|options|avatar/i.test(id)) { b.textContent = 'Skipped: private window'; return; }
    save('ikariam-' + id + '.txt', '<body id="' + document.body.id + '" class="' + document.body.className + '">\n' + seen.map(clean).join('\n\n'));
    if (!css) {
      css = true;
      let out = '';
      for (const s of document.styleSheets) {
        if (s.href && !/ikariam|gfsrv|gameforge/.test(s.href)) continue;
        try { out += '\n/* ' + (s.href || 'inline') + ' */\n' + [...s.cssRules].map((r) => r.cssText).join('\n'); }
        catch { try { out += '\n/* ' + s.href + ' */\n' + await (await fetch(s.href)).text(); } catch { out += '\n/* BLOCKED ' + s.href + ' */\n'; } }
      }
      setTimeout(() => save('ikariam-styles.txt', out), 800);
    }
    b.textContent = 'Saved ' + id + ' - open the next one';
  };
  document.body.append(b);
})();
