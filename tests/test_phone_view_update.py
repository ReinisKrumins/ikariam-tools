"""Phone View's new-version notice, on a small invented page.

Needs no fixtures or network. Screenshots go to tests/out.
"""

import asyncio
import os
import re
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).parent
OUT = HERE / 'out'
OUT.mkdir(exist_ok=True)
SCRIPT = (HERE.parent / 'phone-view/ikariam-phone-view.user.js').read_text(encoding='utf-8')
VERSION = re.search(r'^// @version\s+(\S+)$', SCRIPT, re.M)[1]
OWN_VERSION = f'@version      {VERSION}'
PAGE = """<!doctype html><html><head><title>x</title></head><body id="city"><div id="container">
<div id="js_citySelectContainer"><a class="dropDownButton">Sample</a></div>
<div id="worldview" style="background:#7fa65a"><div id="scrollcover"><div id="worldmap" style="width:1200px;height:900px"></div></div></div>
</div></body></html>"""
RAW = 'https://raw.githubusercontent.com/'
# how far the notice stays from each edge of the screen
MEASURE_MARGINS = """() => {
  const box = document.getElementById('ipv-new').getBoundingClientRect();
  return [box.left, box.top, innerWidth - box.right, innerHeight - box.bottom];
}"""
NOTICE = "(document.querySelector('#ipv-new span') || {}).textContent || ''"


async def main():
    assert f"const VERSION = '{VERSION}'" in SCRIPT, '@version and VERSION differ'
    major, minor, patch = map(int, VERSION.split('.'))
    newer = f'{major}.{minor + 1}.0'
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get('CHROMIUM') or None
        )

        async def open_game(name, answer, csp=None, server='s1-en', size=(396, 716), prepare=''):
            """answer: the published version, None for no network, or a whole reply body."""
            context = await browser.new_context(
                viewport={'width': size[0], 'height': size[1]},
                device_scale_factor=2,
                is_mobile=True,
                has_touch=True,
            )
            await context.add_init_script(prepare + SCRIPT)
            asked, errors = [], []

            async def reply(route):
                request = route.request
                if request.url.startswith(RAW):
                    asked.append(await request.all_headers())
                    if answer is None:
                        await route.abort()
                    else:
                        body = answer
                        if answer[0].isdigit():
                            body = SCRIPT.replace(OWN_VERSION, f'@version      {answer}')
                        await route.fulfill(
                            body=body,
                            content_type='text/plain',
                            headers={'access-control-allow-origin': '*'},
                        )
                elif request.resource_type == 'document':
                    await route.fulfill(
                        body=PAGE,
                        content_type='text/html',
                        headers={'content-security-policy': csp} if csp else {},
                    )
                else:
                    await route.fulfill(status=404, body='')

            await context.route('**/*', reply)
            page = await context.new_page()
            page.on('pageerror', lambda error: errors.append(str(error)))
            await page.goto(f'https://{server}.ikariam.gameforge.com/')
            await page.wait_for_selector('#ipv-nav')
            await page.wait_for_timeout(400)
            assert not errors, (name, errors)
            return page, asked, errors

        # a newer version: notice, no second request within a minute, stays hidden once dismissed, still listed under More
        page, asked, errors = await open_game('newer', newer)
        assert newer in await page.evaluate(NOTICE)
        assert len(asked) == 1 and 'referer' not in asked[0] and 'cookie' not in asked[0]
        link = page.locator('#ipv-new a')
        assert (await link.get_attribute('href')).endswith(
            'install-iphone.md#update-to-a-new-version'
        )
        await page.screenshot(path=str(OUT / 'update-1.png'))
        await page.reload()
        await page.wait_for_timeout(400)
        assert newer in await page.evaluate(NOTICE) and len(asked) == 1
        await page.tap('#ipv-newx')
        await page.reload()
        await page.wait_for_timeout(400)
        assert await page.evaluate(NOTICE) == '' and len(asked) == 1
        await page.tap('#ipv-nav button >> nth=4')
        assert newer in await page.inner_text('#ipv-sheet')
        await page.screenshot(path=str(OUT / 'update-2.png'))
        assert f'{VERSION} (GitHub: {newer})' in await page.inner_text('#ipv-version')
        # logging in again asks again after a minute; going around in the game only after an hour
        set_age = (
            "(minutes) => localStorage.setItem('ipv.checked', Date.now() - minutes * 60 * 1000)"
        )
        lobby = 'https://lobby.ikariam.gameforge.com/'
        world = 'https://s1-en.ikariam.gameforge.com/'
        for minutes, referer, count in (
            (2, lobby, 2),
            (59, world, 2),
            (61, world, 3),
            (0.5, lobby, 3),
        ):
            await page.evaluate(set_age, minutes)
            await page.goto(world + '?view=city', referer=referer)
            await page.wait_for_timeout(400)
            assert len(asked) == count, (minutes, referer, len(asked))
        assert await page.evaluate(NOTICE) == '' and not errors
        # More asks too
        await page.evaluate(set_age, 2)
        await page.tap('#ipv-nav button >> nth=4')
        await page.wait_for_timeout(300)
        assert len(asked) == 4
        # a later release than the dismissed one shows again
        await page.evaluate(f"localStorage.setItem('ipv.latest', '{major + 1}.0.0')")
        await page.reload()
        await page.wait_for_timeout(400)
        assert f'{major + 1}.0.0' in await page.evaluate(NOTICE)
        print('newer version: ok')

        await page.evaluate(f"localStorage.setItem('ipv.latest', '{VERSION}')")  # as after updating
        await page.reload()
        await page.wait_for_timeout(400)
        assert await page.evaluate(NOTICE) == ''
        print('gone after updating: ok')

        for name, answer, csp in (
            ('same version', VERSION, None),
            ('older version', '0.9.99', None),
            ('no network', None, None),
            ('odd reply', '<b>// @version 9.9.9</b>', None),
            ('blocked by the page', newer, "connect-src 'self'"),
        ):
            page, asked, errors = await open_game(name, answer, csp)
            assert await page.evaluate(NOTICE) == '' and not errors, name
            assert len(asked) == (0 if csp else 1), name
            await page.reload()
            await page.wait_for_timeout(300)
            assert len(asked) == (0 if csp else 1), name + ': asked again'
            results = {
                'no network': 'failed',
                'odd reply': 'odd reply 200',
                'blocked by the page': 'blocked by the page',
            }
            result = await page.evaluate("localStorage.getItem('ipv.result')")
            assert result == results.get(name, 'ok'), (name, result)
            await page.tap('#ipv-nav button >> nth=4')
            shown = '?' if name in results else answer
            assert f'(GitHub: {shown})' in await page.inner_text('#ipv-version'), name
            print(name + ': ok')

        page, asked, _ = await open_game(
            'no storage',
            newer,
            prepare="Storage.prototype.setItem = () => { throw new Error('full'); };\n",
        )
        assert not asked and await page.evaluate(NOTICE) == ''
        print('no storage: ok')

        for name, server, size in (
            ('update-3', 's1-lv', (320, 568)),
            ('update-4', 's1-lv', (859, 295)),
        ):
            page, _, _ = await open_game(name, newer, server=server, size=size)
            margins = await page.evaluate(MEASURE_MARGINS)
            assert min(margins) >= 0, (name, margins)
            await page.screenshot(path=str(OUT / f'{name}.png'))
        print('fits small and sideways screens: ok')
        await browser.close()


asyncio.run(main())
