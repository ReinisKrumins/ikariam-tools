"""Building levels and the upgrade button (Empire Panel) in Chromium, on a made-up city with the game's styling. Screenshots go to tests/out."""
import asyncio, json, re, tempfile
from playwright.async_api import async_playwright
from pathlib import Path
HERE=Path(__file__).parent; OUT=HERE/'out'; OUT.mkdir(exist_ok=True)
H=(HERE/'fixtures/game-page.html').read_text(encoding='utf-8')
# position, type, name, level, extra fields; the game's styling puts them in place
B=[(0,'townHall','Rātsnams','8',{'canUpgrade':True}),(3,'academy','Akadēmija','7',{'canUpgrade':False}),(4,'warehouse','Noliktava','12',{'canUpgrade':'1'}),
   (5,'palace','Pils','5',{'isMaxLevel':True}),(6,'barracks','Kazarmas','3',{'isBusy':True}),(7,'tavern','Krodziņš',None,{}),(8,'buildingGround land','Brīvs laukums','0',{})]
pos=[None]*9
for i,k,n,l,x in B: pos[i]={'building':k,'name':n,**({'level':l} if l else {}),**x}
city='<div id="locations">'+''.join(f'<div id="position{i}" class="position{i} building {k}""><div class="img_pos"><div class="buildingimg" style="width:90px;height:60px;background:#b5482f"></div></div><a id="js_CityPosition{i}Link" title="{n}" href="?view={k}&amp;cityId=228&amp;position={i}" onclick="openB({i});return false"></a></div>' for i,k,n,l,_ in B)+'</div>'
js='''<script>
window.P=[];window.MODE='ok';window.POS=%s;let cur=228;
window.ikariam={model:{relatedCityData:{city_228:{id:228,name:'Pilsēta',coords:'[1:1]',tradegood:'1',relationship:'ownCity'},city_9:{id:9,name:'Ally',relationship:'deployed'},selectedCity:'city_228'},queueETA:[]},getScreen(){return {data:{id:cur,position:POS}}}};
function side(i,l,o={}){document.getElementById('sidebarWidget').innerHTML='<li><div id="buildingUpgrade"><ul class="actions"><li class="downgrade"><a class="action_btn" href="?view=buildings_demolition&position='+i+'" onclick="P.push(\\'DOWN\\');return false">-</a></li><li class="upgrade"><a id="js_buildingUpgradeButton" class="action_btn'+(o.off?' disabled':'')+'" href="?action='+(o.act||'UpgradeExistingBuilding')+'&actionRequest=x&cityId='+(o.city||228)+'&position='+i+'&level='+l+'" onclick="P.push(\\'up'+i+'\\');return false">+</a></li></ul></div></li>'}
function openB(i){L.push('open'+i);if(MODE=='never')return;setTimeout(()=>side(MODE=='wrong'?4:i,+POS[i].level+(MODE=='higher'?2:0),{off:MODE=='off',act:MODE=='act'?'Premium':'',city:MODE=='city'?9:0}),400)}
</script>'''%json.dumps(pos,ensure_ascii=False)
a=H.index('<div id="locations">'); b=H.index('<script',a); print('cut',b-a)
from html.parser import HTMLParser
class F(HTMLParser):                                         # where #locations ends
  d=0; end=None
  def handle_starttag(s,t,_): s.d+=t=='div'
  def handle_endtag(s,t):
    if t=='div' and s.end is None:
      s.d-=1
      if not s.d: s.end=s.getpos()
f=F(); f.feed(H[a:]); ls=H[a:].split('\n'); e=sum(len(x)+1 for x in ls[:f.end[0]-1])+f.end[1]+6
H=H[:a]+city+H[a+e:]
H=H.replace('</body>',js+'</body>').replace('id="multiPopup"','id="gone" hidden').replace('</head>','<style>#container{width:100%;height:100%}#worldview{width:1280px!important;height:850px}#worldmap{position:absolute!important;left:-2220px!important;top:-250px!important;margin:0!important}</style></head>',1)
ALL="[...document.querySelector('#empire-panel-levels').shadowRoot.querySelectorAll('.b')].map(e=>[+e.dataset.pos,e.querySelector('.n').textContent])"
async def main():
  async with async_playwright() as p:
    ext=str((HERE.parent/'empire-panel').resolve())
    c=await p.chromium.launch_persistent_context(tempfile.mkdtemp(),channel='chromium',headless=True,viewport={'width':1280,'height':900},device_scale_factor=2,args=[f'--disable-extensions-except={ext}',f'--load-extension={ext}'])
    pg=c.pages[0]; pg.set_default_timeout(5000); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    async def r(route):
      if route.request.resource_type!='document': await route.fulfill(status=404,body='')
      else: await route.fulfill(body=H,content_type='text/html; charset=utf-8')
    await c.route('**/*',r)
    async def fresh(mode='ok'):
      await pg.goto('https://s1-xx.ikariam.gameforge.com/?view=city'); await pg.evaluate(f"MODE='{mode}'"); await pg.wait_for_selector('#empire-panel-levels .b')
      await pg.mouse.move(5,5)
    lev=pg.locator('#empire-panel-levels'); tip=lambda i:lev.locator(f'.b[data-pos="{i}"] .t')
    async def hover(i):                                     # over the building itself, away from the level
      q=await pg.locator(f'#js_CityPosition{i}Link').bounding_box(); await pg.mouse.move(q['x']+q['width']/2-8,q['y']+q['height']/2+4); await pg.wait_for_timeout(450)
    async def press(i): await hover(i); await tip(i).locator('button').click()
    P=lambda:pg.evaluate('P')
    await fresh(); got=await pg.evaluate(ALL); print(got); assert got==[[0,'8'],[3,'7'],[4,'12'],[5,'5'],[6,'3'],[7,'?']],got
    assert await lev.locator('.t:visible').count()==0
    await pg.screenshot(path=str(OUT/'levels-1.png'))
    await hover(0); assert await tip(0).inner_text()=='▲ Upgrade to 9',await tip(0).inner_text(); assert await lev.locator('.t:visible').count()==1
    await pg.screenshot(path=str(OUT/'levels-2.png'))
    for i,w in((3,'cannot be upgraded yet'),(5,'Highest level'),(6,'busy'),(7,'does not show the level')):
      await hover(i); assert w in await tip(i).inner_text(),(i,await tip(i).inner_text()); assert await tip(i).locator('button').count()==(i in(3,6))
    await pg.mouse.move(5,5); await pg.wait_for_timeout(500); assert await lev.locator('.t:visible').count()==0
    assert await P()==[] and not [x for x in await pg.evaluate('L') if 'open' in x],'hovering did something'
    # one click presses once, even with a double click or an old button of another building still there
    await pg.evaluate('side(4,12)'); await hover(0); await tip(0).locator('button').dblclick(); await pg.wait_for_timeout(1500)
    assert await P()==['up0'],await P(); assert (await pg.evaluate('L')).count('open0')==1; assert 'Pressed' in await tip(0).inner_text()
    # the game starts it: this one shows the time, and every building can be added to the game's queue
    await pg.evaluate("Object.assign(POS[0],{building:'townHall constructionSite',completed:String(Math.floor(Date.now()/1000+1980))})"); await pg.wait_for_timeout(7000)
    await hover(0); assert 'Being upgraded: 3' in await tip(0).inner_text(); await pg.screenshot(path=str(OUT/'levels-3.png'))
    assert '+ Add to queue' in await tip(0).inner_text()
    await hover(4); assert await tip(4).inner_text()=='+ Add to queue',await tip(4).inner_text(); await pg.screenshot(path=str(OUT/'levels-4.png'))
    await hover(5); assert await tip(5).locator('button').count()==0
    await pg.evaluate('P.length=0'); await press(4); await pg.wait_for_timeout(1500); assert await P()==['up4'],await P()
    BUSY="Object.assign(POS[3],{building:'academy constructionSite',completed:String(Math.floor(Date.now()/1000+1980))})"
    for m,w,t,n in (('higher','Pressed',1500,1),('off','does not allow',1500,0),('act','different one, nothing was pressed (Premium)',9000,0)):
      await fresh(m); await pg.evaluate(BUSY); await pg.wait_for_timeout(1700); await press(0); await pg.wait_for_timeout(t); assert await P()==['up0']*n,(m,await P()); assert w in await tip(0).inner_text(),(m,await tip(0).inner_text())
    # nothing is pressed when the game says no, or its button is not the right one
    for m,w,t in(('off','does not allow',1500),('wrong','nothing was pressed',9000),('act','nothing was pressed',9000),('city','nothing was pressed',9000),('never','nothing was pressed',9000),('higher','nothing was pressed',9000)):
      await fresh(m); await press(0); await pg.wait_for_timeout(t); assert await P()==[],(m,await P()); assert w in await tip(0).inner_text(),(m,await tip(0).inner_text())
    await fresh(); await press(0); await pg.mouse.click(600,700); await pg.wait_for_timeout(1500); assert await P()==[]; assert 'Stopped' in await tip(0).inner_text()
    await fresh(); await pg.evaluate("document.querySelector('#empire-panel-levels').shadowRoot.querySelector('button').click()"); await pg.wait_for_timeout(1200); assert await P()==[],'a click by a script counted'
    await pg.evaluate("ikariam.model.relatedCityData.selectedCity='city_9';cur=9"); await pg.wait_for_timeout(2000); assert await lev.count()==0
    print('errors',errs); assert not errs; print('OK'); await c.close()
asyncio.run(main())
