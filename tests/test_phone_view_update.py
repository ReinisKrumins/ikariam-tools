"""Phone view's new-version notice, on a small invented page. Needs no fixtures or network. Screenshots go to tests/out."""
import asyncio, os, re
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).parent
OUT = HERE / 'out'
OUT.mkdir(exist_ok=True)
SCRIPT = (HERE.parent / 'phone-view/ikariam-phone-view.user.js').read_text(encoding='utf-8')
VERSION = re.search(r'^// @version\s+(\S+)$', SCRIPT, re.M)[1]
PAGE = '''<!doctype html><html><head><title>x</title></head><body id="city"><div id="container">
<div id="js_citySelectContainer"><a class="dropDownButton">Sample</a></div>
<div id="worldview" style="background:#7fa65a"><div id="scrollcover"><div id="worldmap" style="width:1200px;height:900px"></div></div></div>
</div></body></html>'''
RAW = 'https://raw.githubusercontent.com/'
NOTICE = "(document.querySelector('#ipv-new span') || {}).textContent || ''"


async def main():
    assert f"const VERSION = '{VERSION}'" in SCRIPT, '@version and VERSION differ'
    major, minor, patch = map(int, VERSION.split('.'))
    newer = f'{major}.{minor + 1}.0'
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None)

        async def play(name, answer, csp=None, server='s1-en', size=(396, 716), prepare=''):
            """answer: the published version, None for no network, or a whole reply body."""
            c = await browser.new_context(viewport={'width': size[0], 'height': size[1]}, device_scale_factor=2, is_mobile=True, has_touch=True)
            await c.add_init_script(prepare + SCRIPT)
            asked, errors = [], []

            async def route(r):
                q = r.request
                if q.url.startswith(RAW):
                    asked.append(await q.all_headers())
                    if answer is None:
                        await r.abort()
                    else:
                        body = SCRIPT.replace(f'@version      {VERSION}', f'@version      {answer}') if answer[0].isdigit() else answer
                        await r.fulfill(body=body, content_type='text/plain', headers={'access-control-allow-origin': '*'})
                elif q.resource_type == 'document':
                    await r.fulfill(body=PAGE, content_type='text/html', headers={'content-security-policy': csp} if csp else {})
                else:
                    await r.fulfill(status=404, body='')
            await c.route('**/*', route)
            pg = await c.new_page()
            pg.on('pageerror', lambda e: errors.append(str(e)))
            await pg.goto(f'https://{server}.ikariam.gameforge.com/')
            await pg.wait_for_selector('#ipv-nav')
            await pg.wait_for_timeout(400)
            assert not errors, (name, errors)
            return pg, asked, errors

        # a newer version: notice, one request a day, stays hidden once dismissed, still listed under More
        pg, asked, errors = await play('newer', newer)
        assert newer in await pg.evaluate(NOTICE)
        assert len(asked) == 1 and 'referer' not in asked[0] and 'cookie' not in asked[0]
        link = pg.locator('#ipv-new a')
        assert (await link.get_attribute('href')).endswith('install-iphone.md#update-to-a-new-version')
        await pg.screenshot(path=str(OUT / 'update-1.png'))
        await pg.reload(); await pg.wait_for_timeout(400)
        assert newer in await pg.evaluate(NOTICE) and len(asked) == 1
        await pg.tap('#ipv-newx')
        await pg.reload(); await pg.wait_for_timeout(400)
        assert await pg.evaluate(NOTICE) == '' and len(asked) == 1
        await pg.tap('#ipv-nav button >> nth=4')
        assert newer in await pg.inner_text('#ipv-sheet')
        await pg.screenshot(path=str(OUT / 'update-2.png'))
        await pg.evaluate("localStorage.setItem('ipv.checked', Date.now() - 25 * 36e5)")
        await pg.reload(); await pg.wait_for_timeout(400)
        assert len(asked) == 2 and await pg.evaluate(NOTICE) == '' and not errors
        # a later release than the dismissed one shows again
        await pg.evaluate(f"localStorage.setItem('ipv.latest', '{major + 1}.0.0')")
        await pg.reload(); await pg.wait_for_timeout(400)
        assert f'{major + 1}.0.0' in await pg.evaluate(NOTICE)
        print('newer version: ok')

        await pg.evaluate(f"localStorage.setItem('ipv.latest', '{VERSION}')")      # as after updating
        await pg.reload(); await pg.wait_for_timeout(400)
        assert await pg.evaluate(NOTICE) == ''
        print('gone after updating: ok')

        for name, answer, csp in (
            ('same version', VERSION, None), ('older version', '0.9.99', None), ('no network', None, None),
            ('odd reply', '<b>// @version 9.9.9</b>', None), ('blocked by the page', newer, "connect-src 'self'"),
        ):
            pg, asked, errors = await play(name, answer, csp)
            assert await pg.evaluate(NOTICE) == '' and not errors, name
            assert len(asked) == (0 if csp else 1), name
            await pg.reload(); await pg.wait_for_timeout(300)
            assert len(asked) == (0 if csp else 1), name + ': asked again'
            print(name + ': ok')

        pg, asked, _ = await play('no storage', newer, prepare="Storage.prototype.setItem = () => { throw new Error('full'); };\n")
        assert not asked and await pg.evaluate(NOTICE) == ''
        print('no storage: ok')

        for name, server, size in (('update-3', 's1-lv', (320, 568)), ('update-4', 's1-lv', (859, 295))):
            pg, _, _ = await play(name, newer, server=server, size=size)
            box = await pg.evaluate("(() => { const r = document.getElementById('ipv-new').getBoundingClientRect(); return [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom]; })()")
            assert min(box) >= 0, (name, box)
            await pg.screenshot(path=str(OUT / f'{name}.png'))
        print('fits small and sideways screens: ok')
        await browser.close()

asyncio.run(main())
