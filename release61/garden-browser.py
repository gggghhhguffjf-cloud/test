"""Fixed approach at each stop. Use both E and the mobile action button."""
import json,os,functools,threading,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':960,'height':540})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 report={'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:65,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  report['walk']=[]
  for i,word in enumerate(['Солнечная орбита','Медный дождь','Голос ветра']):
   p.evaluate("""i=>{
     const p=__aysuWorld61.stops[i],{state,g}=__qa
     Object.assign(g,{x:p.x,z:p.z+2.29,yaw:0,angle:0})
     state.world.walker.reset()
     if(state.world.collisionTest(g.x,g.z,.27)||!state.world.collisionTest(p.x,p.z,.27))
       throw Error('Access or obstruction '+p.name)
   }""",i)
   p.wait_for_function("word=>document.querySelector('#venueAction61')?.innerText.includes(word)",arg=word,timeout=18000)
   p.wait_for_timeout(1800)
   if i==1:p.locator('#venueAction61').click(timeout=12000)
   else:p.keyboard.press('KeyE')
   p.wait_for_function("i=>__qa.g.soundWalk61?.step===(i+1)%3",arg=i,timeout=13000)
   report['walk'].append(p.evaluate('()=>__qa.g.soundWalk61'))
   p.screenshot(path=out/('garden-'+str(i)+'.png'))
  assert report['walk'][-1]['complete']
  assert p.evaluate("JSON.parse(localStorage.getItem('aysu61-test:save')).soundWalk61.complete")
  assert not errors,errors
 finally:
  (out/'garden.json').write_text(json.dumps(report,indent=2))
  b.close()
