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
 p=b.new_page(viewport={'width':800 if split else 928,'height':450 if split else 528})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' and 'shader' in m.text.lower() else None)
 report={'split':split,'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  def expose(route):
   js=(root/'game.js').read_text()
   at='        tick, pump61, resetClock61,'
   assert js.count(at)==1
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,personal,player,world61,cityUpdate,sun,hemi,sky,fx,res,screen,ortho},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:100,far:265,shadows:1,water:0,effects:2,aa:true,traffic:1,crowd:1,rain:0})")
  if split:
   p.evaluate("Object.assign(__qa.opt,{res:60,far:75,shadows:0,effects:0,aa:false})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()

  report['views']={}
  for area in ['player','forest','centre'] if split else ['centre','business','residential','forest','lake','industry']:
   row=p.evaluate('''([area,split])=>{
    const {g,state}=__qa
    const {scene,renderer:r,cam,personal,player,world61,cityUpdate,sun,hemi,sky,fx,res,screen,ortho}=state.world.trace61
    let eye,look
    if(area==='player'){eye=cam.position.toArray();look=cam.getWorldDirection(cam.position.clone()).add(cam.position).toArray()}else if(area==='centre'){
      eye=[13,2.25,15];look=[45,2.8,21]
    }else{
      const site=__aysuWorld61.layouts.find(s=>!s.excluded&&s.buildings.length&&s.buildings[0].kind===area&&s.x!==-3000&&s.z!==-1890&&(area!=='lake'||s.features.length))
      const b=site.buildings[0]
      if(area==='lake'){
       const f=site.features[0];eye=[f.x-18,2.8,f.z-49];look=[f.x,2,f.z]
      }else if(area==='forest'){
       eye=[site.x+3,2,site.z+20];look=[site.x+9,2.2,site.z+110]
      }else{
       eye=[b.x-b.w*.75,3.4,b.z-b.d*.5-21];look=[b.x,Math.min(10,b.h*.46),b.z]
      }
    }
    Object.assign(g,{x:eye[0],z:eye[2],time:967})
    state.world.walker.reset()
    for(let i=0;i<10;i++)world61.stream()
    world61.present(.02,1)
    // Previous versions refresh vegetation every .3 simulation seconds.
    // Advance that clock explicitly between long jumps on both builds.
    cityUpdate(performance.now()/1000+1,1)
    let crowns=0
    scene.traverseVisible(o=>{if(o.geometry?.userData?.leafStride08)crowns++})
    if(area==='centre'&&!crowns)throw Error('City vegetation did not refresh')
    const c=cam
    c.position.set(...eye);c.lookAt(...look);c.fov=62;c.updateProjectionMatrix();c.updateMatrixWorld()
    sun.position.set(g.x-42,47,g.z-36);sun.target.position.set(g.x,0,g.z);sun.intensity=2.3
    sky(c,1,1)
    player.root.visible=area==='player'
    if(split){
    r.shadowMap.enabled=true
    r.shadowMap.needsUpdate=true
    sun.castShadow=true
    sun.shadow.mapSize.set(1024,1024)
    const old=r.renderBufferDirect
    const draw=[]
    r.renderBufferDirect=function(camera,scene,geometry,mat,m,group){
      const n=m.isInstancedMesh?m.count:1
      let q=m,keys=[]
      while(q&&q.parent){keys.push(q.name||q.type);q=q.parent}
      draw.push([camera===c?'eye':'sun',keys.reverse().join('/'),n,
       Math.floor(n*Math.min(geometry.index?.count??geometry.attributes.position.count,geometry.drawRange.count,group?.count??Infinity)/3),
       m.material?.name||m.material.type,geometry.type,!!m.userData.static61])
      return old.apply(this,arguments)
    }
    r.info.reset()
    try{r.render(scene,c)}finally{r.renderBufferDirect=old}
    return {eye,look,crowns,calls:r.info.render.calls,triangles:r.info.render.triangles,draw,photo:r.domElement.toDataURL().split(',')[1]}
    }
    r.shadowMap.needsUpdate=true
    r.info.reset()
    fx.post(1,1)
    r.setRenderTarget(res)
    r.render(scene,c)
    const {calls,triangles}=r.info.render
    r.setRenderTarget(null)
    r.render(screen,ortho)
    return {eye,look,crowns,calls,triangles,photo:r.domElement.toDataURL().split(',')[1]}
   }''',[area,split])
   (out/(area+'.png')).write_bytes(base64.b64decode(row.pop('photo')))
   report['views'][area]=row
   print(area,row['calls'],row['triangles'],flush=True)
  assert not errors,errors
 finally:
  (out/'look.json').write_text(json.dumps(report,indent=2))
  b.close()
