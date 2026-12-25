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
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,personal,crashPhysics,player,cars,drivers},").encode(),content_type='text/javascript')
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
   const {cars,drivers,crashPhysics}=__qa.state.world.trace61
   const {g,state}=__qa
   const moving=state.traffic.find(k=>k.kind===12)
   const startup={placed:Harbour61.placed,moving:!!moving,driver:moving?.rider?.position.x}
   const shore=pose(scene,[-.2,1.77,8.4],[-2.95,1.35,3.9],40)
   const coffee=pose(scene,[-2.3,1.51,7.0],[-4.04,1.12,10.27],37)
   Object.assign(g,{activeModel:12,drive:true})
   g.car.kind=12
   const gt=cars.draw(.016,1)
   gt.position.copy(personal.position)
   gt.rotation.copy(personal.rotation)
   gt.userData.paint.color.set(0xc52d16)
   const wheels=gt.children.filter(m=>m.name==='wheel').length
   const glass=gt.getObjectByName('glazing')
   const body=gt.children.find(m=>m.userData.damageable)
   const before=body.geometry.attributes.position.array.slice()
   const delta=()=>body.geometry.attributes.position.array.reduce((d,x,i)=>Math.max(d,Math.abs(x-before[i])),0)
   const drive=pose(gt,[3.62,1.59,4.56],[0,.7,0],38)
   const cabin=pose(gt,[2.21,1.47,1.07],[.05,.94,.2],38)
   const rear=pose(gt,[-3.6,1.28,-4.42],[0,.71,0],37)
   crashPhysics.dent(gt,{damage:76,zones:{front:{x:.51,z:2.1,power:1}}})
   const dent=delta(),cracked=!!gt.getObjectByName('impact-glass')
   const collision=pose(gt,[3.62,1.59,4.56],[0,.7,0],38)
   crashPhysics.dent(gt,{damage:0})
   g.drive=false
   return {startup:{...startup,wheels,name:gt.name,glass:glass.material.opacity,dent,repair:delta(),cracked},
      shore,coffee,drive,cabin,rear,collision}
  }""")
  report.update(photos.pop('startup'))
  for k,frame in photos.items():(out/(k+'.png')).write_bytes(base64.b64decode(frame))
  print(report,flush=True)
  assert len(report['placed'])==15 and report['moving'] and abs(report['driver']-.405)<.001
  assert report['name']=='Chevrolet Camaro' and report['wheels']==4 and report['glass']<.24
  assert report['cracked'] and report['dent']>.24 and report['repair']==0
  before=p.evaluate("""()=>{const {g,state}=__qa
   Object.assign(g,{x:-3.6,z:8.5,yaw:0,tilt:.125})
   state.world.walker.reset()
   return [g.money,g.bag.coffee||0]
  }""")
  p.wait_for_timeout(1200)
  p.keyboard.press('KeyQ')
  p.wait_for_function("()=>!!__qa.state.panel",timeout=25000)
  if p.evaluate("__qa.state.panel==='choices'"):
   index=p.evaluate("__qa.state.options.findIndex(o=>o.id==='stand')")
   assert index>=0
   p.locator(f'#panel [data-do="choose:{index}"]').last.click()
  p.locator('#panel [data-do="coffee"]').last.click(timeout=24000)
  report['purchase']=p.evaluate("()=>[__qa.g.money,__qa.g.bag.coffee||0]")
  assert report['purchase']==[before[0]-65,before[1]+1]
  p.set_viewport_size({'width':390,'height':844})
  p.evaluate("()=>{Object.assign(__qa.opt,__qa.presets[1]);__qa.state.world.apply()}")
  p.wait_for_timeout(2700)
  p.screenshot(path=out/'portrait.png',timeout=50000)
  report['portrait']=p.evaluate("()=>{const c=__qa.state.world.trace61.renderer.domElement;return [c.width,c.height]}")
  assert not errors,errors
 finally:
  (out/'views.json').write_text(json.dumps(report,indent=2))
  b.close()
