"""Compare fixed camera passes on the same scene. The GPU fence is excluded from RAF measurements. Only this local test exposes the renderer."""
import json, os, functools, http.server, threading, statistics
from pathlib import Path
from playwright.sync_api import sync_playwright

base=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
target=int(os.getenv('FRAME_COUNT','120'))
steady=os.getenv('STEADY')=='1'
assert 120<=target<=12000

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(base))) as server, sync_playwright() as p:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:
        page=browser.new_page(viewport=dict(width=800,height=450))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)")
        def expose(route):
            js=(base/'game.js').read_text()
            at='        tick, pump61, resetClock61,'
            assert js.count(at)==1
            route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,player,faceVisibility61,drivers},").encode(),content_type='text/javascript')
        page.route('**/game.js*',expose)
        assert page.goto('http://127.0.0.1:'+str(server.server_port)).ok
        page.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        page.locator('[data-do=new]').click()
        page.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
        assert not page.locator('#startupError').count(),page.locator('#startupError').inner_text()
        page.evaluate("()=>{__qa.opt.dynamicResolution=false;__qa.state.world.apply()}")
        page.evaluate("()=>new Promise(ok=>{let n=0;function f(){if(++n>=8)ok();else requestAnimationFrame(f)}requestAnimationFrame(f)})")
        result=page.evaluate("""()=>{
          const {scene,renderer:r,cam,player,drivers}=__qa.state.world.trace61
          const gl=r.getContext(), pixel=new Uint8Array(4),out=[]
          const initial=cam.clone(),old=r.renderBufferDirect
          // The JS event loop is blocked for this comparison. No simulation
          // ticks can run between the cameras. Sample the exact same traffic pose.
          const {g}=__qa
          const views=[['spawn'],['shops',[14,2.2,16],[48,1,18]],['water',[12,1.7,14],[0,1,6]]]
          for(const [view,eye,aim] of views){
           if(eye){cam.position.set(...eye);cam.lookAt(...aim);cam.updateMatrixWorld()}
           const counts={}
           r.renderBufferDirect=function(c,s,geometry,mat,obj,part){
             let root=obj
             while(root.parent&&root.parent!==scene)root=root.parent
             const key=root===player.root?'hero':root.name?.startsWith("Chevrolet")?'cars':
              root.name==='world61'?'regional':obj.isSkinnedMesh?'npc':obj.isInstancedMesh?'instances':'other'
             const row=counts[key]??={calls:0,triangles:0}
             row.calls++
             row.triangles+=Math.floor((obj.isInstancedMesh?obj.count:1)*Math.min(geometry.index?.count??geometry.attributes.position.count,geometry.drawRange.count,part?.count??Infinity)/3)
             return old.apply(this,arguments)
           }
           r.render(scene,cam)
           r.renderBufferDirect=old
           const fence=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
           fence()
           const timings=[]
           for(let i=0;i<5;i++){
             const start=performance.now()
             r.render(scene,cam)
             fence()
             timings.push(performance.now()-start)
           }
           out.push({view,position:cam.position.toArray(),quaternion:cam.quaternion.toArray(),counts,
             calls:Object.values(counts).reduce((n,e)=>n+e.calls,0),
             triangles:Object.values(counts).reduce((n,e)=>n+e.triangles,0),timings})
          }
          cam.copy(initial)
          return {revision:window.__aysuRevision,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,views:out}
        }""")
        (out/'fixed.json').write_text(json.dumps(result,indent=2))
        for v in result['views']:
            print(v['view'],v['calls'],v['triangles'],statistics.median(v['timings']))
        assert not errors,errors
    finally:
        browser.close()
        server.shutdown()
