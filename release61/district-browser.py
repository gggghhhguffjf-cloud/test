"""Inspect park water and the original district materials. Only this test can reach the camera."""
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
 p=b.new_page(viewport={'width':896,'height':504})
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
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:100,shadows:0,water:0,effects:1,aa:true,traffic:1,crowd:1,rain:0})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  # Start at a known garden and inspect three streamed districts, using the
  # original in-game renderer and a separate test camera. No manual tick.
  for kind in ['garden','villas','business','industry']:
   report[kind]=p.evaluate("""kind=>{
     const {state,g}=__qa
     const {stops,layouts}=__aysuWorld61
     const lot=kind==='garden'?stops[1]:layouts.filter(s=>!s.excluded).flatMap(s=>s.buildings).find(b=>b.kind===kind)
     const {x,z}=lot
     const front=z-(lot.d||0)*.5
     Object.assign(g,{x,z:front-3,angle:Math.PI,yaw:Math.PI})
     state.world.walker.reset()
     return {x,z,front,kind}
   }""",kind)
   p.evaluate("""()=>new Promise(resolve=>{
     let n=0;function f(){if(++n>6)resolve();else requestAnimationFrame(f)}requestAnimationFrame(f)
   })""")
   print('pool',p.evaluate("""()=>__qa.state.world.trace61.scene.getObjectByName('world61').children
        .filter(m=>m.isInstancedMesh).map(m=>[m.count,m.geometry.type,m.visible,m.position.x,m.position.z])"""),flush=True)
   shot=p.evaluate("""({kind,x,z,front})=>{
      const {scene,renderer,cam}=__qa.state.world.trace61
      const target=scene.getObjectByName('world61')
      if(!target)throw Error('Missing scene')
      const jets=target.children.find(m=>m.isInstancedMesh&&m.instanceMatrix.count===456)
      if(kind==='garden'&&!jets?.visible)throw Error('Water missing '+[jets?.count,jets?.visible,__qa.g.x,__qa.g.z])
      if(kind!=='garden'&&jets?.visible)throw Error('Water not culled')
      const qc=cam.clone()
      qc.position.set(x+(kind==='garden'?2:7),kind==='garden'?2.25:4,front-(kind==='garden'?4.4:15))
      qc.lookAt(x,kind==='garden'?1.28:5.4,front)
      qc.fov=51;qc.updateProjectionMatrix()
      renderer.render(scene,qc)
      return renderer.domElement.toDataURL().split(',')[1]
   }""",report[kind])
   (out/(kind+'.png')).write_bytes(base64.b64decode(shot))
   print(kind,report[kind],flush=True)
  assert not errors,errors
 finally:
  (out/'districts.json').write_text(json.dumps(report,indent=2))
  b.close()
