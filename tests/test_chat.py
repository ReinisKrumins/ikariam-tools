"""The alliance chat fills the screen on a phone and nothing in it covers anything else.

Uses a small invented chat, no fixtures or network.
"""

import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright

SCRIPT = Path(__file__).parent.parent / 'phone-view/ikariam-phone-view.user.js'
MESSAGES = '<li>Sample message</li>' * 60
PAGE = f"""<!DOCTYPE html><html><head><style>
#container .popup_window {{ position:relative; width:0 }}
.chat_info {{ position:absolute; top:50px; left:15px; right:15px; padding:20px 10px; border:1px solid }}
.message_chat {{ position:relative; width:307px; height:222px; overflow:hidden scroll; background:#fff }}
.userlist_chat {{ width:120px }} .chat_input {{ width:100%; font-size:12px }}
.chat_send {{ height:100%; margin-left:10px }}
p {{ margin:0 }}
</style></head><body id="city"><div id="container"><div id="worldview"></div>
<div id="chatWindow" class="popup_window"><div class="outer" style="position:absolute;left:90px;top:200px">
<div class="panel" style="width:480px;height:300px;position:relative">
<div class="hd"><p>Chat <a href="#" class="close">X</a></p></div>
<div class="bd" style="height:220px;overflow:hidden">
<div class="chat_info"><p>Only your alliance reads this.</p></div>
<table class="chat_table"><tr><td><ul class="message_chat" id="messages">{MESSAGES}</ul></td>
<td><ul class="message_chat userlist_chat" id="users"><li>Member1</li></ul></td></tr>
<tr><td><input class="chat_input" id="input"></td><td><a class="button chat_send" id="send">Send</a></td></tr></table>
</div></div></div></div></div></body></html>"""
MEASURE = """() => Object.fromEntries(
  ['.chat_info', '#messages', '#users', '#input', '#send', '#ipv-nav', '#ipv-top'].map((selector) => {
    const element = document.querySelector(selector);
    return [selector, element && element.getBoundingClientRect().toJSON()];
  }))"""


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
            await page.wait_for_timeout(700)
            sizes = await page.evaluate(MEASURE)
            info, messages, users = sizes['.chat_info'], sizes['#messages'], sizes['#users']
            field, send = sizes['#input'], sizes['#send']
            assert info['bottom'] <= messages['top'], ('messages cover the information', sizes)
            assert messages['right'] <= users['left'] + 1, ('members cover messages', sizes)
            assert messages['bottom'] <= field['top'], ('field is covered', sizes)
            assert field['right'] <= send['left'] + 1, ('button covers the field', sizes)
            assert users['right'] <= width and send['right'] <= width, ('cut off', sizes)
            assert users['right'] > width - 40, ('not the whole width', sizes)
            assert field['bottom'] <= height, ('field off the screen', sizes)
            for selector in ('#input', '#send', '#messages', '#users'):
                assert await page.evaluate(
                    """(selector) => { const element = document.querySelector(selector);
                    const box = element.getBoundingClientRect();
                    return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)); }""",
                    selector,
                ), ('covered', selector, sizes)
            # writing: the information makes room, and the field is still above the keyboard
            await page.locator('#input').focus()
            await page.set_viewport_size({'width': width, 'height': max(300, height - 330)})
            await page.wait_for_timeout(500)
            field = (await page.evaluate(MEASURE))['#input']
            assert field['bottom'] <= max(300, height - 330), ('field under the keyboard', field)
            assert not await page.locator('.chat_info').is_visible()
            await page.evaluate("document.querySelector('#chatWindow').style.display = 'none'")
            await page.locator('#ipv-nav button').last.click()
            await page.wait_for_timeout(300)
            assert not await page.locator('#messages').is_visible(), 'closed chat is shown'

        await asyncio.gather(
            *(check(*screen) for screen in ((430, 739), (375, 630), (320, 560), (844, 340)))
        )
        await browser.close()
    print('OK')


asyncio.run(main())
