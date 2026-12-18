"""Home purchases and interactions through browser controls. Set positions between scenes
to isolate objectives. Never assign progress, rewards, car speed, time or inventory.
"""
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
            'scope':'Independent starting coordinates at each scene. All objectives performed through controls.'}
    def save():
        (out/'apartment.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    def move(x,z):
        p.evaluate("""([x,z])=>{
           const {g,state}=__qa
           if(g.drive||state.panel)throw Error('Move while busy')
           Object.assign(g,{x,z,yaw:0,tilt:.14})
           state.world.walker.reset()
        }""",[x,z])
        p.wait_for_timeout(650)
    panel=p.locator('#life50')
    def choose(label):
        panel.get_by_text(label,exact=True).click(timeout=18000)
    def press(key,x,z):
        move(x,z)
        p.wait_for_function('k=>__aysuPlaces60Active.canUse("home-"+k)',arg=key,timeout=9500)
        assert not p.evaluate("([x,z])=>__qa.state.world.collisionTest(x,z,.28)",[x,z]),key
        p.keyboard.press('KeyE')
    def snap(name):
        s=p.evaluate("""()=>{const {g}=__qa;const root=__aysuPlaces60Active.groups.find(v=>v.id==='home60').group
             return {money:g.money,stock:g.fridge61,bag:g.bag,meals:g.prepared61,items:g.fittings61,energy:g.energy,mood:g.mood,day:g.day,
                layers:root.children.filter(a=>a.name.startsWith('home61')).map(a=>[a.name,a.visible]),
                xp:(g.life60.level-1)*100+g.life60.xp}}""")
        s['event']=name
        report['events'].append(s);save()
        print(name,s,flush=True)
        return s
    try:
        start('new')
        original=snap('start')
        assert not p.evaluate('__qa.g.fittings61')
        press('pc',19.8,30.75)
        for label in ('Настольная лампа · 95 ₽','Полка с книгами · 180 ₽','Кофемашина · 265 ₽'):
            choose(label)
        choose('Закрыть')
        bought=snap('bought')
        assert bought['money']==original['money']-540
        assert len(bought['layers'])==4 and all(visible for _,visible in bought['layers'])
        press('lamp',18.83,30.51)
        assert not snap('lamp')['items']['on']
        press('wash',11.06,29.54)
        p.screenshot(path=str(out/'wash.png'),timeout=60000)
        assert snap('water')['items']['washDay']==original['day']
        press('shelf',13.57,37.87)
        first=snap('chapter')
        assert first['xp']==bought['xp']+12
        p.keyboard.press('KeyE')
        assert snap('repeat')['xp']==first['xp']
        press('espresso',21.54,37.94)
        assert snap('coffee')['items']['espressoDay']==original['day']
        press('fridge',15.35,37.9)
        choose('Переложить продукты')
        choose('Положить · Вода × 2')
        choose('Положить · Яблоко × 1')
        choose('К рецептам')
        choose('Выпить воду')
        assert snap('snack')['stock']=={'apple':1,'water':0}
        move(20.25,35.4)
        p.evaluate('__qa.g.yaw=Math.PI')
        p.wait_for_timeout(1500)
        p.screenshot(path=str(out/'kitchen.png'),timeout=60000)
        press('pc',19.8,30.75)
        choose('Сохранить игру')
        old=snap('saved')
        start('continue')
        p.wait_for_timeout(850)
        loaded=snap('reload')
        for key in ('money','items','layers','xp','stock','meals','bag'):assert old[key]==loaded[key],key
        press('fridge',15.35,37.9)
        choose('Яблочный фреш · яблоко и вода')
        after=snap('juice')
        assert after['meals']==2 and after['stock']['apple']==0 and after['bag']['water']==0
        assert not errors,errors
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:450]
        p.screenshot(path=str(out/'flat-failure.png'),timeout=60000)
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(viewport=dict(width=840,height=520)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
