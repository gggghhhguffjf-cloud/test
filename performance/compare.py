"""Compare uninstrumented RAF intervals on the same route. No gl.finish or CDP sampling."""
import functools,http.server,threading,json,math,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('profile-results');out.mkdir(exist_ok=True)
def run(pw,folder):
 root=Path(folder).resolve()
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 try:
  p.goto('http://127.0.0.1:'+str(srv.server_port)+'/',timeout=60000)
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000);p.wait_for_selector('#hud',state='visible',timeout=180000)
  data=p.evaluate("""async()=>{
   const {g,state,opt}=__qa,w=state.world,r=__aysuRegionActive;
   state.mode='benchmark';opt.dynamicResolution=false;w.apply();g.drive=true;g.time=720;g.yaw=g.car.yaw=Math.PI;w.resetFleet();
   const rows=[];let prev=null,lastCPU=null;
   for(let i=-12;i<=240;i++){
    const t=await new Promise(requestAnimationFrame);
    if(i>0)rows.push({z:380+(i-1)*2,ms:t-prev,cpuMs:lastCPU});
    prev=t;if(i===240)break;
    g.x=g.car.x=0;g.z=g.car.z=380+Math.max(0,i)*2;r.update(g.x,g.z,1);
    const start=performance.now();w.tick(1/60);
    lastCPU=performance.now()-start;
   }
   return {rows,warm:__aysuWarm51,quality:{...opt}};
  }""")
  assert not errors,errors
  ms=sorted(x['ms'] for x in data['rows']);n=len(ms)
  summary=dict(meanFPS=1000/statistics.mean(ms),low1=1000/statistics.mean(ms[-math.ceil(n*.01):]),p95=ms[math.ceil(n*.95)-1],p99=ms[math.ceil(n*.99)-1],max=ms[-1],over50=sum(v>50 for v in ms),over100=sum(v>100 for v in ms))
  print('RAF COMPARISON:',folder,json.dumps(summary),flush=True)
  (out/(folder+'-raf.json')).write_text(json.dumps(dict(summary=summary,**data)))
 finally:b.close();srv.shutdown()
with sync_playwright() as pw:
 run(pw,'baseline');run(pw,'release')
