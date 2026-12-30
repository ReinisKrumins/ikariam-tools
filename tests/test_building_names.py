"""More > Building names and levels writes the names on the city.

Uses a small invented page, no fixtures or network. Screenshots go to tests/out.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

HERE = Path(__file__).parent
OUT = HERE / 'out'
SCRIPT = (HERE.parent / 'phone-view/ikariam-phone-view.user.js').read_text(encoding='utf-8')
BUILDINGS = [
    (0, 'building townHall level8', 'Town hall (8)', 600, 400, ''),
    (1, 'building port level3', 'Trading port (3)', 420, 640, 'timetofinish'),
    (2, 'building buildingGround', 'Free building space', 800, 640, ''),
    (3, 'lockedPosition', 'Research bureaucracy first', 800, 400, ''),
    (4, 'building constructionSite', 'Tavern (Being built)', 600, 640, ''),
]


def make_building(position, kind, title, left, top, sign):
    return f"""<div id="position{position}" class="position{position} {kind}"
 style="position:absolute;left:{left}px;top:{top}px;width:86px;height:43px;background:#b5482f">
<a id="js_CityPosition{position}Link" title="{title}" href="#" style="position:absolute;inset:0"
 onclick="window.tapped = {position}; return false"></a></div>
<div id="js_CityPosition{position}Countdown" class="{sign}"></div>
<div id="js_CityPosition{position}Scroll" class="cityScroll timetofinish">game's own</div>"""


PAGE = f"""<!doctype html><html><head><title>x</title></head><body id="city"><div id="container">
<div id="js_citySelectContainer"><a class="dropDownButton">Sample</a></div>
<ul id="js_viewCityMenu"><li><span id="toggleBuildingInfos">Game's switch</span></li></ul>
<div id="worldview"><div id="scrollcover"><div id="worldmap" style="width:1400px;height:1100px">
<div id="locations">{''.join(make_building(*building) for building in BUILDINGS)}</div>
</div></div></div></div></body></html>"""
NAMES = "() => [...document.querySelectorAll('#ipv-names > div')].map((label) => label.innerText)"
EXPECTED = ['Town hall 8', 'Trading port 3', 'Tavern (Being built)']
SWITCH = '#ipv-sheet .item:has-text("Building names and levels")'


async def flip_switch(page):
    await page.tap('#ipv-nav button >> nth=4')
    assert not await page.locator("#ipv-sheet >> text=Game's switch").count()
    await page.tap(SWITCH)
    await page.wait_for_timeout(200)


async def main():
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )
        context = await browser.new_context(
            viewport={'width': 390, 'height': 760},
            device_scale_factor=2,
            is_mobile=True,
            has_touch=True,
        )
        await context.add_init_script(SCRIPT)
        await context.route(
            '**/*', lambda route: route.fulfill(body=PAGE, content_type='text/html; charset=utf-8')
        )
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        await page.goto('https://s1-en.ikariam.gameforge.com/')
        await page.wait_for_selector('#ipv-nav')
        assert await page.evaluate(NAMES) == []
        assert not await page.locator('.cityScroll >> visible=true').count()

        await flip_switch(page)
        assert await page.evaluate(NAMES) == EXPECTED
        await page.screenshot(path=str(OUT / 'building-names.png'))

        # a tap on a name reaches the building
        box = await page.locator('#ipv-names > div').first.bounding_box()
        await page.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + 2)
        assert await page.evaluate('window.tapped') == 0

        # the name under a time stands lower than one without
        tops = await page.evaluate(
            "[...document.querySelectorAll('#ipv-names > div')].map((label) => label.offsetTop)"
        )
        assert tops[1] > tops[2], tops

        # an upgrade that is finished
        await page.evaluate("js_CityPosition0Link.title = 'Town hall (9)'")
        await page.wait_for_timeout(1300)
        assert (await page.evaluate(NAMES))[0] == 'Town hall 9'

        await page.reload()
        await page.wait_for_selector('#ipv-names > div')
        await flip_switch(page)
        assert await page.evaluate(NAMES) == []

        # without a choice of the player's, the names follow the game's setting
        await page.evaluate(
            "localStorage.removeItem('ipv.names'); window.ikariam = {model: {buildingNamesActive: 1}}"
        )
        await page.wait_for_selector('#ipv-names > div')
        assert not errors, errors
        await browser.close()
    print('OK')


asyncio.run(main())
