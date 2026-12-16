"""Real input northbound road traversal and 60-minute active-play soak.
Initial scenario starts at the existing northern road entrance, not at world origin.
No position or speed assignments after initial setup. No gl.finish or forced world.tick.
"""
import functools,http.server,threading,json,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve();out=Path(os.getenv('RESULTS_DIR','world61-results'));out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450},accept_downloads=True)
 p.on('console',lambda m: print('BROWSER CONSOLE:',m.text,flush=True) if m.type=='error' else None)
 errors=[];p.on('pageerror',lambda e:errors.append(e.stack or str(e)))
 axis=os.getenv('ROUTE_AXIS','z');startcoord=-1870 if axis=='z' else -2980;targetcoord=7090 if axis=='z' else 2980;fixed=-601.75 if axis=='z' else 1711.75
 report={'passed':False,'routeCompleted':False,'axis':axis,'start':startcoord,'target':targetcoord,'renderer':'SwiftShader, not hardware','vehicle':'Амбра LX','topKmh':122.4,'lane':fixed}
 records=[];supportPauses=0
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  assert p.evaluate('typeof window.__qa==="object" && typeof window.__aysuGrid61==="object" && typeof window.__aysuWorld61==="object"'),errors
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000)
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
  failure=p.locator('#startupError')
  assert not failure.count(),failure.inner_text() if failure.count() else ''
  assert p.locator('#hud').is_visible(),errors
  p.evaluate("""([axis,start,fixed])=>{const {g,state,opt}=__qa;opt.dynamicResolution=false;state.world.apply();g.vehicles[10]={color:3,damage:0};g.activeModel=10;g.car.kind=10;g.drive=true;g.x=g.car.x=axis==='z'?fixed:start;g.z=g.car.z=axis==='z'?start:fixed;g.yaw=g.car.yaw=axis==='z'?Math.PI:Math.PI/2;__aysuRegionActive.update(g.x,g.z,1);state.world.resetFleet();window.__soak61={active:0,last:null,frames:0,long50:0,long100:0,max:0,lost:false};document.querySelector('#view canvas').addEventListener('webglcontextlost',()=>__soak61.lost=true);function frame(t){const s=__soak61,a=__qa.state.mode==='play'&&!__qa.state.panel&&!document.hidden;if(a&&s.last!==null){const d=t-s.last;s.active+=d;s.frames++;s.long50+=d>50;s.long100+=d>100;s.max=Math.max(d,s.max)}s.last=a?t:null;requestAnimationFrame(frame)}requestAnimationFrame(frame)}""",[axis,startcoord,fixed])
  direction='w';p.keyboard.down(direction);turns=0;start=time.monotonic();lastz=startcoord;lastprogress=start;nextlog=0;distance=0
  while True:
   p.wait_for_timeout(350 if abs(lastz-targetcoord)<190 or abs(lastz-startcoord)<100 else 2100)
   m=p.evaluate("""()=>({movement:globalThis.__aysuMovementStats,x:__qa.g.x,z:__qa.g.z,yaw:__qa.g.car.yaw,damage:__qa.g.vehicles[10].damage,drive:__qa.g.drive,mode:__qa.state.mode,panel:__qa.state.panel||null,stats:{...__aysuWorld61Active.stats},render:__qa.state.world.renderStats(),heap:performance.memory?.usedJSHeapSize??null,soak:{...__soak61}})""")
   m['offset']=m['x' if axis=='z' else 'z']-fixed
   report['maxLaneDeviation']=max(report.get('maxLaneDeviation',0),abs(m['offset']))
   now=time.monotonic();distance+=abs(m[axis]-lastz)
   if abs(m[axis]-lastz)>.25:lastprogress=now
   lastz=m[axis];m['seconds']=now-start;m['distance']=distance
   if now-start>=nextlog:
    records.append(m);(out/'soak-snapshots.json').write_text(json.dumps(records,indent=2));print('SOAK61:',json.dumps(m),flush=True);nextlog+=20
   assert not errors and not m['soak']['lost'],errors
   assert m['stats']['loaded']<=9,m
   if not report['routeCompleted'] and m[axis]>=targetcoord:
    report['routeCompleted']=True;report['routeSeconds']=now-start;report['routeDistance']=m[axis]-startcoord;report['meanRealKmh']=report['routeDistance']/report['routeSeconds']*3.6
    print('ROUTE61:',json.dumps(report),flush=True)
   if report['routeCompleted'] and (axis=='x' or os.getenv('CROSS_ONLY')=='1'):break
   if m['soak']['active']>=3600000:break
   if now-start>4500:raise AssertionError('3600 active seconds not reached')
   if m['panel']=='crisis':
    # The game clears held input when opening a story panel. Resolve it using
    # ordinary actions. Do not override needs, game time, position or speed.
    p.keyboard.up(direction)
    p.locator('#panel [data-do="support"]').click(timeout=20000)
    p.locator('#panel [data-do="helpEnd"]').click(timeout=20000)
    p.wait_for_function('()=>!__qa.state.panel && __qa.g.low===0',timeout=15000)
    p.keyboard.down(direction)
    supportPauses+=1
    print('SUPPORT61:',supportPauses,m['soak']['active'],flush=True)
    continue
   if now-lastprogress>180:raise AssertionError('No vehicle progress in 180 s')
   if not m['drive'] or m['mode']!='play':raise AssertionError('Drive interrupted')
   target='s' if m[axis]>=targetcoord else 'w' if m[axis]<=startcoord+2 else direction
   if target!=direction:
    p.keyboard.up(direction);direction=target;p.keyboard.down(direction);turns+=1;lastprogress=now
    print('TURN61:',json.dumps({'axis':axis,'position':m[axis],'direction':direction,'turns':turns}),flush=True)
   reject=p.locator('#life50 button').filter(has_text='Сбросить / игнорировать')
   if reject.count():reject.first.click(timeout=15000)
  p.keyboard.up(direction);report.update({'activeSeconds':m['soak']['active']/1000,'wallSeconds':now-start,'distance':distance,'frames':m['soak']['frames'],'meanFPS':m['soak']['frames']*1000/m['soak']['active'],'over50':m['soak']['long50'],'over100':m['soak']['long100'],'maxFrameMs':m['soak']['max'],'turns':turns,'crossingOnly':os.getenv('CROSS_ONLY')=='1','passed':report['routeCompleted'] and report['routeSeconds']<=300 and (axis=='x' or os.getenv('CROSS_ONLY')=='1' or (turns>0 and m['soak']['active']>=3600000))})
  assert report['passed'],'Full route not completed'
 except Exception as e:report['failure']=str(e);raise
 finally:
  report['supportPauses']=supportPauses;report['errors']=errors;(out/'soak-summary.json').write_text(json.dumps(report,indent=2));print('SOAK61 FINAL:',json.dumps(report),flush=True);b.close();server.shutdown()
