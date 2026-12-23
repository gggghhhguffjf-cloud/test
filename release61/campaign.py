"""Existing main story through real browser controls. Set positions between scenes
to isolate objectives. One failure case removes a parcel. No progress, rewards, speed or time writes.
"""
import os, json, http.server, functools, threading
from pathlib import Path
from proof05 import earned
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
            'scope':'Independent starting coordinates at each scene. All objectives performed through controls.'}
    def save():
        (out/'story.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    def log(action):
        s=p.evaluate("""()=>{const {g,state}=__qa,d=g.life60
            return {quest:g.quest,festival:g.festival,met:g.met,rel:g.rel,xp:(d.level-1)*100+d.xp,
              rep:g.reputation,discoveries:Object.keys(d.discovered||{}).length,money:g.money,bag:g.bag,km:g.km,fish:g.fish,target:g.target,
              delivered:g.delivered,drive:g.drive,screen:state.panel||null,x:g.x,z:g.z}}""")
        s['action']=action
        report['events'].append(s);save()
        print(action,s['screen'],s['xp'],s['quest'],s['money'],flush=True)
        assert not errors,errors
        return s
    def click(action):
        p.locator('#panel [data-do="'+action+'"]').last.click(timeout=10000)
        return log(action)
    def move(x,z):
        p.evaluate("""([x,z])=>{
           const {g,state}=__qa
           if(g.drive||state.panel)throw Error('Move while busy')
           Object.assign(g,{x,z,yaw:0,tilt:.14})
           state.world.walker.reset()
        }""",[x,z])
        p.wait_for_timeout(650)
    def visit(i):
        move(*[(-8,6.45),(9.5,-3.65),(22,68.45),(9,-14.6)][i])
        p.keyboard.press('KeyE')
        p.wait_for_function('()=>!!__qa.state.panel',timeout=6500)
        expected=['Лейла','Тимур','Руслан','Рыбалка'][i]
        assert expected.casefold() in p.locator('#panel').inner_text().casefold(),p.locator('#panel').inner_text()[:200]
    def finish(i,item):
        visit(i)
        before=log('turn-in')
        after=click('complete')
        assert after['quest'][i]==2 and after['money']==before['money']+300
        assert after['bag'][item]==before['bag'].get(item,0)+1
        discovery=20*(after['discoveries']-before['discoveries'])
        assert after['xp']==before['xp']+55+discovery and after['rel'][i]>before['rel'][i]
    try:
        start('new')
        visit(0)
        assert click('rude')['rel'][0]<0
        visit(0)
        assert click('repair')['rel'][0]>0
        click('close')
        visit(0)
        assert click('accept')['bag']['buns']==1
        panel=p.locator('#life50')
        def safe(label):
            move(13.2,29.95)
            p.keyboard.press('KeyE')
            panel.get_by_text(label+' · Лепёшки',exact=False).click(timeout=18000)
            panel.get_by_text('Закрыть',exact=True).click()
            return log('safe-'+label)
        assert safe('Оставить')['target']=='home'
        visit(2)
        click('quiet')
        assert not p.locator('#panel [data-do=give]').count()
        assert 'сейфе' in p.locator('#panel').inner_text()
        click('target:home')
        assert safe('Взять')['target']=='rus'
        # Failure injection only. The replacement package must come from the NPC.
        p.evaluate("delete __qa.g.bag.buns")
        visit(2)
        assert not p.locator('#panel [data-do=give]').count()
        click('target:lena')
        visit(0)
        assert click('bakeAgain61')['bag']['buns']==1
        visit(2)
        assert click('give')['delivered']
        finish(0,'sandwich')
        visit(1)
        click('introduce');click('accept')
        visit(3)
        click('cast')
        p.locator('#fish [data-do=stopfish]').click()
        assert not log('reel')['fish']
        for attempt in range(6):
            visit(3)
            click('cast')
            # Press within the real indicator window. If it slips, actually cast again.
            p.wait_for_function("""()=>{const f=__qa.state.fish;return !f||
                f.t>f.wait&&f.pos>=f.zone&&f.pos<=f.zone+f.size}""",timeout=30000)
            if p.evaluate('!!__qa.state.fish'):p.keyboard.press('Space')
            if log('bite')['fish']:break
        else:raise AssertionError('Fish escaped every time')
        finish(1,'float')
        visit(2)
        before=click('accept')
        move(-599.8,2550)
        p.evaluate("""()=>{Object.assign(__qa.g.car,{x:-601.75,z:2550,yaw:Math.PI})
            __qa.state.world.resetFleet()}""")
        p.wait_for_timeout(1000)
        p.keyboard.press('KeyE')
        assert log('enter')['drive']
        p.keyboard.down('w')
        try:
            p.wait_for_function("start=>__qa.g.km-start>.255",arg=before['km'],timeout=75000)
        finally:p.keyboard.up('w')
        p.keyboard.down('Space')
        p.wait_for_function("()=>Math.abs(__aysuMovementStats.speed)<.2",timeout=15000)
        p.keyboard.up('Space')
        p.keyboard.press('KeyE')
        p.wait_for_function("()=>!__qa.g.drive",timeout=12000)
        assert log('exit')['km']>=before['km']+.25
        finish(2,'coffee')
        visit(0)
        old=log('festival-start')
        end=click('festival')
        assert end['festival'] and end['xp']==old['xp']+100+20*(end['discoveries']-old['discoveries'])
        p.screenshot(path=str(out/'festival.png'),timeout=90000)
        click('close')
        start('continue')
        restored=log('reload')
        for key in ('quest','festival','met','rel','xp','money','bag','delivered'):
            assert restored[key]==end[key],key
        earned(p,out,0,5)
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:420]
        report['panel']=p.locator('#panel').inner_text(timeout=4000)[:250]
        if p.evaluate('!!window.__qa?.g?.life60'):log('failure')
        p.screenshot(path=str(out/'story-failure.png'),timeout=60000)
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(viewport=dict(width=840,height=520)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
