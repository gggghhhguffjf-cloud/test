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
 p=b.new_page(viewport={'width':792,'height':480})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' and 'shader' in m.text.lower() else None)
 report={'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  def expose(route):
   js=(root/'game.js').read_text()
   at='        tick, pump61, resetClock61,'
   assert js.count(at)==1
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,personal,crashPhysics,player,drivers,parked,solids,cars},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:100,shadows:0,water:0,effects:0,aa:false,traffic:2,crowd:1,rain:0})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  p.wait_for_timeout(1400)
  report['traffic']=p.evaluate('''()=>{
    const {g,state}=__qa
    const {parked,solids}=state.world.trace61
    const traffic=state.traffic
    return {parked,car:g.car,lanes:[...new Set(traffic.map(v=>v.p.lane))],
        models:[...new Set(traffic.map(v=>v.model.name))],
        intersections:parked.map(([x,z])=>solids.filter(q=>!q.slot&&Math.abs(q.x-x)<q.a+2.28&&Math.abs(q.z-z)<q.b+.965).map(q=>[q.x,q.z])),
        drivers:traffic.filter(v=>!!v.rider).length,n:traffic.length}
  }''')
  print(report['traffic'],flush=True)
  assert set(report['traffic']['lanes'])=={1.4,-1.4,4.2,-4.2}
  assert not any(report['traffic']['intersections']),report['traffic']['intersections']
  assert report['traffic']['drivers']==report['traffic']['n']
  assert all(m.startswith('Chevrolet ') for m in report['traffic']['models'])
  assert len(report['traffic']['models'])>=12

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
   return {boulevard:pose(scene,[14,9,16],[49,.5,18],49),front:pose(player.head,[0,81,610],[0,78,0],26),
     side:pose(player.head,[-404,85,457],[0,80,0],26),
     driver:pose(personal,[3.64,1.68,4.79],[0,.78,0],39),
     cabin:pose(personal,[2.56,1.65,1.28],[.12,1.08,0],38),
     player:pose(player.root,[.53,1.69,1.73],[0,1.5,0],31)}
  }""")
  for k,frame in photos.items():(out/(k+'.png')).write_bytes(base64.b64decode(frame))
  assert not errors,errors
 finally:
  (out/'views.json').write_text(json.dumps(report,indent=2))
  b.close()
