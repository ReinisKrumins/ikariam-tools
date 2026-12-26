"""Unit tables stay inside their box on a phone, and frames go around their lists. Needs no fixtures."""

import asyncio
import os
from pathlib import Path
from playwright.async_api import async_playwright

SCRIPT = Path(__file__).parent.parent / 'phone-view/ikariam-phone-view.user.js'
CELLS = '<td><div style="width:50px;height:50px;margin:auto"></div></td>'
PAGE = f"""<!DOCTYPE html><html><head><style>
.content {{ overflow:hidden }} .stats li {{ float:left; width:296px; height:38px }}
.table01 {{ table-layout:fixed }} td {{ border:2px solid #ccc; padding:4px 5px; width:63px }}
.buildingDescription {{ border:3px solid #a63 }}
</style></head><body id="city"><div id="container"><div id="worldview"></div>
<div class="templateView" id="units_c"><div class="mainContentBox" id="units"><div class="mainHeader"><h3>Units</h3></div>
<div class="mainContentScroll"><div class="mainContent">
<div class="buildingDescription"><p>Text</p><ul class="stats"><li>Land</li><li>Sea</li></ul></div>
<div class="contentBox01h"><h3 class="header">Units</h3><div class="content"><table class="table01" id="wide"><tr>{CELLS * 9}</tr></table>
<table class="table01" id="small"><tr>{CELLS * 3}</tr></table></div></div>
</div></div></div></div></div></body></html>"""
MEASURE = """() => {
  const box = (selector) => document.querySelector(selector).getBoundingClientRect();
  return { wide: box('#wide').right, small: box('#small').width / box('#small td').width, content: box('.content').right,
    list: box('.stats li:last-child').bottom, frame: box('.buildingDescription').bottom };
}"""


async def answer(route):
    if route.request.resource_type == 'document':
        await route.fulfill(body=PAGE, content_type='text/html')
    else:
        await route.fulfill(status=404, body='')


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )

        async def check(width, height):
            page = await browser.new_page(
                viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True
            )
            await page.add_init_script(SCRIPT.read_text(encoding='utf-8'))
            await page.route('**/*', answer)
            await page.goto('https://s1-en.ikariam.gameforge.com/')
            await page.wait_for_timeout(900)
            sizes = await page.evaluate(MEASURE)
            assert sizes['wide'] <= sizes['content'] + 1, ('table cut off', width, sizes)
            assert sizes['list'] <= sizes['frame'], ('list outside its frame', width, sizes)

        await asyncio.gather(
            *(check(*screen) for screen in ((430, 739), (375, 630), (320, 560), (844, 340)))
        )
        await browser.close()
    print('OK')


asyncio.run(main())
