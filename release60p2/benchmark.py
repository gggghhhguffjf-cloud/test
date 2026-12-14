import functools,http.server,threading,json,statistics,math,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('benchmark-results');out.mkdir(exist_ok=True)
def run(pw,path,label):
 root=Path(path).resolve()
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 bundle=(root/'game.js').read_text()
 marker='brand();\nmenu();\nrequestAnimationFrame(frame);'
 assert bundle.count(marker)==1
 bundle=bundle.replace(marker,'window.__qa={g:base_1.g,state:base_1.state,opt:base_1.opt,presets:base_1.presets,keys:base_1.keys};\n'+marker)
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 p=browser.new_page(viewport={'width':800,'height':450},device_scale_factor=1)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('**/game.js*',lambda r:r.fulfill(body=bundle,content_type='application/javascript'))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000)
  p.wait_for_selector('#hud',state='visible',timeout=180000)
  result=p.evaluate("""async()=>{
    const {g,state,opt}=__qa,w=state.world,r=__aysuRegionActive,gl=document.querySelector('#view canvas').getContext('webgl2');
    state.mode='benchmark';opt.dynamicResolution=false;w.apply();
    g.drive=true;g.time=720;g.yaw=Math.PI;g.car.yaw=Math.PI;
    w.resetFleet();
    const ms=[],tri=[],draw=[],geo=[],textures=[];
    // Same deterministic route through the northern sectors, same scene settings.
    for(let i=-12;i<240;i++){
      g.x=g.car.x=0;g.z=g.car.z=380+Math.max(0,i)*2;
      r.update(g.x,g.z,1);
      await new Promise(resolve=>requestAnimationFrame(resolve));
      const t=performance.now();w.tick(1/60);gl.finish();const elapsed=performance.now()-t;
      if(i>=0){ms.push(elapsed);const c=w.renderStats();tri.push(c.triangles);draw.push(c.drawCalls);geo.push(c.geometries);textures.push(c.textures)}
    }
    return {ms,tri,draw,geo,textures,quality:{res:opt.res,shadows:opt.shadows,water:opt.water,effects:opt.effects,aa:opt.aa},peak:r.stats.peak};
  }""")
  assert not errors,errors
  m=sorted(result['ms']);n=len(m);worst=m[-max(1,math.ceil(n*.01)):]
  report={'version':label,'sampleCount':n,'meanFPS':1000/statistics.mean(m),'onePercentLowFPS':1000/statistics.mean(worst),'p95ms':m[math.ceil(n*.95)-1],'maxms':m[-1],'over50ms':sum(x>50 for x in m),'meanTriangles':statistics.mean(result['tri']),'meanDrawCalls':statistics.mean(result['draw']),'maxGeometries':max(result['geo']),'maxTextures':max(result['textures']),'quality':result['quality'],'peakSectors':result['peak'],'mode':'SwiftShader; fixed route; GPU completion synchronized; not a physical RTX benchmark'}
  (out/(label+'.json')).write_text(json.dumps({'summary':report,'raw':result},ensure_ascii=False,indent=2))
  print('Controlled benchmark:',json.dumps(report),flush=True)
  print('Slowest frame positions:',json.dumps([{'index':i,'z':380+i*2,'ms':v} for i,v in sorted(enumerate(result['ms']),key=lambda q:q[1],reverse=True)[:8]]),flush=True)
  return report
 finally:
  browser.close();server.shutdown()
with sync_playwright() as pw:
 before=run(pw,'baseline','6.0.0-preview.1')
 after=run(pw,'release','6.0.0-preview.2')
 assert before['quality']==after['quality']
 (out/'comparison.json').write_text(json.dumps({'before':before,'after':after},indent=2))
