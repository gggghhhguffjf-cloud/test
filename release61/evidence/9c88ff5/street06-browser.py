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
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{people,scene,renderer,cam,personal,crashPhysics,player,cars,drivers},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:2,rain:0})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
  p.wait_for_timeout(1400)
  assert p.evaluate("()=>typeof Street06?.street==='function'")
  probe=report['probe']=p.evaluate('''()=>{
    const {g,state}=__qa, {people}=state.world.trace61
    Object.assign(g,{x:-10,z:6,time:1020,drive:false,follow:-1})
    const [a,b]=state.citizens.slice(4,6)
    for(const c of [a,b]){
      c.x=c.path[0][0];c.z=c.path[0][1];c.nav=null
    }
    const previous=state.traffic
    state.traffic=[]
    const turn=t=>{people(1/60,t);return [a.activity,b.activity,a.label,b.label]}
    const talk=[turn(6.8),turn(9.4)]
    const walker=state.citizens[2]
    Object.assign(walker,{x:-5,z:7.8,nav:null})
    const car={...previous[0],x:-5,z:15.8,s:10,fx:0,fz:-1}
    state.traffic=[car]
    const sample=()=>({x:walker.x,z:walker.z,label:walker.label,activity:walker.activity})
    const before=sample()
    for(let k=0;k<12;k++){car.z-=10/60;people(1/60,10+k/60)}
    const near=sample()
    state.traffic=[]
    people(1/60,10.3)
    const after=sample()
    people(1/60,14)
    const resume=sample()
    state.traffic=previous
    return {talk,before,near,after,resume,panel:!!state.panel}
  }''')
  print(probe,errors,flush=True)
  assert not errors and not probe['panel']
  assert [q[:2] for q in probe['talk']]==[['chat','still'],['still','chat']]
  assert abs(probe['near']['x']-probe['before']['x'])>.22
  assert probe['near']['activity']=='walk' and probe['after']['activity']=='still'
  assert probe['resume']['activity']==probe['before']['activity']=='carry'
 finally:
  (out/'street-probe.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
  b.close()
