"""One km after initial vehicle setup on the northern road. No position writes during driving."""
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
        # Same northbound entrance as soak.py. Simulate only via physical key presses.
        page.evaluate('''()=>{
          const {g,state}=__qa
          g.vehicles[10]={color:3,damage:0};g.activeModel=10;g.car.kind=10;g.drive=true
          g.x=g.car.x=-601.75;g.z=g.car.z=-1870;g.yaw=g.car.yaw=Math.PI
          __aysuRegionActive.update(g.x,g.z,1);state.world.resetFleet()
        }''')
        page.wait_for_timeout(2600)
        page.keyboard.press('F3')
        page.keyboard.down('w')
        page.wait_for_function("()=>__qa.g.z>-870||__qa.state.panel||!__qa.g.drive",timeout=125000,polling=350)
        page.keyboard.up('w')
        assert page.evaluate('()=>__qa.g.drive&&__qa.g.z>-870'), errors
        report=page.evaluate('()=>__aysuPerf.report()')
        assert not errors,errors
        assert (report['hardware']['width'],report['hardware']['height'])==(480,270)
        data=[{k:f[k] for k in ('rafMs','cpuMs','gpuMs','x','z','drawCalls','triangles')} for f in report['frames'] if -1870<f['z']<=-870]
        assert len(data)>10 and data[-1]['z']-data[0]['z']>900
        result=dict(hardware=report['hardware'],settings=report['settings'],revision=report['revision'],frames=data)
        (out/'drive.json').write_text(json.dumps(result,indent=2)+'\n')
        print(report['revision'],len(data),'frames',data[0]['z'],data[-1]['z'])
    finally:
        browser.close()
        server.shutdown()
