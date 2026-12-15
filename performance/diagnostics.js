/* Runtime-only diagnostics. Bounded storage, no synchronous GPU readback. */
(()=>{
const CAP=18000, rows=new Array(CAP);let count=0,prev=null,frame=null,api=null,visible=false,panel=null,canvas=null,ctx=null,refresh=0,gl=null,ext=null,queries=[],query=null;
const stageNames=['physics','npc','traffic','movement','services','streaming','presentation','render','hud'];
function attach(a){api=a}
function reset(){prev=null;frame=null}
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
 const n=renderer.info.programs?.length??null;frame.shaderPrograms=n===null||frame.programBefore===null?null:Math.max(0,n-frame.programBefore);frame.drawCalls=renderer.info.render.calls;frame.triangles=renderer.info.render.triangles;frame.textures=renderer.info.memory.textures;frame.geometries=renderer.info.memory.geometries;
 for(let i=queries.length-1;i>=0;i--){const a=queries[i];if(gl.getQueryParameter(a.q,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(ext.GPU_DISJOINT_EXT))a.f.gpuMs=gl.getQueryParameter(a.q,gl.QUERY_RESULT)/1e6;gl.deleteQuery(a.q);queries.splice(i,1)}}
}
function end(){if(!frame)return;frame.cpuMs=performance.now()-frame.start;delete frame.start;delete frame.programBefore;frame.x=api.g.x;frame.z=api.g.z;frame.sectors=globalThis.__aysuRegionActive?.stats.loaded??null;rows[count++%CAP]=frame;frame=null;markAt=0;if(performance.now()-refresh>500){refresh=performance.now();update()}}
function samples(){return Array.from({length:Math.min(count,CAP)},(_,i)=>rows[(Math.max(0,count-CAP)+i)%CAP]).filter(r=>r.rafMs!==null)}
function stats(a){const ms=a.map(r=>r.rafMs).sort((a,b)=>a-b),n=ms.length;if(!n)return {};const mean=v=>v.reduce((a,b)=>a+b,0)/v.length;return {fps:1000/mean(ms),low1:1000/mean(ms.slice(-Math.ceil(n*.01))),low01:1000/mean(ms.slice(-Math.ceil(n*.001))),p95:ms[Math.ceil(n*.95)-1],p99:ms[Math.ceil(n*.99)-1],over50:ms.filter(x=>x>50).length,over100:ms.filter(x=>x>100).length}}
function hardware(){const c=document.querySelector('#view canvas')?.getContext('webgl2');if(!c)return null;const d=c.getExtension('WEBGL_debug_renderer_info');return {api:'WebGL2',renderer:c.getParameter(d?d.UNMASKED_RENDERER_WEBGL:c.RENDERER),gpuTimer:!!c.getExtension('EXT_disjoint_timer_query_webgl2'),width:c.drawingBufferWidth,height:c.drawingBufferHeight}}
function report(){const a=samples();return {version:'Performance Overhaul test',hardware:hardware(),settings:api?.opt?{res:api.opt.res,shadows:api.opt.shadows,effects:api.opt.effects,aa:api.opt.aa,water:api.opt.water,traffic:api.opt.traffic,crowd:api.opt.crowd}:null,summary:stats(a),frames:a,heap:performance.memory?.usedJSHeapSize??null,shaderWarmup:window.__aysuWarm51??null}}
function exportJSON(){const u=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='aysu-performance-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function update(){if(!panel)return;const a=samples(),m=stats(a),r=a.at(-1);panel.querySelector('pre').textContent=r?'FPS '+m.fps.toFixed(1)+' | 1% '+m.low1.toFixed(1)+' | 0.1% '+m.low01.toFixed(1)+'\nP95 '+m.p95.toFixed(1)+' | P99 '+m.p99.toFixed(1)+' ms\nCPU '+r.cpuMs.toFixed(1)+' | GPU '+(r.gpuMs?.toFixed(1)??'н/д')+' ms\nDraw '+r.drawCalls+' | Tri '+r.triangles+'\nTextures '+r.textures+' | Geometry '+r.geometries+' | Sectors '+r.sectors+'\n>50 ms '+m.over50+' | >100 ms '+m.over100+'\nNew programs '+r.shaderPrograms+' | JS heap '+(performance.memory?(performance.memory.usedJSHeapSize/1048576).toFixed(0)+' MB':'н/д')+'\n'+Object.entries(r.stages).map(([k,v])=>k+' '+v.toFixed(1)).join(' · '):'Сбор кадров…';
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#719e90';const tail=a.slice(-240);for(let i=0;i<tail.length;i++){const h=Math.min(100,tail[i].rafMs);ctx.fillStyle=h>50?'#ef957e':'#85c7ad';ctx.fillRect(i*2,100-h,2,h)}ctx.strokeStyle='#fff';ctx.beginPath();ctx.moveTo(0,83.3);ctx.lineTo(480,83.3);ctx.stroke()}
function toggle(){visible=!visible;if(!visible){panel?.remove();panel=null;reset();return}panel=document.createElement('div');panel.style.cssText='position:fixed;top:70px;left:10px;z-index:9999;background:#102323ed;color:white;padding:10px;border:1px solid #658f82;font:12px monospace;max-width:95vw';const pre=document.createElement('pre');pre.style.whiteSpace='pre-wrap';panel.append(pre);canvas=document.createElement('canvas');canvas.width=480;canvas.height=100;canvas.style.maxWidth='100%';panel.append(canvas);ctx=canvas.getContext('2d');const b=document.createElement('button');b.textContent='Экспорт JSON';b.onclick=exportJSON;panel.append(b);document.body.append(panel);update()}
window.addEventListener('keydown',e=>{if(e.code==='F3'&&!e.repeat&&api?.state.mode==='play'){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
window.__aysuPerf={attach,begin,startStages,mark,renderStart,renderEnd,end,report,toggle,exportJSON};
})();