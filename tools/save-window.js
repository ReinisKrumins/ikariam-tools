// Paste this into the browser's console on the game's page. A button appears that saves the open
// game window as a file and, the first time, the game's styling. The files are for the tests:
// put them in tests/fixtures and never publish them.
(() => {
  const SKIPPED_WINDOWS = /diplomacy|message|chat|options|avatar/i;
  const GAME_ADDRESSES = /ikariam|gfsrv|gameforge/;

  function saveFile(name, text) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text]));
    link.download = name;
    link.click();
  }

  // The window's HTML without scripts, hidden values, typed texts and long session codes.
  function copyWithoutPrivate(element) {
    const copy = element.cloneNode(true);
    const unwanted = 'script,iframe,input[type=hidden],input[type=password],input[type=email]';
    copy.querySelectorAll(unwanted).forEach((part) => part.remove());
    copy.querySelectorAll('textarea').forEach((textarea) => {
      textarea.textContent = '';
    });
    return copy.outerHTML.replace(/[0-9a-f]{16,}/gi, 'REMOVED');
  }

  async function readStyles() {
    let styles = '';
    for (const sheet of document.styleSheets) {
      if (sheet.href && !GAME_ADDRESSES.test(sheet.href)) {
        continue;
      }
      try {
        const rules = [...sheet.cssRules].map((rule) => rule.cssText).join('\n');
        styles += '\n/* ' + (sheet.href || 'inline') + ' */\n' + rules;
      } catch {
        // the browser hides the rules of a sheet from another address, so fetch the file
        try {
          const response = await fetch(sheet.href);
          styles += '\n/* ' + sheet.href + ' */\n' + (await response.text());
        } catch {
          styles += '\n/* BLOCKED ' + sheet.href + ' */\n';
        }
      }
    }
    return styles;
  }

  document.getElementById('ipvSave')?.remove();
  const button = document.createElement('button');
  button.id = 'ipvSave';
  button.textContent = 'Save this window';
  button.style.cssText =
    'position:fixed;left:50%;bottom:12px;z-index:2147483647;padding:14px 22px;font:bold 16px sans-serif;background:#1d5f8a;color:#fff;border:0;border-radius:8px';

  let areStylesSaved = false;
  button.onclick = async () => {
    const selector = '.templateView, #multiPopup, #popupMessage, #sidebar, #leftMenu';
    const openParts = [...document.querySelectorAll(selector)].filter(
      (part) => part.offsetHeight || part.children.length,
    );
    const gameWindow = openParts.find((part) => part.matches('.templateView'));
    const id = gameWindow ? gameWindow.id : 'no-window';
    if (SKIPPED_WINDOWS.test(id)) {
      button.textContent = 'Skipped: private window';
      return;
    }
    const body = `<body id="${document.body.id}" class="${document.body.className}">\n`;
    saveFile('ikariam-' + id + '.txt', body + openParts.map(copyWithoutPrivate).join('\n\n'));
    if (!areStylesSaved) {
      areStylesSaved = true;
      const styles = await readStyles();
      setTimeout(() => saveFile('ikariam-styles.txt', styles), 800);
    }
    button.textContent = 'Saved ' + id + ' - open the next one';
  };
  document.body.append(button);
})();
