"""Phone View on a stand-in game page that uses the real game styling.

Needs tests/fixtures/game-page.html, which isn't in git. Prints what it finds and saves
screenshots in tests/out to look at.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

HERE = Path(__file__).parent
OUT = HERE / 'out'
SCRIPT = (HERE.parent / 'phone-view/ikariam-phone-view.user.js').read_text(encoding='utf-8')
GAME_PAGE = HERE / 'fixtures/game-page.html'
ADDRESS = 'https://s26-lv.ikariam.gameforge.com/'
UPRIGHT = {'width': 396, 'height': 716}
SIDEWAYS = {'width': 859, 'height': 295}
# L is the stand-in page's list of what the game was asked to do.
READ_MENU = "[...document.querySelectorAll('#ipv-sheet .item')].map((item) => item.innerText)"
ITEMS_WITHOUT_PICTURE = """
    [...document.querySelectorAll('#ipv-sheet .item')]
      .filter((item) => !item.querySelector('.picture > *'))
      .map((item) => item.innerText)
"""
READ_TRANSPORTS = "[document.getElementById('js_transportPanel').style.display, L.splice(0)]"
OPEN_WINDOW = "document.getElementById('js_transportPanel').style.display = 'none'; openAc()"
SHOW_NOTES = """
    document.getElementById('avatarNotes').style.display = 'block';
    document.body.append(document.createElement('i'));
"""
MEASURE_NOTES = """() => {
  const box = document.querySelector('#avatarNotes div').getBoundingClientRect();
  return [box.left, box.right, box.top, box.bottom];
}"""


async def check_menus(page, save_picture):
    await save_picture(1)
    await page.evaluate("document.getElementById('multiPopup').remove()")
    await page.tap('#ipv-grip button')
    await page.wait_for_timeout(400)
    await save_picture(2)
    await page.tap('#ipv-grip button')
    await page.tap('#ipv-nav button >> nth=4')
    menu = await page.evaluate(READ_MENU)
    assert menu, 'the More menu is empty'
    print('menu', menu)
    assert not await page.evaluate(ITEMS_WITHOUT_PICTURE), 'entries without a picture'
    await page.tap('#ipv-sheet .item:has-text("Transportēt")')
    await page.wait_for_timeout(300)
    await save_picture(3)
    print('transport panel', await page.evaluate(READ_TRANSPORTS))


async def check_window(page, save_picture):
    await page.evaluate(OPEN_WINDOW)
    await page.wait_for_timeout(400)
    await save_picture(4)
    await page.touchscreen.tap(20, 112)
    print('back button', await page.evaluate('L.splice(0)'))
    await page.tap('#ipv-aa')
    await page.wait_for_timeout(450)
    await save_picture(5)
    for _ in range(3):
        await page.tap('#ipv-aa')
        await page.wait_for_timeout(450)
    await page.set_viewport_size(SIDEWAYS)
    await page.wait_for_timeout(500)
    await save_picture(6)


async def check_notes(page):
    await page.set_viewport_size(UPRIGHT)
    await page.wait_for_timeout(500)
    await page.tap('#ipv-x')
    await page.evaluate(SHOW_NOTES)
    await page.wait_for_timeout(300)
    left, right, top, bottom = await page.evaluate(MEASURE_NOTES)
    print('notes', left, right, top, bottom)
    assert left >= 0 and right <= UPRIGHT['width'], 'the notes stick out sideways'


async def main():
    if not GAME_PAGE.exists():
        raise SystemExit(f'{GAME_PAGE} is missing. The README says what it is.')
    OUT.mkdir(exist_ok=True)
    game_page = GAME_PAGE.read_text(encoding='utf-8')

    async def answer(route):
        if route.request.resource_type == 'document':
            await route.fulfill(body=game_page, content_type='text/html; charset=utf-8')
        else:
            await route.fulfill(status=404, body='')

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )
        context = await browser.new_context(
            viewport=UPRIGHT, device_scale_factor=2, is_mobile=True, has_touch=True
        )
        await context.add_init_script(SCRIPT)
        await context.route('**/*', answer)
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))

        async def save_picture(number):
            await page.screenshot(path=str(OUT / f'phone-{number}.png'))

        await page.goto(ADDRESS)
        await page.wait_for_timeout(700)
        await check_menus(page, save_picture)
        await check_window(page, save_picture)
        await check_notes(page)
        assert not errors, errors
        await browser.close()
    print('OK')


asyncio.run(main())
