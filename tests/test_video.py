"""The amphitheatre's video fills the screen's width, and the page inside its frame knows its real size.

Uses a small invented page, no fixtures or network.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

SCRIPT = Path(__file__).parent.parent / 'phone-view/ikariam-phone-view.user.js'
PAGE = """<!DOCTYPE html><html><head><style>
.theater_rewards_bg { min-height:700px; overflow:hidden } #playerControls { width:640px; height:40px }
.playbox { position:absolute; top:150px; left:140px; width:400px; height:120px }
</style></head><body id="city"><div id="container"><div id="worldview"></div>
<div class="templateView" id="cinema_c"><div class="mainContentBox" id="cinema"><div class="mainHeader"><h3>X</h3></div>
<div class="mainContentScroll"><div class="mainContent"><div class="contentBox01h" id="box"><h3 class="header">X</h3>
<div class="content theater_rewards_bg"><div id="playerBox">
<iframe id="player" width="640" height="408" srcdoc="<p>Video</p>"></iframe>
<div id="playerControls">0:07 / 0:57</div><div class="playbox">Your bonus</div></div></div></div>
</div></div></div></div></div></body></html>"""
MEASURE = """() => {
  const box = (selector) => document.querySelector(selector).getBoundingClientRect();
  return { player: box('#player'), controls: box('#playerControls'), bonus: box('.playbox'), box: box('#box'),
    inside: document.querySelector('#player').contentWindow.innerWidth };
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
            player, bonus = sizes['player'], sizes['bonus']
            if width < height:
                assert player['width'] > width * 0.9, ('video too narrow', sizes)
            assert player['height'] < height, ('video higher than the screen', sizes)
            assert abs(player['width'] / player['height'] - 16 / 9) < 0.05, ('proportions', sizes)
            # Safari draws the video too small when these two differ
            assert abs(sizes['inside'] - player['width']) < 5, ('zoom inside the frame', sizes)
            assert player['bottom'] <= sizes['controls']['top'] + 1, ('time over the video', sizes)
            assert sizes['controls']['bottom'] <= bonus['top'], ('bonus over the time', sizes)
            assert 0 <= sizes['box']['bottom'] - bonus['bottom'] < 60, ('empty space', sizes)

        await asyncio.gather(*(check(*screen) for screen in ((430, 739), (375, 630), (932, 320))))
        await browser.close()
    print('OK')


asyncio.run(main())
