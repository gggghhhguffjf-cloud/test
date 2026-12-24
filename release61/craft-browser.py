"""Inspect rendered furnishings with a local-only camera hook."""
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
 p=b.new_page(viewport={'width':900,'height':520})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' and 'shader' in m.text.lower() else None)
 report={'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  def expose(route):
   js=(root/'game.js').read_text()
   at='        tick, pump61, resetClock61,'
   assert js.count(at)==1
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,personal,crashPhysics,player,cars,drivers},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:100,shadows:0,water:0,effects:0,aa:true,traffic:1,crowd:1,rain:0})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  p.wait_for_timeout(1400)
  assert p.evaluate("()=>typeof Street06?.street==='function'")
  inventory=report['inventory']=p.evaluate("Harbour61.inventory")
  print(len(inventory),sum(inventory.values()),inventory,flush=True)
  assert len(inventory)==26 and min(inventory.values())>0,inventory
  for key,x,z,eye,target in [
    ('office',-28,697,[-26,1.63,695.38],[-28,1.31,700]),
    ('pub',-28,556,[-29.65,1.53,554],[-26.4,1.35,559.9]),
    ('home',16,33,[19.85,1.57,32],[16.46,1.09,36.42]),
    ('cafe',-18,31,[-17.28,1.57,29.37],[-21,1.2,34.92]),
    ('garage',28,76,[31.11,1.71,75.52],[34.4,1.21,81.08]),
    ('street',-15,10,[-11.28,1.6,8.8],[-19.1,3.2,28])]:
   p.evaluate("""([x,z])=>{const {g,state}=__qa
    Object.assign(g,{x,z,yaw:Math.PI,tilt:.16})
    state.world.walker.reset()}""",[x,z])
   if key in ('office','pub'):
    p.wait_for_function("z=>__aysuPlaces60Active.groups.some(v=>v.z===z&&v.group.visible&&v.roof&&!v.roof.visible&&v.liner?.visible)",arg=700 if key=='office' else 556,timeout=110000)
   p.evaluate("()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true)))))")
   photo=p.evaluate("""([a,b])=>{
     const {scene,renderer,cam,player}=__qa.state.world.trace61
     const view=cam.clone(),was=player.root.visible
     view.position.set(...a);view.lookAt(...b);view.fov=51
     view.updateProjectionMatrix();player.root.visible=false
     renderer.render(scene,view)
     player.root.visible=was
     return renderer.domElement.toDataURL().split(',')[1]
   }""",[eye,target])
   (out/(key+'.png')).write_bytes(base64.b64decode(photo))
   print(key,flush=True)
  assert not errors,errors
 finally:
  (out/'craft.json').write_text(json.dumps(report,indent=2))
  b.close()
