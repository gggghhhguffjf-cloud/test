from pathlib import Path
import re
# Instrument both builds identically. No simulation changes in the audit.
for directory in ('baseline','release'):
 p=Path(directory)/'game.js';s=p.read_text()
 print('SOURCE AUDIT',directory)
 for pattern in [r'function frame\(t\) \{',r'function tick\(dt\) \{',r'function blocked\(',r'function move\(',r'const renderer =',r'function update\(dt, speed\)',r'function render\(',r'function citizens\(',r'function traffic\(',r'const inside = \(0, district_1.room\)\(\);']:
  for m in list(re.finditer(pattern,s))[-3:]:
   print('SNIPPET',pattern,s[m.start():m.start()+1800])
 # collect per-renderer operation wall time and shader program count. Explicit finish timed separately in harness.
 marker='    function tick(dt) {\n        renderer.info.autoReset=false;renderer.info.reset();'
 assert s.count(marker)==1
 inject="""    const prof60={current:{},last:{},enabled:false,renderer,scene,cam};
    function wrap60(object,key,label){
      const f=object[key];if(typeof f!=='function')return;
      object[key]=function(...args){if(!prof60.enabled)return f.apply(this,args);const a=performance.now();try{return f.apply(this,args)}finally{prof60.current[label]=(prof60.current[label]||0)+performance.now()-a;}};
    }
    wrap60(renderer,'render','renderSubmit');
    wrap60(renderer,'setRenderTarget','targetSwitch');
    wrap60(region,'update','streaming');
    if(typeof places60!=='undefined')wrap60(places60,'update','venues');
    globalThis.__perf60=prof60;
    function tick(dt) {
        if(prof60.enabled)prof60.current={};
        renderer.info.autoReset=false;renderer.info.reset();"""
 # places60 declared only in integrated build. typeof safe after initialization.
 s=s.replace(marker,inject)
 p.write_text(s)
