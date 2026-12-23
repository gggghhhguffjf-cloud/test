"""Spawn just before an encounter. Play it via normal input. No position writes
during the run, no forced reputation, progression, hit or interaction results."""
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
  p.evaluate("""()=>{
   const {g,state}=__qa,n=state.citizens.find(p=>p.street61===1)
   let spawn
   for(let i=0;i<24&&!spawn;i++){
     const yaw=i*Math.PI/12
     const point=r=>({x:n.x-Math.sin(yaw)*r,z:n.z+Math.cos(yaw)*r,yaw,angle:yaw})
     if(Array.from({length:19},(_,j)=>point(.8+j*.1)).every(v=>!state.world.collisionTest(v.x,v.z,.28)))spawn=point(2.6)
   }
   if(!spawn)throw Error('No allowed approach')
   Object.assign(g,spawn)
   state.world.walker.reset()
   window.track={air:0,min:99,blows:0,spawn}
   function probe(){
      if(state.world.walker.state.air)track.air++
      track.current=Math.hypot(g.x-n.x,g.z-n.z)
      track.min=Math.min(track.min,track.current)
      if(n.duel61?.wind>0)track.blows++
      requestAnimationFrame(probe)
   }
   probe()
  }""")
  p.wait_for_timeout(1200)
  p.keyboard.down('ShiftLeft');p.keyboard.down('KeyW')
  p.wait_for_timeout(2800)
  p.keyboard.up('KeyW');p.keyboard.up('ShiftLeft')
  p.wait_for_timeout(600)
  report['run']=p.evaluate('track')
  print('Approach',report['run'],errors,flush=True)
  assert .52<report['run']['min']<1.34 and report['run']['air']==0
  assert report["run"]["current"]<1.48
  # E must not open a conversation with an untracked passer-by.
  p.keyboard.press('KeyE')
  p.wait_for_timeout(300)
  assert not p.evaluate('!!__qa.state.panel')
  report['unprompted']=False
  p.keyboard.press('KeyQ')
  p.wait_for_function('()=>!!__qa.state.panel',timeout=12000)
  if p.evaluate("__qa.state.panel==='choices'"):
   p.locator('#panel button').filter(has_text='Сафар').first.click(timeout=13000)
  p.locator('[data-do^="soc:no61:"]').first.click(timeout=20000)
  p.wait_for_function("()=>track.blows>0",timeout=20000)
  p.wait_for_function('()=>__qa.state.citizens.some(n=>n.street61===1&&n.duel61?.count>=1)',timeout=18000)
  report['response']=p.evaluate('track')
  p.screenshot(path=str(out/'encounter.png'),timeout=55000)
  assert not errors,errors
  print(report,flush=True)
 except Exception as e:
  report['failure']=str(e)[:400]
  print(report,p.locator('body').inner_text()[-450:],flush=True)
  p.screenshot(path=str(out/'street-failure.png'),timeout=60000)
  raise
 finally:
  (out/'street.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
  b.close();server.shutdown()
