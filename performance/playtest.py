"""Ordinary browser input and frame-loop smoke test. One-time scenario setup is marked explicitly."""
import functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve();out=Path('profile-results');out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450},accept_downloads=True)
 errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('BROWSER ERROR:',str(e),flush=True)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000);p.wait_for_selector('#hud',state='visible',timeout=180000)
  p.keyboard.press('F3')
  assert p.get_by_text('Экспорт JSON',exact=True).is_visible()
  before=p.evaluate('()=>({x:__qa.g.x,z:__qa.g.z})')
  p.keyboard.down('KeyW');p.wait_for_timeout(4500);p.keyboard.up('KeyW')
  after=p.evaluate('()=>({x:__qa.g.x,z:__qa.g.z})')
  assert abs(after['x']-before['x'])+abs(after['z']-before['z'])>.1,(before,after)
  # Initial driving scenario setup; all further movement through normal RAF and keyboard.
  p.evaluate("""()=>{const {g,state}=__qa;g.drive=true;g.x=g.car.x=0;g.z=g.car.z=420;g.yaw=g.car.yaw=Math.PI;__aysuRegionActive.update(0,420,1);state.world.resetFleet()}""")
  p.keyboard.down('KeyW');p.wait_for_timeout(10000);p.keyboard.up('KeyW')
  drive=p.evaluate('()=>({z:__qa.g.z,drive:__qa.g.drive})')
  assert drive['drive'] and drive['z']>421,drive
  # Initial office scenario setup, then use actual interaction key and select answer.
  p.evaluate("""()=>{const {g,state}=__qa;g.drive=false;g.x=-24;g.z=697.65;__aysuRegionActive.update(g.x,g.z,1);state.world.walker.reset();__aysuPlaces60Active.update(.2,5)}""")
  p.keyboard.press('KeyE');p.wait_for_selector('#life50',timeout=15000)
  p.locator('#life50 button').first.click()
  assert p.evaluate('__aysuLife50.data().work?.index')==1
  with p.expect_download() as dl:p.get_by_text('Экспорт JSON',exact=True).click()
  dl.value.save_as(out/'normal-play.json')
  report=json.loads((out/'normal-play.json').read_text());assert len(report['frames'])>2 and any(r['cpuMs']>0 for r in report['frames'])
  assert not errors,errors
  print('NORMAL PLAY:',json.dumps({'walkFrom':before,'walkTo':after,'drive':drive,'officeTask':1,'diagnostics':report['summary'],'frames':len(report['frames'])}),flush=True)
 finally:b.close();server.shutdown()
