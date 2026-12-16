/* Runtime-only diagnostics. Bounded storage, no synchronous GPU readback. */
(()=>{
const CAP=18000, rows=new Array(CAP);let count=0,prev=null,frame=null,api=null,visible=false,panel=null,canvas=null,ctx=null,refresh=0,gl=null,ext=null,queries=[],query=null;
let materialCount=null;
function attach(a){api=a}
function reset(){prev=null;frame=null;markAt=0}
function begin(t){
 if(!visible||!api||api.state.mode!=='play'||api.state.panel||document.hidden){reset();return}
 if(prev!==null&&count){const old=rows[(count-1)%CAP];if(old)old.rafMs=t-prev}
 prev=t;frame={at:Math.round(t),rafMs:null,cpuMs:null,stages:{},shaderPrograms:0};frame.start=performance.now();
}
let markAt=0;
function mark(name){if(!frame)return;const now=performance.now();if(markAt)frame.stages[name]=(frame.stages[name]||0)+now-markAt;markAt=now}
function startStages(){if(frame)markAt=performance.now()}
function renderStart(renderer){if(!frame)return;frame.programBefore=renderer.info.programs?.length??null;gl=renderer.getContext();if(ext===null)ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')||false;
 if(ext&&queries.length<8&&!query){try{query=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,query)}catch{query=null}}
}
function renderEnd(renderer){if(!frame)return;if(query){gl.endQuery(ext.TIME_ELAPSED_EXT);queries.push({q:query,f:frame});query=null}
 const n=renderer.info.programs?.length??null;frame.shaderPrograms=n===null||frame.programBefore===null?null:Math.max(0,n-frame.programBefore);frame.drawCalls=renderer.info.render.calls;frame.triangles=renderer.info.render.triangles;frame.textures=renderer.info.memory.textures;frame.geometries=renderer.info.memory.geometries;frame.programCount=n;
 for(let i=queries.length-1;i>=0;i--){const a=queries[i];if(gl.getQueryParameter(a.q,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(ext.GPU_DISJOINT_EXT))a.f.gpuMs=gl.getQueryParameter(a.q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(a.q);queries.splice(i,1)}}
}
function end(){if(!frame)return;frame.cpuMs=performance.now()-frame.start;delete frame.start;delete frame.programBefore;frame.x=api.g.x;frame.z=api.g.z;frame.sectors=globalThis.__aysuRegionActive?.stats.loaded??null;const w=globalThis.__aysuWorld61Active?.stats;
frame.activeNPCs=(api.state.citizens?.filter(p=>p.a?.root?.visible).length||0)+(w?.activeNPCs||0)+(globalThis.__aysuPlaces60Active?.actors?.filter(a=>a.a.root.visible).length||0)
frame.trafficCount=(api.state.traffic?.filter(v=>v.model?.visible).length||0)+(w?.activeTraffic||0)
frame.staticColliders=api.state.world?.solids?.length??null
frame.collisionBodies=api.state.world?.bodyCounts?.()??null
frame.physicsBodies=frame.collisionBodies?Object.values(frame.collisionBodies).reduce((sum,n)=>sum+n,0):null
frame.visibility=globalThis.__aysuVisibility61?{...__aysuVisibility61}:null
frame.materials=materialCount
frame.heap=performance.memory?.usedJSHeapSize??null
frame.gpuMs??=null
frame.movement=globalThis.__aysuMovementStats?{...globalThis.__aysuMovementStats}:null;frame.loadQueue=w?.queued??null;rows[count++%CAP]=frame;frame=null;markAt=0;if(performance.now()-refresh>500){refresh=performance.now();update()}}
function samples(){return Array.from({length:Math.min(count,CAP)},(_,i)=>rows[(Math.max(0,count-CAP)+i)%CAP]).filter(r=>r.rafMs!==null)}
function stats(a){const ms=a.map(r=>r.rafMs).sort((a,b)=>a-b),n=ms.length;if(!n)return {};const mean=v=>v.reduce((a,b)=>a+b,0)/v.length;return {fps:1000/mean(ms),currentFPS:1000/a.at(-1).rafMs,low1:n>=100?1000/mean(ms.slice(-Math.ceil(n*.01))):null,low01:n>=1000?1000/mean(ms.slice(-Math.ceil(n*.001))):null,p95:ms[Math.ceil(n*.95)-1],p99:ms[Math.ceil(n*.99)-1],over50:ms.filter(x=>x>50).length,over100:ms.filter(x=>x>100).length}}
function hardware(){const c=document.querySelector('#view canvas')?.getContext('webgl2');if(!c)return null;const d=c.getExtension('WEBGL_debug_renderer_info');return {api:'WebGL2',renderer:c.getParameter(d?d.UNMASKED_RENDERER_WEBGL:c.RENDERER),gpuTimer:!!c.getExtension('EXT_disjoint_timer_query_webgl2'),width:c.drawingBufferWidth,height:c.drawingBufferHeight}}
function report(){const a=samples();const slow=a.filter(r=>r.rafMs>50||r.cpuMs>50).map(r=>({at:r.at,x:r.x,z:r.z,rafMs:r.rafMs,cpuMs:r.cpuMs,gpuMs:r.gpuMs??null,shaderPrograms:r.shaderPrograms,largestCPUStage:Object.entries(r.stages).sort((a,b)=>b[1]-a[1])[0]??null,attribution:r.shaderPrograms>0?'new shader program observed':r.cpuMs>50?'CPU stage exceeded 50 ms':'RAF delay; cause not established'}));return {slowFrames:slow,version:'6.1 World Expansion',revision:globalThis.__aysuRevision||null,units:{timings:'ms',movement:'seconds',speed:'m/s'},samples:a.length,collected:count,hardware:hardware(),settings:api?.opt?{res:api.opt.res,frameCap:[0,30,45,60,90,120][api.opt.frameCap]||0,dynamicResolution:!!api.opt.dynamicResolution,trees:api.opt.trees,far:api.opt.far,shadows:api.opt.shadows,effects:api.opt.effects,aa:api.opt.aa,water:api.opt.water,traffic:api.opt.traffic,crowd:api.opt.crowd}:null,summary:stats(a),frames:a,heap:performance.memory?.usedJSHeapSize??null,shaderWarmup:window.__aysuWarm51??null}}
function exportJSON(){const u=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='aysu-performance-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function update(){if(!panel)return;const a=Array.from({length:Math.min(count,1200)},(_,i)=>rows[(Math.max(0,count-1200)+i)%CAP]).filter(r=>r.rafMs!==null),m=stats(a),r=a.at(-1);const info=hardware(),w=r?.world61,fmt=v=>v==null?'н/д':v.toFixed(1)
 panel.querySelector('pre').textContent=r?[
  'FPS '+fmt(m.currentFPS)+'   сред. '+fmt(m.fps)+'   1% '+fmt(m.low1)+'   0,1% '+fmt(m.low01),
  'P95 '+fmt(m.p95)+'   P99 '+fmt(m.p99)+' мс   >50 / >100 мс  '+m.over50+' / '+m.over100,
  'CPU '+fmt(r.cpuMs)+'   GPU '+fmt(r.gpuMs)+'   симуляция '+fmt(r.movement?.cpuMs)+' мс',
  'Экземпляры города '+(r.visibility?.submitted??'н/д')+' из '+(r.visibility?.total??'н/д')+'   пакеты '+(r.visibility?.batches??'н/д'),
  'Вызовы '+r.drawCalls+'   треугольники '+r.triangles+'   программы '+r.programCount+' (+'+r.shaderPrograms+')',
  'Материалы '+(r.materials??'н/д')+'   текстуры '+r.textures+'   геометрии '+r.geometries,
  'NPC '+r.activeNPCs+'   транспорт '+r.trafficCount+'   коллайдеры '+r.staticColliders+'   тела '+(r.physicsBodies??'н/д'),
  'Секторы '+r.sectors+' + '+(w?.loaded??'н/д')+'   очередь '+(r.loadQueue??'н/д')+'   JS '+(r.heap?Math.round(r.heap/1048576)+' МБ':'н/д'),
  'Шагов '+r.movement?.steps+'   долг '+fmt(r.movement?.debt*1000)+' мс   потеряно '+fmt(r.movement?.dropped*1000)+' мс',
  (info?.api??'')+' '+(info?.renderer??'н/д')+'   '+info?.width+' × '+info?.height,
 ].join('\n'):'Сбор кадров…';
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#719e90';const tail=a.slice(-240);for(let i=0;i<tail.length;i++){const h=Math.min(100,tail[i].rafMs);ctx.fillStyle=h>50?'#ef957e':'#85c7ad';ctx.fillRect(i*2,100-h,2,h)}ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(0,83.3);ctx.lineTo(480,83.3);ctx.stroke()}
function toggle(){visible=!visible;if(!visible){panel?.remove();panel=null;reset();return}panel=document.createElement('div');panel.style.cssText='pointer-events:none;position:fixed;top:8px;left:8px;max-height:94vh;overflow:auto;width:min(492px,92vw);box-sizing:border-box;z-index:9999;background:#102323ed;color:white;padding:10px;border:1px solid #658f82;font:12px monospace;max-width:95vw';const pre=document.createElement('pre');pre.style.cssText='overflow-wrap:anywhere;white-space:pre-wrap;font:11px/1.32 monospace;margin:0 0 6px';panel.append(pre);canvas=document.createElement('canvas');canvas.width=480;canvas.height=100;canvas.style.cssText='width:100%;height:56px';panel.append(canvas);ctx=canvas.getContext('2d');const b=document.createElement('button');b.textContent='Экспорт JSON';b.style.cssText='pointer-events:auto;cursor:pointer;color:white;background:#245347;padding:7px 12px;border:1px solid #56877d;border-radius:6px';b.onclick=exportJSON;panel.append(b);document.body.append(panel);update()}
window.addEventListener('keydown',e=>{if(e.code==='F3'&&!e.repeat&&api?.state.mode==='play'){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
window.__aysuPerf={countMaterials:()=>!!frame&&count%180===0,setMaterials(n){materialCount=n},reset,attach,begin,startStages,mark,renderStart,renderEnd,end,report,toggle,exportJSON};
})();