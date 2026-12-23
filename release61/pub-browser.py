"""Visit the actual pub stations. Only the starting point for each scene is seeded."""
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
        (out/'pub.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    def snap(label):
        a=p.evaluate("""()=>{const {g,state}=__qa,d=g.life60
            return {pub:g.pub61,x:g.x,z:g.z,money:g.money,rep:g.reputation,energy:g.energy,
                beers:d.beers,intox:d.intox,trust:[d.relations['Дина']?.trust,d.relations['Эмиль']?.trust],
                xp:(d.level-1)*100+d.xp,active:__aysuPlaces60Active.darts.active}}""")
        a['action']=label
        report['events'].append(a)
        save()
        print(label,a['money'],a['pub'],flush=True)
        assert not errors,errors
        return a
    def visit(point):
        x,z={'bar':(0,1.83),'darts':(6.12,2.17),'dina':(3.85,-1.64),'emil':(-3.85,-1.64)}[point]
        p.evaluate("""([x,z])=>{const {g,state}=__qa
            if(state.panel||g.drive||__aysuPlaces60Active.darts.active)throw Error('Busy')
            Object.assign(g,{x:x-28,z:z+556,yaw:Math.PI,angle:Math.PI,tilt:.13})
            state.world.walker.reset()
        }""",[x,z])
        p.wait_for_function("k=>__aysuPlaces60Active.canUse('pub-'+k)",arg=point,timeout=12000)
        assert not p.evaluate("()=>__qa.state.world.collisionTest(__qa.g.x,__qa.g.z,.235)"),point
        p.keyboard.press('KeyE')
        p.locator('#darts61' if point=='darts' else '#life50').wait_for(timeout=16000)
    def choose(text):
        p.locator('#life50').get_by_text(text,exact=True).click(timeout=23000)
        return snap(text)
    def shot(name):
        p.screenshot(path=str(out/(name+'.png')),timeout=85000)
    try:
        start('new')
        visit('dina')
        assert choose('Познакомиться')['trust'][0]>0
        visit('emil')
        assert choose('Познакомиться')['trust'][1]>0
        visit('dina')
        shot('regulars')
        a=choose('Предложить переиграть от линии')
        assert a['pub']['settled']=='replay' and a['rep']==2 and min(a['trust'])==6
        visit('dina')
        assert choose('Записаться на Кубок «Севера»')['pub']['chit']['target']==60
        visit('darts')
        p.wait_for_timeout(1800)
        shot('board')
        for i in range(3):
            # Offset the reticle, then aim at the centre through the touch surface.
            p.wait_for_function("""()=>{const r=document.querySelector('#darts61 i').getBoundingClientRect()
                return Math.abs(r.x+r.width/2-innerWidth/2)>40}""",timeout=12000)
            p.touchscreen.tap(420,260)
            p.wait_for_function("""()=>{const r=document.querySelector('#darts61 i').getBoundingClientRect()
                return Math.abs(r.x+r.width/2-innerWidth/2)<12}""",timeout=12000)
            if i==0:p.locator('#darts61 footer button').tap(timeout=18000)
            else:p.keyboard.press('Space')
            p.wait_for_function("n=>document.querySelector('#darts61 strong')?.textContent.startsWith(n+' /')",arg=i+1,timeout=13000)
        b=snap('score')
        assert b['pub']['rounds']==1 and b['pub']['best']>=75
        assert b['xp']>=a['xp']+18
        shot('finish')
        p.locator('#darts61 footer button').tap(timeout=22000)
        assert not p.locator('#darts61').count()
        visit('emil')
        c=choose('Показать результат · '+str(b['pub']['best'])+' очк.')
        assert c['pub']['claimed'] and p.evaluate('__qa.g.bag.coffee===1')
        visit('emil')
        c2=choose('Отдать приз на ремонт сцены · +4 репутации')
        assert c2['pub']['cupWins']==1 and c2['rep']==c['rep']+4 and c2['xp']==c['xp']+25
        for i in range(3):
            visit('bar')
            d=choose('Пиво · 20 ₽')
            assert d['money']==c['money']-20*(i+1) and d['beers']==i+1
            if not i:shot('counter')
            p.wait_for_function("()=>!__qa.state.sip61",timeout=20000)
        assert d['energy']>=99 and d['intox']>40
        visit('bar')
        e=choose('Чай и закуска · 12 ₽')
        assert e['money']==d['money']-12 and e['intox']<d['intox']
        p.wait_for_function("()=>!__qa.state.sip61",timeout=19000)
        start('continue')
        f=snap('reload')
        for key in ('money','pub','beers','trust','rep','xp'):
            assert e[key]==f[key],key
        earned(p,out,17,18)
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:410]
        print('FAILURE',report['failure'],errors)
        shot('pub-failure')
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(has_touch=True,viewport=dict(width=840,height=520)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
