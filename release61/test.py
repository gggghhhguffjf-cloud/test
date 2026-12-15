"""Check map extent, original landmarks, road clearance, pooled actors and bounded sector cache."""
import functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve();out=Path('world61-results');out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450});errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('BROWSER ERROR:',str(e),flush=True)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  layout=p.evaluate("""()=>{
   const r=__aysuRegion,issues=[];
   for(const s of r.layouts.slice(6)){
    for(const b of s.buildings){
     for(const x of [-120,0,120])if(Math.abs(b.x-x)<b.w/2+(x===0?8:5)+2.8)issues.push({type:'road',sector:s.i,b});
     if(b.z-b.d/2<s.z+12||b.z+b.d/2>s.z+r.STEP)issues.push({type:'crossroad',sector:s.i,b});
    }
    for(let i=0;i<s.buildings.length;i++)for(let j=i+1;j<s.buildings.length;j++){const a=s.buildings[i],b=s.buildings[j];if(Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.z-b.z)<(a.d+b.d)/2)issues.push({type:'overlap',sector:s.i,i,j})}
   }
   return {start:r.START,end:r.END,count:r.COUNT,road:r.COUNT*r.STEP,oldPoints:r.points.slice(0,6),types:[...new Set(r.layouts.slice(6).map(s=>s.q[4]))],buildings:r.layouts.reduce((n,s)=>n+s.buildings.length,0),residents:__aysuPopulation61.total,issues}
  }""")
  print('WORLD LAYOUT:',json.dumps(layout,ensure_ascii=False),flush=True)
  assert layout['count']==61 and 7500<=layout['road']<=10000 and not layout['issues'],layout
  assert len(layout['types'])>=10 and layout['oldPoints'][0]['z']==268 and layout['oldPoints'][5]['z']==988
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000);p.wait_for_selector('#hud',state='visible',timeout=240000)
  result=p.evaluate("""()=>{
   const {g,state}=__qa,w=state.world,r=__aysuRegion,active=__aysuRegionActive;
   let checks=0,maxActive=0,maxCache=0;
   g.drive=true;
   for(let i=6;i<r.COUNT;i++){
    const z=r.layouts[i].z+75;
    active.update(0,z,1);
    if(w.collisionTest(0,z,.8,true))throw Error('blocked highway sector '+i);
    maxActive=Math.max(maxActive,active.stats.loaded);maxCache=Math.max(maxCache,active.stats.cached);checks++;
   }
   // Return through existing cached route and check a remote district.
   g.x=g.car.x=0;g.z=g.car.z=r.END-150;g.yaw=g.car.yaw=Math.PI;
   active.update(g.x,g.z,1);w.resetFleet();
   return {checks,maxActive,maxCache,position:g.z,inside:r.inside(0,r.END-5),outside:r.inside(0,r.END+5)}
  }""")
  print('STREAMING:',json.dumps(result),flush=True)
  assert result['checks']==55 and result['maxActive']<=4 and result['maxCache']<=14 and result['inside'] and not result['outside'],result
  p.keyboard.down('KeyW');p.wait_for_timeout(8000);p.keyboard.up('KeyW')
  moved=p.evaluate('()=>({z:__qa.g.z,drive:__qa.g.drive,population:__aysuPopulation61Active.status()})')
  assert moved['drive'] and moved['z']>result['position']+.5,moved
  assert moved['population']['physical']<=12,moved
  p.screenshot(path=str(out/'remote-district.png'),timeout=60000)
  assert not errors,errors
  report={'layout':layout,'streaming':result,'actualDriving':moved,'note':'Route continuity and remote keyboard driving; no full 5-minute journey or hardware FPS claim.'}
  (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
  print('WORLD61 PASS:',json.dumps(report,ensure_ascii=False),flush=True)
 finally:b.close();server.shutdown()
