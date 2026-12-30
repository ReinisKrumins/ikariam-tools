"""The way into a joint battle is a button, the shop fits the screen, and IP sharing is in one column.

Uses small invented windows, no fixtures or network.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

SCRIPT = (Path(__file__).parent.parent / 'phone-view/ikariam-phone-view.user.js').read_text(
    encoding='utf-8'
)
STYLES = """#container #abyssalAmbush .event_center img { display:inline-block; width:155px; height:155px; margin:15px }
#container #abyssalAmbush .event_center .event_right_block { display:inline-block; margin:15px; width:454px }
#container #abyssalAmbush .event_center .event_right_block .event_monster_fight_now { display:block; margin:5px 0 }
#container .mainContentBoxZShopSmall #tab_zShop iframe { width:750px; height:552px; margin-left:5px }
#container .mainContentBoxZShopBig #tab_zShop iframe { width:1036px; height:667px }
#tab_zShop iframe { border:none }"""
FIGHT = """<div class="event_center"><img alt=""><div class="event_right_block">
<div class="event_monster_name">Hydra</div><div class="event_monster_stage">Milestone 5</div>{}</div></div>"""
LINK = '<a class="event_monster_fight_now" onclick="pressed += 1; return false" href="#">Fight!</a>'
WORDS = '<div class="event_monster_fight_now">Over</div>'
SHOP = '<div id="tab_zShop"><iframe src="about:blank"></iframe></div>'
SHARING = """<table><tr><td><fieldset class="bright_box"><legend>Offer</legend><p>Players who share an address
have to agree on it by linking their accounts.</p></fieldset></td><td><fieldset class="bright_box">
<legend>Partners</legend><table><tr><th>Player name</th><th>Options</th></tr></table></fieldset></td></tr></table>"""


async def open_window(browser, name, title, content, kind='', size='0'):
    page = await browser.new_page(
        viewport={'width': 430, 'height': 739}, is_mobile=True, has_touch=True
    )
    body = f"""<!DOCTYPE html><html><head><style>{STYLES}</style><script>let pressed = 0;</script></head>
<body id="city"><div id="container"><div id="worldview"></div><div class="templateView" id="{name}_c">
<div class="mainContentBox {kind}" id="{name}"><div class="mainHeader"><h3>{title}</h3></div>
<div class="mainContentScroll"><div class="mainContent">{content}</div></div></div></div></div></body></html>"""

    async def answer(route):
        if route.request.resource_type == 'document':
            await route.fulfill(body=body, content_type='text/html')
        else:
            await route.fulfill(status=404, body='')

    await page.add_init_script(f"try {{ localStorage.setItem('ipv.size', '{size}'); }} catch {{}}")
    await page.add_init_script(SCRIPT)
    await page.route('**/*', answer)
    await page.goto('https://s1-en.ikariam.gameforge.com/')
    await page.wait_for_timeout(800)
    return page


async def check_battle(browser, size):
    page = await open_window(browser, 'abyssalAmbush', '', FIGHT.format(LINK), size=size)
    button = await page.locator('.event_monster_fight_now').bounding_box()
    assert button['height'] >= 36 and button['width'] > 340, ('no button', button)
    await page.locator('.event_monster_fight_now').tap()
    assert await page.evaluate('pressed') == 1, "the tap didn't reach the game's link"
    header = page.locator('.mainHeader h3')
    assert (await header.bounding_box())['height'] >= 38, 'the title bar is squashed'
    name = await header.evaluate("(title) => getComputedStyle(title, '::before').content")
    assert name == '"Hydra"', name


async def check_words(browser):
    page = await open_window(browser, 'abyssalAmbush', 'Battle', FIGHT.format(WORDS))
    assert await page.locator('.ipv-fight').count() == 0, 'words without a link look like a button'
    assert await page.locator('h3[data-ipv-name]').count() == 0, 'the title is there twice'


async def check_shop(browser, kind, size):
    page = await open_window(browser, 'premium', 'Shop', SHOP, kind, size)
    frame = await page.locator('iframe').bounding_box()
    assert frame['x'] >= 0 and 390 < frame['x'] + frame['width'] <= 430, (kind, size, frame)
    extra = await page.evaluate(
        """() => { const gameWindow = document.querySelector('.mainContentBox');
        return gameWindow.scrollWidth - gameWindow.clientWidth; }"""
    )
    assert extra <= 1, ('the shop scrolls sideways', kind, size, extra)


async def check_sharing(browser):
    page = await open_window(browser, 'optionsIPSharing', 'Options', SHARING)
    offer = await page.locator('.bright_box').first.bounding_box()
    partners = await page.locator('.bright_box').last.bounding_box()
    assert partners['y'] >= offer['y'] + offer['height'], ('beside each other', offer, partners)
    assert min(offer['width'], partners['width']) > 380, ('too narrow', offer, partners)


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )
        await asyncio.gather(
            *(check_battle(browser, size) for size in '03'),
            check_words(browser),
            *(
                check_shop(browser, f'mainContentBoxZShop{kind}', size)
                for kind in ('Small', 'Big')
                for size in '03'
            ),
            check_sharing(browser),
        )
        await browser.close()
    print('OK')


asyncio.run(main())
