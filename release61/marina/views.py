"""Render moorings and breakable planters in the unmodified city. Only this test can reach the camera."""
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
 p=b.new_page(viewport={'width':928,'height':550})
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
  photos=p.evaluate("""()=>{
   const {scene,renderer,cam,personal,player,crashPhysics}=__qa.state.world.trace61
   const qc=cam.clone()
   function pose(object,a,b,fov){
     object.updateWorldMatrix(true,true)
     qc.position.copy(object.localToWorld(qc.position.clone().set(...a)))
     qc.lookAt(object.localToWorld(qc.position.clone().set(...b)))
     qc.fov=fov;qc.updateProjectionMatrix()
     renderer.render(scene,qc)
     return renderer.domElement.toDataURL().split(',')[1]
   }
   const planters=crashPhysics.obstacles.filter(p=>p.type===1)
   const {x,z}=planters.find(p=>p.z<12&&p.x>1)
   const counts=()=>{let c={};scene.traverse(m=>{
     if(/^(Aysu •|Marina)/.test(m.geometry?.name)){
       const k=m.geometry.name
       c[k]=(c[k]??0)+(m.isInstancedMesh?m.count:1)
     }
   });return c}
   return {report:{counts:counts(),x,z,total:planters.length},
     view:pose(scene,[1.55,2.56,8.38],[1.7,1.13,-1.5],53),
     berth:pose(scene,[8.26,1.58,-3.6],[4.94,.25,-9.67],47),
     sails:pose(scene,[2.6,2.4,-3.6],[-5.2,2.96,-14.8],46),
     rail:pose(scene,[-1.32,1.42,2.06],[-.845,.71,.52],53),
     garden:pose(scene,[x+1.12,1.49,z+1.84],[x,.68,z],47)}
  }""")
  report.update(photos.pop('report'))
  for k,frame in photos.items():(out/(k+'.png')).write_bytes(base64.b64decode(frame))

  if not os.getenv('BASELINE'):
   counts=report['counts']
   assert counts['Aysu • garden']+counts['Aysu • garden far']==report['total']
   assert counts['Aysu • lifering']==11
   assert counts['Aysu • regatta']==20
   assert counts['Aysu • Tuman']==counts['Aysu • Bodom']==1
   report['impact']=p.evaluate("""()=>{
      const {g,state}=__qa
      const {crashPhysics:w,scene}=state.world.trace61
      const target=w.obstacles.find(p=>p.type===1&&w.active(p))
      const count=()=>scene.children.filter(m=>m.name.startsWith('Aysu • garden')).reduce((n,m)=>n+m.count,0)
      const before=count()
      const reports=[]
      g.car.yaw=0
      const result=w.test(target.x,target.z+1.9,8,{offense:id=>reports.push(id)})
      w.step(.02)
      const broken=count(),shards=w.count
      const hit=!w.active(target)
      g.day++
      w.step(.02)
      return {before,broken,shards,result,hit,next:count(),reports}
   }""")
   d=report['impact']
   assert d['before']==d['next']==d['broken']+1 and d['hit'] and d['shards']==20,d
  print(report,flush=True)
  assert not errors,errors
 finally:
  (out/'views.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
  b.close()
