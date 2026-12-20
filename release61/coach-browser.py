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
 p=b.new_page(viewport={'width':960,'height':540})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 report={'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  def expose(route):
   js=(root/'game.js').read_text()
   at='        tick, pump61, resetClock61,'
   assert js.count(at)==1
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,personal,crashPhysics},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:100,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  report.update(p.evaluate("""()=>{
   const {scene,renderer,cam,personal:car,crashPhysics:physics}=__qa.state.world.trace61
   const camera=cam.clone(),glass=car.getObjectByName('glazing')
   const shot=()=>{
    car.visible=true
    camera.position.copy(car.localToWorld(cam.position.clone().set(3.64,1.68,4.79)))
    camera.lookAt(car.localToWorld(cam.position.clone().set(0,.78,0)))
    camera.fov=39;camera.updateProjectionMatrix()
    renderer.render(scene,camera)
    return renderer.domElement.toDataURL('image/png').split(',')[1]
   }
   const body=car.children.find(o=>o.userData.damageable)
   const positions=()=>body.geometry.attributes.position.array.slice()
   physics.dent(car,{damage:0})
   const original=positions(),before=shot()
   physics.dent(car,{damage:70,zones:{front:{x:.54,z:2.18,power:1}}})
   const after=shot(),dent=positions(),detached=!!scene.getObjectByName('loose-plate')
   const delta=(v)=>v.reduce((n,x,i)=>Math.max(n,Math.abs(x-original[i])),0)
   const cracked=!!car.getObjectByName('impact-glass')
   physics.dent(car,{damage:0})
   const v=__qa.state.traffic.find(o=>o.model?.getObjectByName('glazing'))
   const a=v.model.children[0].geometry
   physics.dentTraffic(v,v.fx,v.fz,15)
   return {detached,removed:!scene.getObjectByName('loose-plate'),before,after,dent:delta(dent),cracked,repair:delta(positions()),opacity:glass.material.opacity,
   coat:car.userData.paint.clearcoat,cloned:a!==v.model.children[0].geometry}
  }"""))
  for k in ['before','after']:(out/(k+'.png')).write_bytes(base64.b64decode(report.pop(k)))
  print(report)
  assert report['detached'] and report['removed']
  assert report['repair']==0 and report['opacity']<.24
  assert report['coat']==.79 and report['cloned'] and report['cracked'] and report['dent']>.25
  assert not errors,errors
 finally:
  (out/'coach.json').write_text(json.dumps(report,indent=2))
  b.close()
