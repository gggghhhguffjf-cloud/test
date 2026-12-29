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
 p.on('pageerror',lambda e:(print(str(e)[:480],flush=True),errors.append(str(e))))
 p.on('console',lambda m:(print(m.text[:1300],flush=True),errors.append(m.text[:1600])) if m.type=='error' else None)
 report={'split':split,'errors':errors,'revision':(root/'build-revision.txt').read_text().strip()}
 try:
  def expose(route):
   js=(root/'game.js').read_text()
   at='        tick, pump61, resetClock61,'
   assert js.count(at)==1
   route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,hidden,tex,renderer,cam,personal,player,world61,cityUpdate,sun,hemi,sky,fx,res,screen,ortho},").encode(),content_type='text/javascript')
  p.route('**/game.js*',expose)
  p.add_init_script('let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)')
  p.goto('http://127.0.0.1:'+str(server.server_port),timeout=80000)
  p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:85,far:265,shadows:0,water:2,effects:1,aa:false,traffic:1,crowd:1,rain:0})")
  if split:
   p.evaluate("Object.assign(__qa.opt,{res:60,far:75,shadows:0,effects:0,aa:false})")
  p.locator('[data-do="new"]').first.click()
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
  assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()

  baseline=bool(os.getenv('BASELINE'))
  if not baseline:
   report['textures']=p.evaluate('''()=>['rock_face_03','rock_face_03-n'].map(key=>{
     const t=__qa.state.world.trace61.tex[key]
     return [t.image.width,t.image.height,t.colorSpace]
   })''')
   assert report['textures']==[[1024,1024,'srgb'],[1024,1024,'']],report['textures']
  report['views']={}
  print('Started',report['revision'],flush=True)
  for area in ['bay','dusk','gale','hills','stone','lake','storm','snow','fog','fountain']:
   row=p.evaluate("""area=>{
     const {g,opt,state}=__qa,w=state.world
     const {scene,renderer:r,cam,personal,player,world61,cityUpdate,sun,hemi,sky,fx,res,screen,ortho}=w.trace61
     let eye=[10.9,1.54,-12.5],look=[-2,.2,-40]
     const mode=({storm:7,snow:9,fog:8,gale:10})[area]||0
     if(area==='hills'||area==='lake'||area==='stone'){
       const site=__aysuWorld61.layouts.find(s=>!s.excluded&&s.features[0]?.kind===(area==='lake'?'lake':'hills')&&s.x!==-3000&&s.z!==-1890)
       const f=site.features[0]
       eye=[f.x-13,area==='lake'?3.7:12,f.z-61];look=[f.x,area==='lake'?1:10,f.z]
       if(area==='stone'){eye=[f.x+6,7.8,f.z-34];look=[f.x+7,9,f.z-17]}
     }else if(area==='fountain'){
       const site=__aysuWorld61.stops.find(o=>o.variant===1)
       eye=[site.x-1.8,2.3,site.z+4.6];look=[site.x,1.41,site.z]
     }else if(['storm','snow','fog'].includes(area)){
       eye=[1.55,2.56,8.38];look=[1.7,1.13,-1.5]
     }
     opt.rain=mode
     const time=area==='dusk'?1190:980
     Object.assign(g,{x:eye[0],z:eye[2],time})
     w.walker.reset()
     for(let i=0;i<10;i++)world61.stream()
     w.resetClock61()
     w.tick(0)
     const c=cam
     c.position.set(...eye);c.lookAt(...look);c.fov=62;c.updateProjectionMatrix();c.updateMatrixWorld()
     const t=6.52
     world61.present(.02,t)
     cityUpdate(t,1)
     const light=area==='dusk'?.31:1
     sky(c,t,light)
     player.root.visible=false
     fx.weather(t,light,w.trace61.hidden)
     fx.post(light,t)
     r.setRenderTarget(res)
     r.info.reset()
     r.render(scene,c)
     const {calls,triangles}=r.info.render
     r.setRenderTarget(null);r.render(screen,ortho)
     const drops=scene.getObjectByName('AySu / GPU precipitation')
     const jets=scene.getObjectByName('AySu / GPU jets')
     return {eye,look,calls,triangles,mode,rain:drops?.visible,seedVersion:drops?.geometry.attributes.position.version,
       jets:jets?.visible,matrices:jets?.instanceMatrix.version,photo:r.domElement.toDataURL().split(',')[1]}
   }""",area)
   (out/(area+'.png')).write_bytes(base64.b64decode(row.pop('photo')))
   report['views'][area]=row
   print(area,row['calls'],row['triangles'],flush=True)
   if not baseline:
    assert row['seedVersion']==0 and row['matrices']==0,row
    assert row['rain']==(area in ('storm','snow')),row
    if area=='fountain':assert row['jets'],row
  if not baseline:
   report['walk']=p.evaluate("""()=>{
     const {g,opt,state}=__qa,w=state.world,{player,cam,world61}=w.trace61
     const f=__aysuWorld61.layouts.find(s=>s.features[0]?.kind==='hills').features[0]
     const poses=[]
     opt.rain=0
     for(const [dz,mode] of [[-41,0],[-22,0],[-6,1],[1,0],[19,1]]){
       Object.assign(g,{x:f.x,z:f.z+dz,cameraMode:mode})
       world61.stream();w.walker.reset();w.resetClock61();w.tick(0)
       const p=player.root.position
       poses.push({alt:world61.altitude(g.x,g.z),player:p.y,eye:cam.position.y,
        clearance:cam.position.y-world61.altitude(cam.position.x,cam.position.z),mode})
     }
     return poses
   }""")
   print(report['walk'])
   assert max(o['alt'] for o in report['walk'])>7
   for pose in report['walk']:
    assert abs(pose['player']-pose['alt']-.027)<.01 and pose['clearance']>.07,pose
  assert not errors,errors
 finally:
  (out/'landscape.json').write_text(json.dumps(report,indent=2))
  b.close()
