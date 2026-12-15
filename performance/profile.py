"""Profile existing engine with CDP sampling, real frame stage timers and WebGL call instrumentation.
Reports CPU submission time separately from optional GPU timer query time.
"""
import functools,http.server,threading,json,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path('release').resolve();out=Path('profile-results');out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=browser.new_page(viewport={'width':800,'height':450})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""(()=>{
 const trace={frame:null,records:[],longTasks:[],gpu:[],pending:[],gl:null};
 window.__perfTrace=trace;
 try{new PerformanceObserver(l=>{for(const e of l.getEntries())trace.longTasks.push({start:e.startTime,duration:e.duration})}).observe({type:'longtask',buffered:true})}catch{}
 const proto=WebGL2RenderingContext.prototype;
 for(const name of ['compileShader','linkProgram','getProgramParameter','bufferData','bufferSubData','texImage2D','texSubImage2D','texStorage2D','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
  const orig=proto[name];if(!orig)continue;
  proto[name]=function(...args){const f=trace.frame;if(!f)return orig.apply(this,args);const t=performance.now();try{return orig.apply(this,args)}finally{const e=f.gl[name]??={calls:0,ms:0,max:0};const d=performance.now()-t;e.calls++;e.ms+=d;e.max=Math.max(e.max,d)}};
 }
 })()""")
 p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
 assert p.evaluate('typeof window.__perfTrace === "object"'),errors
 p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})')
 cdp=p.context.new_cdp_session(p)
 cdp.send('Profiler.enable');cdp.send('Profiler.setSamplingInterval',{'interval':1000});cdp.send('Profiler.start')
 p.evaluate("()=>{__perfTrace.frame={gl:{},start:performance.now()}}")
 p.locator('[data-do=new]').click(timeout=15000)
 p.wait_for_selector('#hud',state='visible',timeout=180000)
 startup=p.evaluate("()=>{const f=__perfTrace.frame;__perfTrace.frame=null;return {...f,ms:performance.now()-f.start,warm:window.__aysuWarm51}}")
 (out/'startup.json').write_text(json.dumps(startup))
 (out/'startup.cpuprofile').write_text(json.dumps(cdp.send('Profiler.stop')['profile']))
 print('STARTUP:',json.dumps(startup),flush=True)
 cdp.send('Profiler.start')
 result=p.evaluate("""async()=>{
 const {g,state,opt}=__qa,w=state.world,r=__aysuRegionActive,trace=__perfTrace,gl=document.querySelector('#view canvas').getContext('webgl2');
 if(!trace||!gl)throw Error('Missing trace or WebGL2');
 const debug=gl.getExtension('WEBGL_debug_renderer_info'),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 const renderer=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
 state.mode='benchmark';opt.dynamicResolution=false;w.apply();g.drive=true;g.time=720;g.yaw=g.car.yaw=Math.PI;w.resetFleet();
 let previousRAF=null;
 for(let i=-12;i<240;i++){
  g.x=g.car.x=0;g.z=g.car.z=380+Math.max(0,i)*2;
  const raf=await new Promise(resolve=>requestAnimationFrame(resolve));
  const f={i,z:g.z,rafInterval:previousRAF===null?null:raf-previousRAF,gl:{},stages:{},start:performance.now()};previousRAF=raf;trace.frame=f;
  let t=performance.now();r.update(g.x,g.z,1);f.stages.streaming=performance.now()-t;
  let q=null;if(ext&&trace.pending.length<8){q=gl.createQuery();if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q);}
  t=performance.now();w.tick(1/60);f.stages.worldTick=performance.now()-t;
  if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);trace.pending.push({q,i});}
  // No forced GPU synchronization in the sampled route. Optional timer results are asynchronous.
  f.ms=performance.now()-f.start;f.render=w.renderStats();f.heap=i%30===0?(performance.memory?.usedJSHeapSize??null):null;trace.frame=null;
  for(let j=trace.pending.length-1;j>=0;j--){const a=trace.pending[j];if(gl.getQueryParameter(a.q,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(ext.GPU_DISJOINT_EXT))trace.gpu.push({i:a.i,ms:gl.getQueryParameter(a.q,gl.QUERY_RESULT)/1e6});gl.deleteQuery(a.q);trace.pending.splice(j,1)}}
  if(i>=0)trace.records.push(f);
 }
 for(const a of trace.pending)gl.deleteQuery(a.q);trace.pending.length=0;
 return {renderer,api:'WebGL2',gpuTimerAvailable:!!ext,records:trace.records,longTasks:trace.longTasks,gpu:trace.gpu};
 }""")
 profile=cdp.send('Profiler.stop')['profile'];cdp.send('Profiler.disable')
 (out/'cpu-profile.cpuprofile').write_text(json.dumps(profile))
 (out/'frames.json').write_text(json.dumps(result))
 slow=sorted(result['records'],key=lambda x:x['ms'],reverse=True)[:8]
 print('PROFILE RENDERER:',result['renderer'],'GPU timer:',result['gpuTimerAvailable'],flush=True)
 print('PROFILE SLOW FRAMES:',json.dumps(slow),flush=True)
 nodes={x['id']:x for x in profile['nodes']};counts={}
 for n in profile.get('samples',[]):counts[n]=counts.get(n,0)+1
 print('PROFILE CPU HOTSPOTS:',json.dumps([{'function':nodes[n]['callFrame']['functionName'],'url':nodes[n]['callFrame']['url'],'line':nodes[n]['callFrame']['lineNumber'],'samples':v} for n,v in sorted(counts.items(),key=lambda x:x[1],reverse=True)[:20]]),flush=True)
 # Preserve sampled parent chains, excluding idle, to attribute geometry/driver costs.
 parents={child:n['id'] for n in profile['nodes'] for child in n.get('children',[])}
 def stack(n):
  path=[]
  while n in nodes and len(path)<30:
   f=nodes[n]['callFrame'];path.append({'function':f['functionName'],'url':f['url'],'line':f['lineNumber']+1,'column':f['columnNumber']+1})
   n=parents.get(n)
  return path
 stacks=[{'samples':v,'stack':stack(n)} for n,v in sorted(counts.items(),key=lambda x:x[1],reverse=True) if nodes[n]['callFrame']['functionName'] not in ('(idle)','(program)')][:40]
 (out/'cpu-hotspots.json').write_text(json.dumps(stacks,indent=2))
 print('PROFILE PARENT CHAINS:',json.dumps(stacks[:8]),flush=True)
 assert not errors,errors
 browser.close()
