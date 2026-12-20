"""Render the in-game car in a fixed inspection pose. Only this test can reach the camera."""
import base64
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
 p=b.new_page(viewport={'width':1024,'height':600})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' and 'shader' in m.text.lower() else None)
 report={'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  def expose(route):
   js=(root/'game.js').read_text()
   at='        tick, pump61, resetClock61,'
   assert js.count(at)==1
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,personal,crashPhysics,player},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:100,shadows:1,water:0,effects:2,aa:true,traffic:1,crowd:1,rain:0})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  p.wait_for_timeout(1400)
  p.screenshot(path=out/'street.png',timeout=50000)
  photos=p.evaluate("""()=>{
   const {scene,renderer,cam,personal,player}=__qa.state.world.trace61
   const qc=cam.clone()
   function pose(object,a,b,fov){
     object.updateWorldMatrix(true,true)
     qc.position.copy(object.localToWorld(qc.position.clone().set(...a)))
     qc.lookAt(object.localToWorld(qc.position.clone().set(...b)))
     qc.fov=fov;qc.updateProjectionMatrix()
     renderer.render(scene,qc)
     return renderer.domElement.toDataURL().split(',')[1]
   }
   personal.visible=true
   return {driver:pose(personal,[3.64,1.68,4.79],[0,.78,0],39),
     cabin:pose(personal,[2.56,1.65,1.28],[.12,1.08,0],38),
     player:pose(player.root,[.53,1.69,1.73],[0,1.5,0],31)}
  }""")
  for k,frame in photos.items():(out/(k+'.png')).write_bytes(base64.b64decode(frame))
  p.set_viewport_size({'width':390,'height':844})
  p.evaluate("()=>{Object.assign(__qa.opt,__qa.presets[1]);__qa.state.world.apply()}")
  p.wait_for_timeout(2700)
  p.screenshot(path=out/'portrait.png',timeout=50000)
  report['portrait']=p.evaluate("()=>{const c=__qa.state.world.trace61.renderer.domElement;return [c.width,c.height]}")
  assert not errors,errors
 finally:
  (out/'views.json').write_text(json.dumps(report,indent=2))
  b.close()
