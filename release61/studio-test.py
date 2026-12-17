"""Check the live pause inspector, portrait layout, closing and resuming movement."""
import os, functools, http.server, threading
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
        page.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=260000)
        assert not page.locator('#startupError').count(),page.locator('#startupError').inner_text()
        page.evaluate("()=>{__qa.opt.dynamicResolution=false;__qa.state.world.apply()}")
        page.evaluate("()=>new Promise(ok=>{let n=0;function f(){if(++n>=8)ok();else requestAnimationFrame(f)}requestAnimationFrame(f)})")
        before=page.evaluate("()=>[__qa.g.x,__qa.g.z,__qa.g.time]")
        page.keyboard.press("Escape")
        page.locator('[data-do=inspect61]').click()
        shell=page.locator("#studio61")
        shell.wait_for(state="visible",timeout=8000)
        def capture(name):
            page.wait_for_timeout(600)
            page.screenshot(path=str(out/(name+'.png')))
        capture("full")
        shell.get_by_text("Лицо",exact=True).click()
        capture("face")
        page.keyboard.press("ArrowLeft")
        page.keyboard.press("ArrowLeft")
        capture("left")
        old=shell.locator('output').inner_text()
        shell.get_by_text("Авто",exact=True).click()
        page.wait_for_function('old=>document.querySelector("#studio61 output").innerText!==old',arg=old,timeout=15000)
        shell.get_by_text("Авто",exact=True).click()
        page.set_viewport_size(dict(width=390,height=844))
        capture("portrait")
        shell.get_by_text("В полный рост",exact=True).click()
        capture("mobile")
        page.keyboard.press('Escape')
        assert not shell.count() and page.evaluate("__qa.state.panel==='pause'")
        assert before[:2]==page.evaluate("[__qa.g.x,__qa.g.z]")
        page.locator('#panel [data-do="close"]').last.click()
        page.keyboard.down("w")
        page.wait_for_function("b=>Math.hypot(__qa.g.x-b[0],__qa.g.z-b[1])>.5",arg=before,timeout=20000)
        page.keyboard.up("w")
        assert not errors,errors
        print("STUDIO61 orbit, pause and return to movement passed")
    finally:
        browser.close()
        server.shutdown()
