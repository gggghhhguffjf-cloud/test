"""Replay vehicle theft, bulletin and voluntary surrender through the real UI. The harness only sets each scene's starting position."""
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
            'scope':'One approach point beside an active car. No case or wallet writes.'}
    def save():
        (out/'bulletin.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    panel=p.locator('#panel')
    def snap(action):
        a=p.evaluate("""()=>{const {g,state}=__qa,c=g.incident
          return {drive:g.drive,case:c?.event||null,phase:c?.phase||null,left:c?.activeRemaining??0,cost:c?.cost||0,
            money:g.money,cases:g.cases,model:g.activeModel,stolen:!!g.car.stolen,rep:g.reputation,screen:state.panel}}""")
        a['action']=action;report['events'].append(a);save()
        print(a,flush=True)
        assert not errors,errors
        return a
    def click(key):
        panel.locator('[data-do="'+key+'"]').last.click(timeout=30000)
        return snap(key)
    def news():
        p.keyboard.press('KeyL')
        box=p.locator('#life50')
        box.get_by_text('Новости Айсу',exact=True).click(timeout=18000)
        box.locator('canvas.bulletin61').wait_for(timeout=13000)
        return box
    try:
        start('new')
        a=snap('start')
        assert not a['case']
        p.wait_for_function("()=>__qa.state.traffic.some(v=>v.model.visible&&v.rider?.visible&&v.kind!==8)",timeout=28000)
        p.evaluate("""()=>{
          const {g,state}=__qa
          for(const car of [...state.traffic].sort((a,b)=>Math.abs(a.s)-Math.abs(b.s))){
            if(!car.model.visible||!car.rider?.visible||car.kind===8)continue
            for(const s of [-1.95,1.95]){
              const x=car.x+car.fz*s,z=car.z-car.fx*s
              if(state.world.collisionTest(x,z,.31))continue
              Object.assign(g,{x,z,yaw:Math.atan2(car.x-x,z-car.z),tilt:.14}); state.world.walker.reset()
              document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ',bubbles:true}))
              document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyQ',bubbles:true}))
              return
            }
          }
          throw Error('No stopped driver with accessible pavement')
        }""")
        p.wait_for_function('()=>!!__qa.state.panel',timeout=18000)
        if p.evaluate("__qa.state.panel==='choices'"):
            i=p.evaluate("__qa.state.options.findIndex(o=>o.id==='take'&&o.v.kind!==8)")
            assert i>=0
            click('choose:'+str(i))
        click('city:take')
        p.wait_for_function('()=>__qa.g.drive&&__qa.g.incident?.activeRemaining>0&&!__qa.state.swapping',timeout=25000)
        b=snap('theft')
        assert b['case']=='theft' and b['stolen'] and 165<b['left']<=180
        p.keyboard.press('KeyH')
        p.locator('#panel .bulletin61').wait_for(timeout=25000)
        c=snap('pause')
        assert c['screen']=='case'
        assert 'Отабек' in panel.locator('.bulletin61').get_attribute('aria-label')
        p.screenshot(path=str(out/'bulletin.png'),timeout=75000)
        p.wait_for_timeout(3100)
        d=snap('paused')
        assert d['left']==c['left']
        click('close')
        p.wait_for_function("t=>__qa.g.incident?.activeRemaining<t-3 && __qa.g.incident.phase!=='call'",arg=c['left'],timeout=24000,polling=90)
        e=snap('resumed')
        assert e['phase']!='call'
        p.keyboard.press('KeyH')
        f=click('city:yield')
        assert f['cases']==a['cases']+1 and not f['case'] and not f['stolen']
        assert f['money']==a['money']-int(b['cost']*.65+.5)
        click('close')
        box=news()
        assert 'Сейчас ориентировок нет' in box.inner_text()
        assert 'Афиша' in box.locator('canvas').get_attribute('aria-label')
        p.screenshot(path=str(out/'cleared.png'),timeout=75000)
        box.get_by_text('Закрыть',exact=True).click(timeout=20000)
        start('continue')
        final=snap('restore')
        for k in ('money','cases','stolen','case','rep','model'):assert f[k]==final[k],k
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:430];print('FAILURE',report['failure'],errors)
        if p.evaluate('!!window.__qa?.g?.life60'):snap('failure')
        p.screenshot(path=str(out/'failure.png'),timeout=80000)
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(viewport=dict(width=900,height=580)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
