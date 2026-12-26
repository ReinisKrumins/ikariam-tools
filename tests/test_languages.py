"""Phone View's words in every language: none missing, the right one chosen, and all of them fit.

Uses a small invented page, no fixtures or network. Screenshots go to tests/out.
"""

import asyncio
import os
import re
from pathlib import Path

from playwright.async_api import async_playwright

HERE = Path(__file__).parent
OUT = HERE / 'out'
SCRIPT = (HERE.parent / 'phone-view/ikariam-phone-view.user.js').read_text(encoding='utf-8')
TEXTS = re.search(r'const TEXTS = (\{.*?\n  \});', SCRIPT, re.S)[1]
# the servers in the game's own list, December 2026, and the language of each
SERVERS = {
    **{code: code for code in 'bg de en es fi fr hu it lt lv nl no pl ro ru sk tr'.split()},
    **dict(ae='ar', br='pt', cz='cs', dk='da', gr='el', il='he', se='sv', si='sl', tw='zh'),
    **dict(us='en', yu='sr'),
}
# server, style file, the word for help -> language
CHOICES = [
    ('lv', 'compiled-lv-city.css', 'Palīdzība', 'lv'),
    ('lv', 'compiled-lv-city.css', 'Help', 'en'),  # English chosen in the options
    ('lv', 'compiled-en-city.css', '', 'en'),
    ('en', 'compiled-ltr-common_0.css', 'Hilfe', 'de'),
    ('nl', '', 'Help', 'nl'),
    ('cz', '', 'Pomoc', 'cs'),
    ('xx', '', '', 'en'),
]
SMALL = {'width': 320, 'height': 568}
TOO_WIDE = """() => [...document.querySelectorAll('.ipv-ui span, .ipv-ui p, .ipv-ui small')]
  .filter((text) => {
    const box = text.getBoundingClientRect();
    const frame = (text.closest('button') || document.documentElement).getBoundingClientRect();
    return box.width && (box.left < frame.left - 1 || box.right > frame.right + 1);
  })
  .map((text) => text.textContent)"""
NAV_WORDS = "[...document.querySelectorAll('#ipv-nav button')].map((item) => item.innerText)"


def make_page(style, help_word):
    return f"""<!doctype html><html><head><title>x</title>
<link rel="stylesheet" href="/skin/{style}"></head><body id="city"><div id="container">
<div id="GF_toolbar"><ul><li class="ikhelp"><a href="#"> {help_word}</a></li></ul></div>
<div id="js_citySelectContainer"><a class="dropDownButton">Sample</a></div>
<div id="worldview"><div id="scrollcover"><div id="worldmap"></div></div></div>
</div></body></html>"""


async def check_language(browser, texts, server, style, help_word, language, stored=''):
    context = await browser.new_context(
        viewport=SMALL, device_scale_factor=2, is_mobile=True, has_touch=True
    )
    if stored:
        await context.add_init_script(f"localStorage.setItem('ipv.language', '{stored}')")
    await context.add_init_script(SCRIPT)

    async def answer(route):
        if route.request.resource_type == 'document':
            await route.fulfill(
                body=make_page(style, help_word), content_type='text/html; charset=utf-8'
            )
        else:
            await route.fulfill(status=404, body='')

    await context.route('**/*', answer)
    page = await context.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    await page.goto(f'https://s1-{server}.ikariam.gameforge.com/')
    await page.wait_for_selector('#ipv-nav')
    own = texts[language]
    words = await page.evaluate(NAV_WORDS)
    assert words == [own[key] for key in ('city', 'island', 'world', 'advisors', 'more')], (
        server,
        style,
        help_word,
        words,
    )
    too_wide = await page.evaluate(TOO_WIDE)
    await page.tap('#ipv-nav button >> nth=4')
    too_wide += await page.evaluate(TOO_WIDE)
    await page.screenshot(path=str(OUT / f'language-{language}.png'))
    assert not too_wide, (language, too_wide)
    assert not errors, errors
    await context.close()


async def main():
    OUT.mkdir(exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )
        page = await browser.new_page()
        texts = await page.evaluate(f'({TEXTS})')
        for language, own in texts.items():
            assert own.keys() == texts['en'].keys(), (language, own.keys() ^ texts['en'].keys())
            assert all(own.values()), language
        assert set(SERVERS.values()) == set(texts), 'a server has no language'
        checks = [(server, '', '', language) for server, language in SERVERS.items()] + CHOICES
        await asyncio.gather(*(check_language(browser, texts, *check) for check in checks))
        await check_language(browser, texts, 'lv', '', 'Palīdzība', 'fr', stored='fr')
        await browser.close()
    print('OK', len(texts), 'languages')


asyncio.run(main())
