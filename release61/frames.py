"""Repeatable real-RAF city view. No forced ticks, GL synchronization, position or time writes."""
import json, os, functools, http.server, threading, statistics
from pathlib import Path
from playwright.sync_api import sync_playwright

base=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(base))) as server, sync_playwright() as p:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:
        page=browser.new_page(viewport=dict(width=800,height=450))
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.add_init_script("let seed61=42;Math.random=()=>((seed61=Math.imul(1664525,seed61)+1013904223>>>0)/4294967296)")
        assert page.goto('http://127.0.0.1:'+str(server.server_port)).ok
        page.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        page.locator('[data-do=new]').click()
        page.wait_for_function("()=>!document.querySelector('#hud').hidden",timeout=260000)
        page.evaluate("()=>{__qa.opt.dynamicResolution=false;__qa.state.world.apply()}")
        page.evaluate("()=>new Promise(ok=>{let n=0;function f(){if(++n>=8)ok();else requestAnimationFrame(f)}requestAnimationFrame(f)})")
        page.screenshot(path=str(out/'city.png'))
        page.keyboard.press('F3')
        page.wait_for_function('()=>__aysuPerf.report().frames.length>=120',polling=800,timeout=480000)
        r=page.evaluate('()=>__aysuPerf.report()')
        assert not errors,errors
        r['frames']=r['frames'][:120]
        # Preserve the raw samples. Calculate percentiles only over that exact set.
        for key in ('slowFrames','summary'):r.pop(key,None)
        assert (r['hardware']['width'],r['hardware']['height'])==(480,270),r['hardware']
        (out/'stationary.json').write_text(json.dumps(r,indent=2))
        print('120 real frames',r.get('revision'),r['hardware'])
    finally:
        browser.close()
        server.shutdown()
