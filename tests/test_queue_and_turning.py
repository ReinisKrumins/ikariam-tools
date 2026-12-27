"""The building queue can be seen and reached, and turning the phone there and back changes nothing.

Uses small invented pages, no fixtures or network.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

SCRIPT = (Path(__file__).parent.parent / 'phone-view/ikariam-phone-view.user.js').read_text(
    encoding='utf-8'
)
# the game folds a box by hiding its content
QUEUE = """<li class="accordionItem"><a class="accordionTitle">Building queue <span class="indicator"></span></a>
<div class="accordionContent" style="display:none"><div class="dynamic"><ul id="constructionList">
<div class="currentUnit">Academy (Level 11)<a class="abort" style="display:block;width:23px;height:19px" href="#"></a></div>
</ul></div></div></li>"""
MAP = """<div id="scrollcover"><div id="worldmap" style="position:relative;width:1600px;height:1000px;
background:url(ground.png)"><div id="position0" class="building" style="position:absolute;left:300px;top:300px;
width:60px;height:60px"></div></div></div>"""
WINDOW = """<div class="templateView" id="townHall_c"><div class="mainContentBox" id="townHall"><div class="mainHeader">
<h3>Town hall</h3></div><div class="mainContentScroll"><div class="mainContent"><div class="buildingDescription">
<div id="upgradeInProgress" class="upgrading_box"><div class="isUpgrading"><p>Level</p><div>10 11</div></div>
<div class="isUpgrading"><p>Upgrading</p><div style="height:12px"></div><div id="timeLeft">1h 45m</div></div></div>
</div></div></div></div></div>"""


def make_page(has_queue, has_window):
    sidebar = f'<div id="sidebar"><ul id="sidebarWidget">{QUEUE}</ul></div>'
    return f"""<!DOCTYPE html><html><head><style>
#container .upgrading_box {{ height:50px; width:576px; padding:8px 0 8px 100px; border:1px solid }}
.isUpgrading {{ float:left; margin:0 20px; font-size:20px }}
</style><script>
let pressed = 0;
const toggleQueue = () => {{ pressed += 1; setTimeout(() => {{
  document.querySelector('#container').insertAdjacentHTML('beforeend', {sidebar!r}); }}, 300); }};
</script></head><body id="city"><div id="container"><div id="worldview">{MAP}</div>
<div id="leftMenu"><div id="js_viewCityMenu"><ul><li onclick="toggleQueue('constructionList')">
<div class="name"><span class="namebox">Building queue</span></div></li></ul></div></div>
{WINDOW if has_window else ''}{sidebar if has_queue else ''}</div></body></html>"""


async def open_page(browser, has_queue, has_window):
    page = await browser.new_page(
        viewport={'width': 430, 'height': 739}, is_mobile=True, has_touch=True
    )

    async def answer(route):
        if route.request.resource_type == 'document':
            await route.fulfill(body=make_page(has_queue, has_window), content_type='text/html')
        else:
            await route.fulfill(status=404, body='')

    await page.add_init_script(SCRIPT)
    await page.route('**/*', answer)
    await page.goto('https://s1-en.ikariam.gameforge.com/')
    await page.wait_for_timeout(800)
    return page


async def check_unfolded(browser):
    page = await open_page(browser, True, True)
    await page.locator('#ipv-grip button').click()
    await page.wait_for_timeout(500)
    assert await page.locator('#constructionList .currentUnit').is_visible(), 'the queue is folded'
    assert await page.locator('#constructionList .abort').is_visible()
    frame = await page.locator('#upgradeInProgress').bounding_box()
    time_left = await page.locator('#timeLeft').bounding_box()
    assert time_left['y'] + time_left['height'] <= frame['y'] + frame['height'], (frame, time_left)


async def check_all_boxes(browser):
    page = await open_page(browser, True, True)
    # every way in which the game could fold a box: on the content or on what is in it
    folds = ['display:none', 'height:0;overflow:hidden', 'visibility:hidden;position:absolute']
    await page.evaluate(
        """(folds) => document.querySelector('#sidebarWidget').insertAdjacentHTML('beforeend',
        folds.flatMap((fold) => [[fold, ''], ['', fold]]).map(([outer, inner]) => `<li class="accordionItem">
        <a class="accordionTitle">Next level</a><div class="accordionContent" style="${outer}">
        <div class="dynamic" style="${inner}"><p class="effect">Effect</p></div></div></li>`).join(''))""",
        folds,
    )
    await page.locator('#ipv-grip button').click()
    await page.wait_for_timeout(500)
    boxes = await page.evaluate(
        """() => [...document.querySelectorAll('.effect')].map((effect) => {
        const box = effect.closest('.accordionItem').getBoundingClientRect();
        const inner = effect.getBoundingClientRect();
        return effect.checkVisibility({ visibilityProperty: true }) && inner.height > 0
          && inner.top > box.top && inner.bottom < box.bottom; })"""
    )
    assert len(boxes) == 6 and all(boxes), ('a box is folded', boxes)


async def check_menu(browser, has_queue):
    page = await open_page(browser, has_queue, False)
    await page.locator('#ipv-nav button').last.click()
    await page.locator('#ipv-sheet').get_by_text('Building queue').click()
    await page.wait_for_timeout(1200)
    assert await page.evaluate("document.documentElement.classList.contains('ipv-open')")
    assert await page.locator('#constructionList .currentUnit').is_visible()
    # the game's own entry switches the queue off when it is on already
    assert await page.evaluate('pressed') == (0 if has_queue else 1)


async def check_turning(browser):
    page = await open_page(browser, True, False)
    measure = """() => ['#worldmap', '#ipv-top', '#ipv-nav', '#ipv-grip'].map((selector) => {
      const box = document.querySelector(selector).getBoundingClientRect();
      return [box.x, box.y, box.width, box.height].map(Math.round); })"""
    before = await page.evaluate(measure)
    for _ in range(2):
        await page.set_viewport_size({'width': 932, 'height': 320})
        await page.wait_for_timeout(900)
        assert await page.evaluate("document.documentElement.classList.contains('ipv-land')")
        await page.set_viewport_size({'width': 430, 'height': 739})
        await page.wait_for_timeout(900)
    after = await page.evaluate(measure)
    assert before == after, ('turning the phone moved something', before, after)


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )
        await asyncio.gather(
            check_unfolded(browser),
            check_all_boxes(browser),
            check_menu(browser, True),
            check_menu(browser, False),
            check_turning(browser),
        )
        await browser.close()
    print('OK')


asyncio.run(main())
