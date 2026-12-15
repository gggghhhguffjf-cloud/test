"""Exercise existing graphics presets and weather on the real game loop.
Reports newly observed shader program variants instead of declaring them precompiled.
Scenario positions/times are test setup; after setup the production RAF drives rendering.
"""
import functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve();out=Path('profile-results');out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450});errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""(()=>{window.__shaderAudit={compile:0,link:0};for(const name of ['compileShader','linkProgram']){const f=WebGL2RenderingContext.prototype[name];WebGL2RenderingContext.prototype[name]=function(...a){window.__shaderAudit[name==='compileShader'?'compile':'link']++;return f.apply(this,a)}}})()""")
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,res:60})')
  p.locator('[data-do=new]').click(timeout=15000);p.wait_for_selector('#hud',state='visible',timeout=180000)
  p.keyboard.press('F3')
  modes=p.evaluate('()=>Object.keys(__qa.presets)')
  results=[]
  for preset in modes:
   for rain,t in [(0,720),(2,720),(0,60),(2,60)]:
    p.evaluate("""([preset,rain,t])=>{const {g,state,opt,presets}=__qa;Object.assign(opt,presets[preset],{res:60,rain,muted:true,dynamicResolution:false});g.time=t;state.world.apply()}""",[preset,rain,t])
    before=p.evaluate('({...__shaderAudit})')
    p.wait_for_timeout(1800)
    after=p.evaluate('({...__shaderAudit})')
    row=dict(preset=preset,rain=rain,time=t,compile=after['compile']-before['compile'],link=after['link']-before['link'])
    print('SHADER MATRIX:',json.dumps(row),flush=True);results.append(row)
  (out/'shader-matrix.json').write_text(json.dumps({'rows':results,'errors':errors},indent=2))
  assert not errors,errors
 finally:b.close();server.shutdown()
