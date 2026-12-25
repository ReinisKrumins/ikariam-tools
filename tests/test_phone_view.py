"""Phone view on a stand-in game page that uses the real game styling. Screenshots go to tests/out."""
import asyncio
from playwright.async_api import async_playwright
from pathlib import Path
HERE=Path(__file__).parent; OUT=HERE/'out'; OUT.mkdir(exist_ok=True)
H=(HERE/'fixtures/game-page.html').read_text(encoding='utf-8')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for f,n in((HERE.parent/'phone-view/ikariam-phone-view.user.js','n'),):
      c=await b.new_context(viewport={'width':396,'height':716},device_scale_factor=2,is_mobile=True,has_touch=True); await c.add_init_script(f.read_text(encoding='utf-8'))
      pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      async def r(route):
        if route.request.resource_type!='document': await route.fulfill(status=404,body='')
        else: await route.fulfill(body=H,content_type='text/html; charset=utf-8')
      await c.route('**/*',r); await pg.goto('https://s26-lv.ikariam.gameforge.com/'); await pg.wait_for_timeout(700); await pg.screenshot(path=str(OUT/'phone-1.png'))
      await pg.evaluate("document.getElementById('multiPopup').remove()"); await pg.tap('#ipv-grip button'); await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT/'phone-2.png')); await pg.tap('#ipv-grip button')
      await pg.tap('#ipv-nav button >> nth=4'); print(n,'menu',await pg.evaluate("[...document.querySelectorAll('#ipv-sheet .item')].map(x=>x.innerText)"))
      await pg.tap('#ipv-sheet .item >> nth=0'); await pg.wait_for_timeout(300); await pg.screenshot(path=str(OUT/'phone-3.png')); print(' panel',await pg.evaluate("[document.getElementById('js_transportPanel').style.display,L.splice(0)]"))
      await pg.evaluate("document.getElementById('js_transportPanel').style.display='none';openAc()"); await pg.wait_for_timeout(400); await pg.screenshot(path=str(OUT/'phone-4.png'))
      if n=='n':
        await pg.touchscreen.tap(20,112); print(' back tap',await pg.evaluate('L.splice(0)'))
        await pg.tap('#ipv-aa'); await pg.wait_for_timeout(450); await pg.screenshot(path=str(OUT/'phone-5.png'))
        for i in range(3): await pg.tap('#ipv-aa'); await pg.wait_for_timeout(450)
        await pg.set_viewport_size({'width':859,'height':295}); await pg.wait_for_timeout(500); await pg.screenshot(path=str(OUT/'phone-6.png'))
        await pg.set_viewport_size({'width':396,'height':716}); await pg.wait_for_timeout(500); await pg.tap('#ipv-x'); await pg.evaluate("document.getElementById('avatarNotes').style.display='block';document.body.append(document.createElement('i'))"); await pg.wait_for_timeout(300); print(' notes',await pg.evaluate("(()=>{let r=document.querySelector('#avatarNotes div').getBoundingClientRect();return [r.left,r.right,r.top,r.bottom]})()"))
      print(errs)
    await b.close()
asyncio.run(main())
