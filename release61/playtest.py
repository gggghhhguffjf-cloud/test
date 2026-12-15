"""Actual RAF and keyboard road crossing, no teleport after one-time scenario setup."""
import functools,http.server,threading,json,time
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve();out=Path('world61-results');out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450},accept_downloads=True)
 p.on('console',lambda m: print('BROWSER CONSOLE:',m.text,flush=True) if m.type=='error' else None)
 errors=[];p.on('pageerror',lambda e:(errors.append(e.stack or str(e)),print('BROWSER ERROR:',str(e),flush=True)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  assert p.evaluate('typeof window.__qa==="object" && typeof window.__aysuGrid61==="object" && typeof window.__aysuWorld61==="object"'),errors
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000)
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
  failure=p.locator('#startupError')
  assert not failure.count(),failure.inner_text() if failure.count() else ''
  assert p.locator('#hud').is_visible(),errors
  assert p.evaluate('typeof __aysuWorld61Active==="object"')
  p.evaluate("""()=>{const {g,state}=__qa;g.drive=true;g.x=g.car.x=0;g.z=g.car.z=1090;g.yaw=g.car.yaw=Math.PI;__aysuRegionActive.update(0,1090,1);__aysuWorld61Active.update(.2,0);state.world.resetFleet()}""")
  p.keyboard.press('F3');p.keyboard.down('KeyW')
  start=time.monotonic();records=[]
  while time.monotonic()-start<180:
   p.wait_for_timeout(2000)
   row=p.evaluate("""()=>({x:__qa.g.x,z:__qa.g.z,drive:__qa.g.drive,stats:{...__aysuWorld61Active.stats},oldLoaded:__aysuRegionActive.stats.loaded,render:__qa.state.world.renderStats()})""")
   row['elapsed']=round(time.monotonic()-start,2);records.append(row);print('DRIVE61:',json.dumps(row),flush=True)
   assert not errors,errors
   if row['z']>1130:break
  p.keyboard.up('KeyW')
  assert records[-1]['z']>1112,records[-1]
  assert records[-1]['stats']['loaded']<=9,records[-1]
  assert p.evaluate('__qa.state.world.collisionTest(0,1125,.98,true)')==False
  assert p.evaluate('typeof __aysuGrid61.route({x:-600,z:-1888},{x:-600,z:7108}).length')=='number'
  with p.expect_download() as dl:p.get_by_text('Экспорт JSON',exact=True).click()
  dl.value.save_as(out/'f3.json')
  p.screenshot(path=str(out/'road.png'))
  # Separate walk-in purchase scenario; not part of driving distance.
  v=p.evaluate('()=>__aysuGrid61.layouts.flatMap(c=>c.venues).find(v=>v.kind==="grocery")')
  p.evaluate('v=>{const {g,state}=__qa;g.drive=false;g.x=v.x;g.z=v.z-8;g.yaw=Math.PI;state.world.walker.reset();}',v)
  p.wait_for_timeout(2500)
  assert p.evaluate('v=>!__qa.state.world.collisionTest(v.x,v.z-v.d/2,.3,false)',v)
  # Use a short independent interaction setup at the physical counter.
  p.evaluate('v=>{__qa.g.x=v.x;__qa.g.z=v.z+2.1}',v)
  before=p.evaluate('()=>({money:__qa.g.money,apple:__qa.g.bag?.apple||0})')
  p.keyboard.press('KeyE');p.wait_for_timeout(1000)
  after=p.evaluate('()=>({money:__qa.g.money,apple:__qa.g.bag?.apple||0})')
  assert before['money']-after['money']==8 and after['apple']==before['apple']+1,(before,after)
  p.screenshot(path=str(out/'shop.png'))
  print('SHOP61:',json.dumps({'venue':v['name'],'before':before,'after':after}),flush=True)
  (out/'drive.json').write_text(json.dumps(records,indent=2))
  print('DRIVE61 FINAL:',json.dumps({'distance':records[-1]['z']-1090,'seconds':records[-1]['elapsed'],'stats':records[-1]['stats'],'pageErrors':errors}),flush=True)
 finally:b.close();server.shutdown()
