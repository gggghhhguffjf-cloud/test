"""Sample identical sun, camera and district positions. Scene edits are test-only. Only this test can reach the camera."""
import base64
import json,os,functools,threading,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
split=os.getenv('SCENE_SPLIT')=='1'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(has_touch=True,is_mobile=True,viewport={'width':390,'height':844})
 errors=[]
 p.on('pageerror',lambda e:(print(str(e)[:480],flush=True),errors.append(str(e))))
 p.on('console',lambda m:(print(m.text[:1300],flush=True),errors.append(m.text[:1600])) if m.type=='error' else None)
 report={'split':split,'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  def expose(route):
   js=(root/'game.js').read_text()
   at='        tick, pump61, resetClock61,'
   assert js.count(at)==1
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,hidden,renderer,cam,personal,player,world61,cityUpdate,sun,hemi,sky,fx,res,screen,ortho},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:65,far:180,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
  if split:
   p.evaluate("Object.assign(__qa.opt,{res:60,far:75,shadows:0,effects:0,aa:false})")
  p.locator('[data-do="new"]').first.tap()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()

  report["walk"]=p.evaluate("""()=>{
   const {keys,g,state}=__qa,w=state.world
   const {world61:world,cam,player}=w.trace61
   const f=__aysuWorld61.layouts.find(s=>s.features[0]?.kind==='hills'&&s.z!==-1890).features[0]
   Object.assign(g,{x:f.x,z:f.z+45,yaw:0,angle:0,time:935,cameraMode:0})
   for(let j=0;j<10;j++)world.stream()
   w.walker.reset();w.resetClock61()
   const start=g.z
   keys.KeyW=keys.ShiftLeft=true
   let steps=0,peak=0
   const shots=[]
   try{
     while(g.z>f.z-42&&steps++<2600){
      w.walkTest(1/60)
      const ground=world.altitude(g.x,g.z)
      peak=Math.max(peak,ground)
      if(ground>6&&!shots.length||ground>18&&shots.length===1||steps>900&&shots.length===2&&ground<5){
       w.tick(0)
       const clearance=cam.position.y-world.altitude(cam.position.x,cam.position.z)
       shots.push({ground,feet:player.root.position.y,clearance})
      }
     }
   }finally{keys.KeyW=keys.ShiftLeft=false}
   return {steps,peak,distance:start-g.z,shots}
  }""")
  print(report)
  assert report['walk']['distance']>86 and report['walk']['peak']>15
  assert all(a['clearance']>.06 and abs(a['ground']+.027-a['feet'])<.015 for a in report['walk']['shots'])
  p.screenshot(path=str(out/'mobile.png'),timeout=120000)
  assert not errors
 finally:
  (out/'climb.json').write_text(json.dumps(report,indent=2))
  b.close()
