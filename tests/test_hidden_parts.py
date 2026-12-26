"""What Phone View hides can still be opened from its lists.

Uses a small invented page, no fixtures or network. Screenshots go to tests/out.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

HERE = Path(__file__).parent
OUT = HERE / 'out'
SCRIPT = (HERE.parent / 'phone-view/ikariam-phone-view.user.js').read_text(encoding='utf-8')
# "asked" collects what the game was asked to do
PAGE = """<!doctype html><html><head><title>x</title><script>
const asked = [];
const ask = (what) => { asked.push(what); return false; };
</script></head><body id="worldmap_iso"><div id="container">
<div id="header"><ul>
<li><a id="js_GlobalMenu_ambrosia" onclick="return ask('shop')" href="#">Shop</a></li>
<li class="inventory"><a onclick="return ask('inventory')" href="#"></a></li>
<li class="transporters"><a onclick="return ask('ships')" href="#">3 (5)</a></li>
<li class="gold"><a id="js_GlobalMenu_gold" onclick="return ask('finances')" href="#">100</a></li>
<li><a id="js_GlobalMenu_cities" class="premium" onclick="return ask('cities')" href="#">C</a>
<a id="js_GlobalMenu_citiesPremium" title="Overview" onclick="return ask('citiesPlus')" href="#"></a></li>
<li><a id="js_GlobalMenu_military" class="normal" onclick="return ask('military')" href="#">M</a>
<a id="js_GlobalMenu_militaryPremium" onclick="return ask('militaryPlus')" href="#"></a></li>
</ul></div>
<div class="abyssalAmbushInfoBar" style="display: none"><a href="#">Battle</a></div>
<div id="eventDiv">
<a class="js_eventLayoutToggle" onclick="return ask('season')" href="#"></a>
<div class="btnIngameCountdown" onclick="ask('wheel')"><p class="ingameCountdownText">The wheel<br>waits</p>
<p class="ingameCountdown">2h</p></div>
<div class="btnIngameCountdown" style="display: none"><p class="ingameCountdownText">Over</p></div></div>
<div id="js_viewChat" class="slot_menu"><a onclick="ask('chat')" href="#"></a></div>
<div id="js_viewFriends"><ul class="friends"><li><div class="name">Sample</div>
<div class="activity" title="Online"></div>
<a class="sendmsg" title="Write" onclick="return ask('write')" href="#"></a></li><li></li></ul>
<a id="toggleEdit" onclick="return ask('edit')" href="#"></a></div>
<div id="js_citySelectContainer"><a class="dropDownButton">Sample</a></div>
<div id="worldview"><div id="scrollcover"><div id="worldmap"></div></div></div>
<div id="footer"><div id="mapCoordInput"><form action="javascript:void(null);"
 onsubmit="ask('go ' + inputXCoord.value + ':' + inputYCoord.value)">
<input id="inputXCoord" value="12"><input id="inputYCoord" value="34">
<input class="submitButton" type="image" name="submit"></form></div>
<select id="js_homeCitySelect" onchange="ask('island ' + this.value)">
<option value="1:2">Home</option><option value="5:6">Colony</option></select>
<ul class="footerlinks"><li><a onclick="return ask('rules')" href="#">Rules</a></li></ul></div>
</div></body></html>"""
MORE, ADVISORS = 4, 3
# button at the bottom, the entries tapped one after the other, what the game is then asked
STEPS = [
    (MORE, ['Inventory'], 'inventory'),
    (MORE, ['Trade ships'], 'ships'),
    (MORE, ['Finances'], 'finances'),
    (MORE, ['Alliance chat'], 'chat'),
    (MORE, ['Shop'], 'shop'),
    (MORE, ['The wheel waits'], 'wheel'),
    (MORE, ['Seasonal look'], 'season'),
    (MORE, ['Friends', 'Sample'], 'write'),
    (MORE, ['Friends', 'Edit the friend list'], 'edit'),
    (MORE, ['Go to coordinates', 'Colony'], 'island 5:6'),
    (MORE, ['Rules'], 'rules'),
]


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

        async def answer(route):
            if route.request.resource_type == 'document':
                await route.fulfill(body=PAGE, content_type='text/html; charset=utf-8')
            else:
                await route.fulfill(status=404, body='')

        await context.route('**/*', answer)
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        await page.goto('https://s1-en.ikariam.gameforge.com/')
        await page.wait_for_selector('#ipv-nav')

        async def tap_through(button, entries):
            await page.tap(f'#ipv-nav button >> nth={button}')
            for entry in entries:
                await page.tap(f'#ipv-sheet .item:has(.label:text-is("{entry}"))')
                await page.wait_for_timeout(30)

        for button, entries, expected in STEPS:
            await tap_through(button, entries)
            found = await page.evaluate('asked.splice(0)')
            assert found == [expected], (entries, found)

        await tap_through(MORE, [])
        words = await page.inner_text('#ipv-sheet')
        assert 'Over' not in words and 'Battle' not in words, 'shows what the game hides'
        await page.tap('#ipv-sheetx')

        await tap_through(MORE, ['Go to coordinates'])
        await page.fill('.coordinates input >> nth=0', 'a')
        await page.tap('.coordinates button')
        assert await page.evaluate('asked.length') == 0, 'letters are no coordinates'
        await page.fill('.coordinates input >> nth=0', '51')
        await page.fill('.coordinates input >> nth=1', '49')
        await page.screenshot(path=str(OUT / 'coordinates.png'))
        await page.tap('.coordinates button')
        assert await page.evaluate('asked.splice(0)') == ['go 51:49']

        await tap_through(ADVISORS, [])
        advisors = await page.locator('#ipv-sheet .item').count()
        assert advisors == 3, 'two advisors, and the overview only for the one with Plus'
        await page.tap('#ipv-sheet .item >> nth=2')
        await page.wait_for_timeout(30)
        assert await page.evaluate('asked.splice(0)') == ['citiesPlus']
        assert not errors, errors
        await browser.close()
    print('OK')


asyncio.run(main())
