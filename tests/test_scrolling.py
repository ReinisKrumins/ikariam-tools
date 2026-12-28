"""A long window stays where it was scrolled to while the game keeps changing the page.

Uses a small invented page, no fixtures or network.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

SCRIPT = (Path(__file__).parent.parent / 'phone-view/ikariam-phone-view.user.js').read_text(
    encoding='utf-8'
)
BOXES = ''.join(
    f'<div class="contentBox01h"><h3 class="header">Box {number}</h3><div class="content">'
    f'<p style="height:300px">Unit</p></div></div>'
    for number in range(8)
)
# The browser must not correct the scroll place by itself: Safari doesn't.
PAGE = f"""<!DOCTYPE html><html><head><style>* {{ overflow-anchor:none }}</style></head>
<body id="city"><div id="container"><div id="worldview"></div><div id="ticker"></div>
<div class="templateView" id="barracks_c"><div class="mainContentBox" id="barracks"><div class="mainHeader">
<h3>Barracks</h3></div><div class="mainContentScroll"><div class="mainContent">
<div class="contentBox01h" id="empty"><div style="display:none">Hidden</div></div>{BOXES}
</div></div></div></div></div></body></html>"""

# Changes the page like the game does, and reports how far the window's content moved and grew.
CHANGE = """async (isRolling) => {
  const gameWindow = document.querySelector('.mainContentBox');
  const ticker = document.querySelector('#ticker');
  const unit = document.querySelectorAll('.contentBox01h')[6];
  const height = gameWindow.scrollHeight;
  gameWindow.scrollTop = 900;
  const start = unit.getBoundingClientRect().top + gameWindow.scrollTop;
  let furthest = 0;
  let styleChanges = 0;
  const watcher = new MutationObserver((changes) => { styleChanges += changes.length; });
  watcher.observe(gameWindow, { subtree: true, childList: true, attributes: true });
  for (let step = 0; step < 30; step++) {
    if (step % 5 === 0) { ticker.innerHTML = `<b>${step}</b>`; }
    if (isRolling) { gameWindow.scrollTop += 4; }
    if (isRolling && step === 10) {
      unit.insertAdjacentHTML('beforeend', '<div style="height:400px;width:900px">Wide</div>');
      watcher.takeRecords();
    }
    await new Promise((resolve) => setTimeout(resolve, 40));
    furthest = Math.max(furthest,
      Math.abs(unit.getBoundingClientRect().top + gameWindow.scrollTop - start));
  }
  watcher.disconnect();
  return { furthest, styleChanges, grown: gameWindow.scrollHeight - height };
}"""


async def open_page(browser, width, height):
    page = await browser.new_page(
        viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True
    )

    async def answer(route):
        if route.request.resource_type == 'document':
            await route.fulfill(body=PAGE, content_type='text/html')
        else:
            await route.fulfill(status=404, body='')

    await page.add_init_script(SCRIPT)
    await page.route('**/*', answer)
    await page.goto('https://s1-en.ikariam.gameforge.com/')
    await page.wait_for_timeout(800)
    return page


async def check_place(browser, width, height):
    page = await open_page(browser, width, height)
    result = await page.evaluate(CHANGE, False)
    assert result['furthest'] < 1 and result['grown'] == 0, ('the window moved', result)


async def check_rolling(browser):
    page = await open_page(browser, 430, 739)
    result = await page.evaluate(CHANGE, True)
    assert result['furthest'] < 1 and result['styleChanges'] == 0, (
        'something moved during scrolling',
        result,
    )
    # what came meanwhile is fitted once the window stands still
    await page.wait_for_timeout(600)
    too_wide = await page.evaluate(
        """() => { const gameWindow = document.querySelector('.mainContentBox');
        return gameWindow.scrollWidth / gameWindow.clientWidth; }"""
    )
    assert too_wide < 1.02, ('new content was not fitted', too_wide)


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )
        await asyncio.gather(
            check_place(browser, 430, 739),
            check_place(browser, 932, 320),
            check_rolling(browser),
        )
        await browser.close()
    print('OK')


asyncio.run(main())
