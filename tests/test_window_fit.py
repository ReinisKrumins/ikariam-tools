"""Tables and boxes of game windows fit on a phone and do not cover each other. Needs no fixtures."""

import asyncio
import os
from pathlib import Path
from playwright.async_api import async_playwright

SCRIPT = Path(__file__).parent.parent / 'phone-view/ikariam-phone-view.user.js'
CELLS = '<td><div style="width:50px;height:50px;margin:auto"></div></td>'
FOLDER = '<a class="filterEntry" style="float:left;width:166px;height:28px">Inbox</a>'
PICTURE = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA='
BULB = f"url('{PICTURE}')"
ROUTE = 'float:left;width:177px;height:40px'
PAGE = f"""<!DOCTYPE html><html><head><style>
.content {{ overflow:hidden }} .stats li {{ float:left; width:296px; height:38px }}
.table01 {{ table-layout:fixed }} td {{ border:2px solid #ccc; padding:4px 5px; width:63px }}
.buildingDescription {{ border:3px solid #a63 }} .invisible {{ display:none }}
.status {{ background:{BULB} 3% 50% no-repeat }} #members td.status {{ padding:4px 5px 4px 20px }}
.buyTransporter {{ display:flex; min-height:458px }} .tradeRoute {{ height:42px; margin-left:8px }}
</style></head><body id="city"><div id="container"><div id="worldview"></div>
<div class="templateView" id="units_c"><div class="mainContentBox" id="units"><div class="mainHeader"><h3>Units</h3></div>
<div class="mainContentScroll"><div class="mainContent">
<div class="buildingDescription"><p>Text</p><ul class="stats"><li>Land</li><li>Sea</li></ul></div>
<div class="contentBox01h"><h3 class="header">Units</h3><div class="content"><table class="table01" id="wide"><tr>{CELLS * 9}</tr></table>
<table class="table01" id="small"><tr>{CELLS * 3}</tr></table></div></div>
<div class="contentBox01h" id="folders"><h3 class="header">Messages</h3><div style="height:20px">{FOLDER * 4}</div></div>
<div class="contentBox01h" id="grown" style="height:90px"><h3 class="header">Ships</h3><div style="height:20px">
<div id="tall" style="width:200px;height:150px"></div></div></div>
<div class="contentBox01h" id="buy"><h3 class="header">Buy ships</h3><div class="buyTransporter">
<div id="ships" style="width:300px;height:480px"></div><div></div></div></div>
<div class="contentBox01h"><h3 class="header">Trade routes</h3><div class="tradeRouteBox"><div class="tradeRoute">
<div class="row_container startCity" style="{ROUTE}"></div><div class="row_container endCity" style="{ROUTE}"></div>
<div class="row_container status" id="state" style="float:left;width:95px;height:30px"></div>
<div class="row_container renew" id="activate" style="float:left;width:95px;height:30px"></div></div>
<div class="tradeRoute add_info" id="goods"></div></div></div>
<div class="contentBox01h" id="codeBox"><h3 class="header">Mission</h3><form><div style="width:1100px;height:90px">
<img id="code" src="{PICTURE}#createCaptcha" alt="" style="float:left;width:300px;height:60px;margin-left:90px">
<div style="float:left"><input name="captcha" id="codeField" style="width:100px;height:20px"></div></div>
<input type="submit" class="button" id="codeButton" value="Go"></form></div>
<div class="contentBox01h"><h3 class="header">Members</h3><table class="table01" id="members">
<tr><td class="status">27.12.2026</td><td>Name</td>{CELLS * 8}</tr></table></div>
<div class="contentBox01h" id="shrunk"><h3 class="header">Workers</h3><div class="content">
<div class="slider" id="slider" style="width:560px;height:30px"></div><div id="late" style="height:20px"></div>
<div id="floating" style="float:left;width:660px;height:120px"></div></div></div>
<div class="contentBox01h" id="closed"><h3 class="header">Rename</h3><div class="content">
<div class="slider" style="width:560px;height:30px"></div></div></div>
<div class="contentBox01h" id="next"><h3 class="header">Production</h3><div class="content" id="nextContent">
<table id="bars" style="width:680px"><tr><td>Amphitheatre</td><td>12</td><td class="bar_cell" id="bar" style="width:340px"></td><td id="time">4h</td></tr></table>
</div></div>
</div></div></div></div></div></body></html>"""
MEASURE = """() => {
  const box = (selector) => document.querySelector(selector).getBoundingClientRect();
  const padding = (selector) => parseFloat(getComputedStyle(document.querySelector(selector)).paddingLeft);
  return { zoom: box('.mainContent').width / document.querySelector('.mainContent').offsetWidth,
    codeBox: box('#codeBox'), code: box('#code'), codeField: box('#codeField'), codeButton: box('#codeButton'), iconRoom: padding('td.status'), grown: box('#grown'), tall: (document.querySelector('#tall') || document.body).getBoundingClientRect().bottom,
    buy: box('#buy'), ships: box('#ships'), state: box('#state'), activate: box('#activate'), goods: box('#goods').top,
    folders: box('#folders'), folder: box('.filterEntry:last-child').bottom, wide: box('#wide').right, small: box('#small').width / box('#small td').width, content: box('.content').right,
    shrunk: box('#shrunk'), floating: box('#floating').bottom, next: box('#next'), nextContent: box('#nextContent').right,
    bar: box('#bar'), time: box('#time'), list: box('.stats li:last-child').bottom, frame: box('.buildingDescription').bottom };
}"""


async def answer(route):
    if route.request.resource_type == 'document':
        await route.fulfill(body=PAGE, content_type='text/html')
    else:
        await route.fulfill(status=404, body='')


def check_boxes(sizes, width):
    shrunk, following = sizes['shrunk'], sizes['next']
    assert shrunk['right'] <= width + 1, ('box cut off', width, sizes)
    assert sizes['floating'] <= following['top'] + 1, ('box covers the next one', width, sizes)
    assert shrunk['bottom'] <= following['top'] + 1, ('box covers the next one', width, sizes)
    assert following['top'] - shrunk['bottom'] < 40, ('empty space under a box', width, sizes)
    assert following['left'] < shrunk['left'] + 60, ('box pushed aside', width, sizes)
    assert sizes['bar']['width'] > following['width'] * 0.25, ('bar too short', width, sizes)
    assert sizes['time']['right'] <= sizes['nextContent'] + 1, ('time cut off', width, sizes)


def check_security_code(sizes, width):
    parts = [sizes[name] for name in ('code', 'codeField', 'codeButton')]
    for part in parts:
        assert part['width'] > sizes['codeBox']['width'] * 0.8, ('code too small', width, sizes)
    for upper, lower in zip(parts, parts[1:]):
        assert upper['bottom'] <= lower['top'], ('parts of the code overlap', width, sizes)
    if width == 430:
        assert sizes['zoom'] * 12 > 8, ('text too small to read', width, sizes)


def check_port_and_embassy(sizes, width):
    assert sizes['iconRoom'] >= 18, ('icon under the text', width, sizes)
    assert sizes['tall'] <= sizes['grown']['bottom'], ('content outside its frame', width, sizes)
    buy, ships = sizes['buy'], sizes['ships']
    assert ships['bottom'] <= buy['bottom'], ('ships outside their frame', width, sizes)
    sides = (ships['left'] - buy['left'], buy['right'] - ships['right'])
    assert abs(sides[0] - sides[1]) < 8, ('ships not in the middle', width, sizes)
    state, activate = sizes['state'], sizes['activate']
    assert state['top'] == activate['top'], ('state and button apart', width, sizes)
    assert activate['left'] - state['right'] < 5, ('state and button apart', width, sizes)
    assert activate['bottom'] <= sizes['goods'], ('button covers the goods', width, sizes)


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
            check_port_and_embassy(sizes, width)
            check_security_code(sizes, width)
            # a box that got higher gets lower again when there is less in it
            await page.evaluate("document.querySelector('#tall').remove()")
            closed = page.locator('#closed')
            assert await closed.is_visible()
            await closed.evaluate("box => box.classList.add('invisible')")
            assert not await closed.is_visible(), ('hidden box is shown', width)
            await page.wait_for_timeout(600)
            sizes = await page.evaluate(MEASURE)
            check_boxes(sizes, width)
            assert sizes['grown']['height'] < 100, ('box stays too high', width, sizes)
            assert sizes['folder'] <= sizes['folders']['bottom'], ('buttons outside', width, sizes)
            assert sizes['folder'] <= sizes['shrunk']['top'], ('buttons covered', width, sizes)
            # the game fills in the rest of a box later
            await page.evaluate("document.querySelector('#late').style.height = '200px'")
            await page.wait_for_timeout(600)
            check_boxes(await page.evaluate(MEASURE), width)

        await asyncio.gather(
            *(check(*screen) for screen in ((430, 739), (375, 630), (320, 560), (844, 340)))
        )
        await browser.close()
    print('OK')


asyncio.run(main())
