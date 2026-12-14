"""60-minute real-time driving soak of a pinned candidate.
No direct tick(), speed manipulation, clock acceleration or repositioning after initial test setup.
This is a corridor stress scenario, not a full-world or mission playthrough.
"""
import functools,http.server,threading,time,json,math,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve()
out=Path('soak-results');out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
bundle=(root/'game.js').read_text()
marker='brand();\nmenu();\nrequestAnimationFrame(frame);'
assert bundle.count(marker)==1
bundle=bundle.replace(marker,'window.__qa={g:base_1.g,state:base_1.state,opt:base_1.opt,presets:base_1.presets,keys:base_1.keys};\n'+marker)
errors=[];shader_errors=[];snapshots=[]
report={'pass':False,'scenario':'Northern main road real-time driving; initial scenario placed in car; no mission-completion or full-map claim','renderer':'SwiftShader software WebGL; 800x450, same low test profile; not RTX 3080','targetActiveSeconds':3600}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 p=browser.new_page(viewport={'width':800,'height':450},device_scale_factor=1)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:shader_errors.append(m.text) if 'shader error' in m.text.lower() or 'validate_status' in m.text.lower() else None)
 p.route('**/game.js*',lambda r:r.fulfill(body=bundle,content_type='application/javascript'))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000)
  p.wait_for_selector('#hud',state='visible',timeout=180000)
  assert p.evaluate('__aysuWarm51.ready')
  p.evaluate("""()=>{
   const {g,state}=__qa;
   // One-time scenario setup before the stopwatch; thereafter actual game-loop input.
   g.x=g.car.x=0;g.z=g.car.z=300;g.car.yaw=g.yaw=Math.PI;g.drive=true;
   __aysuRegionActive.update(g.x,g.z,1);state.world.resetFleet();
   window.__soak={active:0,frames:0,over50:0,over250:0,max:0,total:0,last:0,was:false,hist:new Uint32Array(1001),contextLost:false};
   document.querySelector('#view canvas').addEventListener('webglcontextlost',()=>__soak.contextLost=true);
   function sample(t){const m=__soak,a=__qa.state.mode==='play'&&!__qa.state.panel&&!document.hidden;
    if(a&&m.was&&m.last){const d=t-m.last;m.active+=d;m.frames++;m.total+=d;m.max=Math.max(m.max,d);m.over50+=d>50?1:0;m.over250+=d>250?1:0;m.hist[Math.min(1000,Math.floor(d))]++;}
    m.was=a;m.last=t;requestAnimationFrame(sample);
   }requestAnimationFrame(sample);
  }""")
  started=time.monotonic();direction='KeyW';p.keyboard.down(direction);last_z=300;distance=0;next_snapshot=0;last_progress=started
  while True:
   p.wait_for_timeout(2000)
   m=p.evaluate("""()=>{const {g,state}=__qa,s=__soak;return {active:s.active,frames:s.frames,over50:s.over50,over250:s.over250,max:s.max,total:s.total,contextLost:s.contextLost,mode:state.mode,panel:state.panel||null,z:g.z,x:g.x,drive:g.drive,km:g.km,day:g.day,energy:g.energy,mood:g.mood,food:g.food,heapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null,render:state.world.renderStats(),sectors:__aysuRegionActive.stats.loaded}}""")
   now=time.monotonic();distance+=abs(m['z']-last_z)
   if abs(m['z']-last_z)>.25:last_progress=now
   last_z=m['z']
   if now-started>=next_snapshot:
    m['wallSeconds']=round(now-started,1);m['distanceMetres']=round(distance,1);snapshots.append(m)
    (out/'snapshots.json').write_text(json.dumps(snapshots,indent=2))
    print('SOAK:',json.dumps(m),flush=True);next_snapshot+=60
   if errors or shader_errors or m['contextLost']:raise AssertionError('Browser/shader/context failure')
   if m['active']>=3600000:break
   if now-started>4500:raise AssertionError('Did not reach 3600 active seconds within 75 wall minutes')
   if not m['drive'] or m['mode']!='play' or m['panel']:raise AssertionError('Unexpected mode/drive/panel interruption: '+json.dumps(m))
   if now-last_progress>180:raise AssertionError('Vehicle did not progress for 180 seconds')
   # Reverse along the existing road at either end, with actual W/S inputs.
   target='KeyS' if m['z']>1040 else 'KeyW' if m['z']<270 else direction
   if target!=direction:p.keyboard.up(direction);direction=target;p.keyboard.down(direction)
   # Mila overlay is not supposed to block driving; decline through the actual UI.
   reject=p.locator('#life50 button').filter(has_text='Сбросить / игнорировать')
   if reject.count():reject.first.click(timeout=15000)
  p.keyboard.up(direction)
  hist=p.evaluate('Array.from(__soak.hist)')
  n=sum(hist);remaining=max(1,math.ceil(n*.01));slow_count=remaining;slow_sum=0
  for i in range(1000,-1,-1):
   k=min(remaining,hist[i]);slow_sum+=k*(i+.5);remaining-=k
   if remaining<=0:break
  report.update({'activeSeconds':m['active']/1000,'wallSeconds':now-started,'distanceMetres':distance,'frames':n,'meanFPS':1000*n/m['total'],'onePercentLowFPSApprox':1000/(slow_sum/slow_count),'over50ms':m['over50'],'over250ms':m['over250'],'maxFrameMs':m['max'],'pass':True})
  p.screenshot(path=str(out/'end.png'),timeout=45000)
 except Exception as e:
  report['failure']=str(e);raise
 finally:
  report['pageErrors']=errors;report['shaderErrors']=shader_errors
  report['lastSnapshot']=snapshots[-1] if snapshots else None
  (out/'summary.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
  print('SOAK FINAL:',json.dumps(report,ensure_ascii=False),flush=True)
  browser.close();server.shutdown()
