"""Empire Panel loaded as a real extension in Chromium, with made-up game data. Screenshots go to tests/out."""
import asyncio, re, tempfile, time
from playwright.async_api import async_playwright
from pathlib import Path
HERE=Path(__file__).parent; OUT=HERE/'out'; OUT.mkdir(exist_ok=True)
base=(HERE/'fixtures/game-page.html').read_text(encoding='utf-8')
game='''<script>
const T0=Date.now()/1000;
const R={228:{r:[9672,22871,22163,16035,95120],m:[30000,30000,30000,30000,95120],w:.118,g:0.05,t:1,s:1200},245:{r:[3144,300,1096,1741,0],m:[8000,8000,8000,8000,8000],w:.05,g:.03,t:2,s:40},250:{r:[1402,0,0,0,900],m:[2500,2500,2500,2500,2500],w:.02,g:.01,t:4,s:0}};
window.ikariam={model:{relatedCityData:{city_228:{id:228,name:'Vinčiks 1',coords:'[12:100] ',tradegood:'1',relationship:'ownCity'},city_245:{id:245,name:'Marmors 1',coords:'[13:100] ',tradegood:'2',relationship:'ownCity'},city_250:{id:250,name:'<img src=x onerror=alert(1)>',coords:'[13:99] ',tradegood:'4',relationship:'ownCity'},city_9:{id:9,name:'Ally',relationship:'deployed'},selectedCity:'city_228'},queueETA:[{cityName:'Marmors 1',timestamp:T0+16560}]},getScreen(){return {data:{id:cur,position:[{building:'townHall',name:'Rātsnams',level:'8'},{building:'tavern constructionSite',name:'Krodziņš',level:'6',completed:String(Math.floor(T0+1980))},{building:'buildingGround land'}]}}}};
let cur=228;function setC(id){cur=id;const c=R[id],m=ikariam.model;m.relatedCityData.selectedCity='city_'+id;m.currentResources={citizens:1,resource:c.r[0],1:c.r[1],2:c.r[2],3:c.r[3],4:c.r[4]};m.maxResourcesWithModifier={resource:c.m[0],1:c.m[1],2:c.m[2],3:c.m[3],4:c.m[4]};m.resourceProduction=c.w;m.tradegoodProduction=c.g;m.producedTradegood=String(c.t);m.wineSpendings=c.s}
setC(228);window.K=[];document.addEventListener('keydown',e=>K.push(e.key));
</script>'''
H=base.replace('</body>',game+'</body>')
ul=re.search(r'<div id="dropDown_js_citySelectContainer">.*?</ul></div>',H,re.S).group(0)
H=H.replace(ul,'<div id="dropDown_js_citySelectContainer" style="display:none"><ul>'+''.join(f'<li selectvalue="{i}"><a>{i}</a></li>' for i in(228,245,250))+'</ul></div>').replace('id="multiPopup"','id="gone" hidden')
H=H.replace("log('pick'+l.getAttribute('selectvalue'));","log('pick'+l.getAttribute('selectvalue'));setC(+l.getAttribute('selectvalue'));")
# the resource bar built like the game's: the amount, then a tooltip that holds the game's own hourly numbers
bar='<div id="cityResources"><ul class="resources">'+''.join(f'<li id="resources_{k}" class="{c}" onclick="log(\'bar {k}\')" style="cursor:pointer"><span id="js_GlobalMenu_{k}"></span><div class="tooltip" style="display:none">'+('<span id="js_GlobalMenu_WineConsumption"></span>' if k=='wine' else '')+'</div></li>' for k,c in(('wood','wood'),('wine','wine'),('marble','marble'),('crystal','glass'),('sulfur','sulfur')))+'</ul></div>'
H,k=re.subn(r'<div id="cityResources">.*?</ul></div>',lambda m:bar,H,count=1,flags=re.S); assert k==1
H=H.replace('<div id="header">','<div id="header"><div id="topnavi">',1).replace('<div id="advisors">','</div><div id="advisors">',1)
H=H.replace('</head>','<style>#container{width:100%;height:100%}</style></head>',1)   # the game sets this size itself
H=H.replace("m.wineSpendings=c.s}","m.wineSpendings=c.s;['wood','wine','marble','crystal','sulfur'].forEach((k,i)=>document.getElementById('js_GlobalMenu_'+k).textContent=c.r[i].toLocaleString('en-US'));document.getElementById('js_GlobalMenu_WineConsumption').textContent=c.d||'-'}")
H=H.replace("t:1,s:1200}","t:1,s:1200,d:'1,190'}")   # the tooltip says less than the model, as with a vineyard: the tooltip wins
RATES="Object.fromEntries([...document.querySelectorAll('.empire-panel-rate')].map(e=>[e.parentNode.id.slice(10),e.textContent]))"
async def main():
  async with async_playwright() as p:
    ext=str((HERE.parent/'empire-panel').resolve())
    c=await p.chromium.launch_persistent_context(tempfile.mkdtemp(),channel='chromium',headless=True,viewport={'width':1280,'height':900},args=[f'--disable-extensions-except={ext}',f'--load-extension={ext}'])
    pg=c.pages[0]; pg.set_default_timeout(5000); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('dialog',lambda d:errs.append('DIALOG')); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and '404' not in m.text else None)
    reqs=[]
    async def r(route):
      reqs.append(route.request.url)
      if route.request.resource_type!='document': await route.fulfill(status=404,body='')
      else: await route.fulfill(body=H,content_type='text/html; charset=utf-8')
    await c.route('**/*',r); await pg.goto('https://s26-lv.ikariam.gameforge.com/?view=city'); await pg.wait_for_timeout(4000)
    P=pg.locator('#empire-panel-host #p'); print((await P.inner_text()).replace('\n',' | '))
    want=[{'wood':'+425','wine':'−1,010'},{'wood':'+180','wine':'−40','marble':'+108'},{'wood':'+72','wine':'','marble':'','sulfur':'+36'}]
    async def rates(w,at):
      got=await pg.evaluate(RATES); print('rates',at,got); assert got==w,(got,w)
    await rates(want[0],'first city'); await pg.screenshot(path=str(OUT/'bar.png'),clip={'x':0,'y':0,'width':700,'height':170})
    boxes="JSON.stringify([...document.querySelectorAll('#cityResources li, #cityResources li > span[id]')].map(e=>e.getBoundingClientRect()))"
    assert await pg.evaluate("(()=>{const a=%s,r=[...document.querySelectorAll('.empire-panel-rate')];r.forEach(e=>e.style.display='none');const b=%s;r.forEach(e=>e.style.display='');return a===b})()"%(boxes,boxes)),'the bar moved'
    await pg.locator('#resources_wine').click(); assert await pg.evaluate('L.slice(-1)[0]')=='bar wine'
    for nm,w in(('Marmors 1',want[1]),('<img',want[2])):
      await P.locator('.name',has_text=nm).click(); await pg.wait_for_timeout(4200); await rates(w,nm)
    await pg.evaluate("ikariam.model.currentResources.resource=2500"); await pg.wait_for_timeout(1700); await rates({**want[2],'wood':'pilns'},'full warehouse')
    await pg.evaluate("ikariam.model.relatedCityData.selectedCity='city_9'"); await pg.wait_for_timeout(1700); await rates(dict.fromkeys(want[2],''),'not your city')
    await pg.evaluate("setC(250)"); await pg.wait_for_timeout(3300)
    print('switched',await pg.evaluate('L.filter(x=>/pick/.test(x))'))
    await P.locator('.city').nth(0).locator('.name').click(); await pg.wait_for_timeout(4000)
    k=P.locator('.city').nth(1); await k.get_by_text('Mērķis un piezīme').click(); k=P.locator('.city').nth(1)
    await k.locator('input').nth(0).fill('5000'); await k.locator('input').nth(2).fill('1000'); await k.locator('textarea').fill('Osta 5'); print('game keys heard',await pg.evaluate('K'))
    await pg.wait_for_timeout(2500); print('still typing:',await k.locator('textarea').input_value())
    await k.get_by_text('Mērķis un piezīme').click(); await pg.screenshot(path=str(OUT/'panel-1.png')); print((await P.inner_text()).replace('\n',' | '))
    x=(await P.locator('.city').nth(1).inner_text()).replace('\n',' '); assert 'Trūkst: 1,856 koks 10h 18min' in x,x
    await P.locator('.city').nth(1).get_by_text('Sūtīt uz šejieni').click(); print('transport',await pg.evaluate('L.slice(-1)'))
    b=await P.locator('header b').bounding_box(); await pg.mouse.move(b['x']+20,b['y']+10); await pg.mouse.down(); await pg.mouse.move(120,260,steps=5); await pg.mouse.up()
    await P.locator('header button').nth(0).click(); await P.locator('.sw button').nth(1).click(); await P.locator('.ord').nth(1).locator('button').nth(0).click(); await P.locator('select').select_option('en'); await pg.screenshot(path=str(OUT/'panel-2.png'))
    await P.locator('header button').nth(0).click(); await pg.wait_for_timeout(600)
    await pg.reload(); await pg.wait_for_timeout(3500); await pg.screenshot(path=str(OUT/'panel-3.png')); print('after reload',(await P.inner_text())[:60].replace('\n',' | '),await P.bounding_box())
    print('requests other than game page/icons:',[u for u in reqs if 'view=city' not in u and '/cdn/' not in u and 'gfsrv' not in u][:5]); print('errors',errs[:5]); await c.close()
asyncio.run(main())
