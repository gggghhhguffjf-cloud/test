"""Replay all weather modes and verify reload through the real UI. The harness only sets each scene's starting position."""
import os, json, http.server, functools, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

def run(p,url):
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    report={'revision':(root/'build-revision.txt').read_text().strip(),'errors':errors,'events':[],
            'scope':'Real weather menu, draw cycle and settings reload.'}
    def save():
        (out/'weather.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        if action=='new':p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    panel=p.locator('#panel')

    try:
        start('new')
        p.keyboard.press('F3')
        names=['Ясно','После дождя','Дождь','Динамическая погода','Облачно','Морось','Ливень','Гроза','Туман','Снег','Сильный ветер']
        for i,label in enumerate(names):
            p.keyboard.press('KeyL')
            for item in ['Погода',label]:
                p.locator('#life50').get_by_text(item,exact=True).click(timeout=26000)
            p.evaluate('()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))))')
            event=p.evaluate('''()=>{const f=__aysuPerf.report().frames.at(-1)
              return {mode:__qa.opt.rain,draw:f?.drawCalls,programs:f?.programCount,shaderGrowth:f?.shaderPrograms}}''')
            print(label,event,flush=True)
            assert not errors,errors
            assert event['mode']==i and event['draw']>0
            if i in [7,8,9]:p.screenshot(path=str(out/('climate-'+str(i)+'.png')),timeout=80000)
            report['events'].append(event)
            save()
        start('continue')
        assert p.evaluate('__qa.opt.rain')==10
        assert not errors,errors
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:530]
        print('Failure',report['failure'],errors)
        p.screenshot(path=str(out/'weather-failure.png'),timeout=80000)
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(viewport=dict(width=900,height=580)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
