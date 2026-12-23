"""Walk from the street through the office using standard keyboard events.
Set a starting state only before each independent trial. No mission API calls.
"""
from pathlib import Path
import os, json, threading, functools, http.server
from proof05 import earned
from playwright.sync_api import sync_playwright
from time import monotonic

root=Path(os.getenv("GAME_ROOT","release")).resolve()
out=Path(os.getenv("RESULTS_DIR","world61-results"))
out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def play(page):
    rev=(root/'build-revision.txt').read_text().strip()
    report={'revision':rev,'paths':[],'branches':[],'errors':[]}
    page.on('pageerror',lambda e:report['errors'].append(str(e)))
    page.goto('http://127.0.0.1:'+str(server.server_port))
    assert page.evaluate('window.__aysuRevision')==rev
    page.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
    page.locator('[data-do=new]').click()
    page.wait_for_function("()=>!document.querySelector('#hud').hidden",timeout=220000)
    def position():
        return page.evaluate("()=>[__qa.g.x,__qa.g.z]")
    def walk(axis,target):
        # Stop according to observed velocity, keeping normal inertia and collision detection.
        end=monotonic()+24
        while True:
            delta=target-position()[axis]
            if abs(delta)<.28:break
            assert monotonic()<end,(axis,target,position())
            key=(['KeyD','KeyS'] if delta>0 else ['KeyA','KeyW'])[axis]
            page.keyboard.down(key)
            try:
                page.wait_for_function("""([axis,target,sign])=>{
                  const g=__qa.g,v=__qa.state.world.walker.state
                  return (target-(axis?g.z:g.x)-(axis?v.vz:v.vx)*.113)*sign<=.075
                }""",arg=[axis,target,1 if delta>0 else -1],timeout=12000,polling=18)
            finally:page.keyboard.up(key)
            page.wait_for_timeout(420)
        report['paths'].append(position())
    def station(key):
        assert page.evaluate("k=>__aysuPlaces60Active.canUse(k)",key),(key,position())
        page.keyboard.press('KeyE')
        panel.wait_for(state='visible',timeout=12000)
    def click(text):
        panel.get_by_text(text,exact=True).click(timeout=20000)
    def snap():
        return page.evaluate("""()=>{
            const g=__qa.g,d=g.life60
            return {money:g.money,day:g.day,reputation:d.workRep,xp:(d.level-1)*100+d.xp,
                 score:d.work?.correct,shifts:d.shifts,boss:d.relations['Махмуд'],
                 energy:g.energy,skill:d.skills.enterprise}
        }""")
    panel=page.locator('#life50')
    try:
        for answers in [7,0,1,2,3,4,5,6]:
            page.evaluate("""()=>{
              const {g,state}=__qa
              if(!window.start61)window.start61=JSON.stringify(g)
              Object.assign(g,JSON.parse(window.start61),{x:-28,z:692.5,yaw:0,tilt:.22})
              g.life60.phone=false
              state.world.walker.reset()
            }""")
            page.wait_for_timeout(800)
            walk(1,697.2)
            walk(0,-24)
            station('office-order')
            assert '12 коробок' in panel.inner_text(),panel.inner_text()
            click('Перерыв')
            station('office-order')
            if answers==7:page.screenshot(path=str(out/'order.png'))
            start=snap()
            panel.locator('button').nth(0 if answers&1 else 1).click()
            assert snap()['score']==(answers&1)
            walk(0,-29.45)
            walk(1,703.76)
            walk(0,-31.76)
            station('office-docs')
            assert '48 единиц' in panel.inner_text()
            panel.locator('button').nth(0 if answers&2 else 1).click()
            assert snap()['score']==(answers&3).bit_count()
            walk(0,-29.45)
            walk(1,701.05)
            walk(0,-31.4)
            station('office-meeting')
            assert 'Два заказа' in panel.inner_text()
            panel.locator('button').nth(0 if answers&4 else 1).click()
            assert 'Смена завершена' in panel.inner_text()
            click('Закрыть')
            end=snap()
            score=answers.bit_count()
            assert end['reputation']==start['reputation']+score-1
            assert end['money']-start['money']==120+15*score+int(end['skill']//2)
            assert end['xp']-start['xp']==45+score*10
            assert end['shifts']==start['shifts']+1
            assert end['boss']['memory'][-1]['reason']=='рабочая смена'
            walk(0,-29.45)
            # Go behind the manager at (-28,700.10), then round the
            # return wall. Keep every move under normal player collision.
            walk(1,701.38)
            walk(0,-26.77)
            walk(1,700.27)
            walk(0,-24.1)
            walk(1,702.45)
            station('office-boss')
            boss=panel.inner_text()
            if answers==7:page.screenshot(path=str(out/'boss.png'))
            click('Закрыть')
            assert snap()['money']==end['money']
            assert snap()['boss']['irritation']==end['boss']['irritation']+2
            assert page.evaluate("()=>JSON.parse(localStorage.getItem('aysu61-test:save')).life60.shiftDay===__qa.g.day")
            assert not report['errors'],report['errors']
            earned(page,out,18,21)
            report['branches'].append({'answers':answers,'before':start,'end':end,'comment':boss})
            print('SHIFT61',answers,'OK',flush=True)
            (out/'shift.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    except Exception as exc:
        report['failure']=str(exc)[:320]
        report['at']=position()
        page.screenshot(path=str(out/'shift-failure.png'))
        raise
    finally:
        (out/'shift.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:play(b.new_page(viewport=dict(width=840,height=520)))
    finally:b.close();server.shutdown()
