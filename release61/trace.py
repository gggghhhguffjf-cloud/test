"""Profile actual draw groups over six city frames. Only this local test exposes the renderer."""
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
            route.fulfill(status=200,body=js.replace(at,at+" trace61:{scene,renderer,cam,player,faceVisibility61},").encode(),content_type='text/javascript')
        page.route('**/game.js*',expose)
        assert page.goto('http://127.0.0.1:'+str(server.server_port)).ok
        page.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        page.locator('[data-do=new]').click()
        page.wait_for_function("()=>!document.querySelector('#hud').hidden",timeout=260000)
        page.evaluate("()=>{__qa.opt.dynamicResolution=false;__qa.state.world.apply()}")
        page.evaluate("()=>new Promise(ok=>{let n=0;function f(){if(++n>=8)ok();else requestAnimationFrame(f)}requestAnimationFrame(f)})")
        sample=page.evaluate("""()=>new Promise(done=>{
          const {scene,renderer,cam,player}=__qa.state.world.trace61
          const groups=new Map(),history=[]
          const orig=renderer.renderBufferDirect
          renderer.renderBufferDirect=function(c,s,g,m,o,part){
            const tris=(o.isInstancedMesh?o.count:1)*Math.min(g.index?g.index.count:g.attributes.position.count,g.drawRange.count,part?.count??Infinity)/3
            let root=o
            while(root.parent&&root.parent!==scene)root=root.parent
            const first=root===player.root?'hero':root.name||root.type+':'+root.id
            const name=[first,o.type,o.isInstancedMesh?'inst':'single',m.type,m.transparent?'blend':'solid',m.map?.image?.src?.split('/').pop()||'-'].join('/')
            let stat=groups.get(name)
            if(!stat){stat={name,count:0,tris:0};groups.set(name,stat)}
            stat.count++;stat.tris+=tris
            return orig.apply(this,arguments)
          }
          function sample(){
            if(groups.size)history.push([...groups.values()])
            groups.clear()
            if(history.length<6)return requestAnimationFrame(sample)
            renderer.renderBufferDirect=orig
            done(history)
          }
          requestAnimationFrame(sample)
        })""")
        (out/'groups.json').write_text(json.dumps(sample,ensure_ascii=False,indent=2))
        for g in sorted(sample[-1],key=lambda x:-x['tris'])[:15]:print(g)
        print('Calls',sum(x['count'] for x in sample[-1]),'Tris',sum(x['tris'] for x in sample[-1]))
        if os.getenv('PIXEL_CHECK')=='1':
            # Paired, synchronous color-buffer comparisons, excluded from all FPS results.
            pairs=page.evaluate("""DIAGNOSE61=>{
               const {scene,renderer,cam,player,faceVisibility61:vis}=__qa.state.world.trace61
               const head=player.head,gl=renderer.getContext()
               const before=cam.clone(),samples=[]
               const skyMeshes=scene.children.filter(m=>m.renderOrder===998||m.renderOrder===999)
               const passes=skyMeshes.map(m=>m.renderOrder)
               if(skyMeshes.length!==2)throw Error('Sky and lake not tagged')
               const buf=()=>new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
               function capture(out,flag,sky=flag){
                  vis.enabled=flag
                  skyMeshes.forEach((m,i)=>m.renderOrder=sky?passes[i]:0)
                  // The game accumulates every pass (autoReset=false). Measure one
                  // submission and ignore the preceding frame and the paired capture.
                  const baseline=renderer.info.autoReset?0:renderer.info.render.triangles
                  renderer.render(scene,cam)
                  const tris=renderer.info.render.triangles-baseline
                  gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,out)
                  return tris
               }
               const a=buf(),b=buf(),c=cam.position.clone()
               for(const [x,y,z] of [[0,0,0],[0,0,-1420],[-.095,.11,-1000],[.099,-.11,-1800],[.24,0,-1000],[0,0,1300]]){
                  if(z){
                     const target=head.localToWorld(c.clone().set(0,83,0))
                     cam.position.copy(head.localToWorld(c.clone().set(x*Math.abs(z),83+y*Math.abs(z),z)))
                     cam.lookAt(target)
                  }
                  const all=capture(a,false),cut=capture(b,true)
                  function compare(other){
                     let pixels=0,worst=0,first=null
                     for(let i=0;i<a.length;i+=4){
                       const diff=Math.max(...[0,1,2,3].map(j=>Math.abs(a[i+j]-other[i+j])))
                       if(diff){
                         pixels++
                         if(!first)first=[(i/4)%gl.drawingBufferWidth,Math.floor(i/4/gl.drawingBufferWidth)]
                       }
                       worst=Math.max(worst,diff)
                     }
                     return {pixels,worst,first}
                  }
                  const row={x,y,z,all,cut,...compare(b),active:vis.active}
                  if(row.pixels||DIAGNOSE61){
                    capture(b,false,false);row.repeat=compare(b)
                    capture(b,false,true);row.sky=compare(b)
                    capture(b,true,false);row.face=compare(b)
                    capture(b,true,true);row.combined=compare(b)
                  }
                  samples.push(row)
               }
               cam.copy(before)
               return samples
            }""",os.getenv("SPLIT_CHECK")=="1")
            (out/'coverage.json').write_text(json.dumps(pairs,indent=2))
            print('Pixel comparisons',pairs)
            assert all(v['pixels']==0 for row in pairs for v in
                       [row[key] for key in ('repeat','sky','face','combined') if key in row]),pairs
            assert all(row['pixels']==0 and 0<row['cut']<=row['all'] and
                       (row['cut']<row['all'])==row['active'] for row in pairs),pairs
            assert sum(row['active'] for row in pairs)>=3 and not any(row['active'] for row in pairs[-2:])
        assert not errors,errors
    finally:
        browser.close()
        server.shutdown()
