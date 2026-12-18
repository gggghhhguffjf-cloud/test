"""Smoke test the touch HUD, settings sheet, weather selection and return to play."""
import os,json,functools,threading,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    errors=[]
    try:
        p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto('http://127.0.0.1:'+str(server.server_port),timeout=120000)
        rev=(root/'build-revision.txt').read_text().strip()
        assert p.evaluate('window.__aysuRevision')==rev
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        def tap(cmd):
            control=p.locator('[data-do="'+cmd+'"]:visible').first
            if cmd=='pause':
                # The live HUD redraws its clock and action row between frames.
                # Hit-test the current centre with a real touch, without holding a node.
                x,y=control.evaluate('el=>{const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]}')
                p.touchscreen.tap(x,y)
            else:
                control.tap(timeout=26000)
        tap('new')
        p.wait_for_function('()=>!document.querySelector("#hud").hidden',timeout=270000)
        p.locator('#stick').wait_for(state='visible',timeout=12000)
        tap('pause')
        tap('settings')
        weather=p.locator('select').filter(has=p.locator('option',has_text='Снег'))
        assert weather.locator('option').count()==11
        weather.select_option(label='Снег')
        assert p.evaluate('__qa.opt.rain')==9
        tap('apply')
        if p.evaluate("!!__qa.state.panel"):tap('close')
        p.wait_for_function("()=>!__qa.state.panel&&__qa.state.mode==='play'")
        p.wait_for_timeout(3400)
        p.screenshot(path=str(out/'touch-snow.png'),timeout=60000)
        assert p.evaluate("JSON.parse(localStorage.getItem('aysu61-test:settings')).rain")==9
        assert not errors,errors
        result={'revision':rev,'viewport':[390,844],'weather':9,'play':True,'errors':errors}
        (out/'touch.json').write_text(json.dumps(result,indent=2))
        print(result)
    except Exception:
        p.screenshot(path=str(out/'touch-error.png'),timeout=60000)
        raise
    finally:
        b.close()
        server.shutdown()
