"""Replay delivery jobs through the real UI. The harness only sets each scene's starting position."""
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
        (out/'deliveries.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    positions={'post':(65,66.25),'home':(16,25.2),'cafe':(-18,25.2),
         'beach':(-65,5.3),'market':(-70,106.4),'stand':(-3.6,9.25),
         'park':(-24,45.1),'outlook':(37,3.25),'fish':(9,-14.6)}
    panel=p.locator('#panel')
    def snapshot(action):
        st=p.evaluate("""()=>{const {g,state}=__qa,d=g.life60
            return {money:g.money,rep:g.reputation,xp:(d.level-1)*100+d.xp,discovered:Object.keys(d.discovered||{}).length,
                    bag:g.bag,fish:g.fish,done:g.done,task:g.task,target:g.target,panel:state.panel,jobs:g.cityJobs,
                    x:g.x,z:g.z,day:g.day}}""")
        st['action']=action
        print(action,st['money'],st['target'],st['panel'],flush=True)
        report['events'].append(st)
        save()
        assert not errors,errors
        return st
    def press(action):
        panel.locator('[data-do="'+action+'"]').last.click(timeout=18000)
        return snapshot(action)
    def visit(key):
        p.evaluate("""([x,z])=>{
            const {g,state}=__qa
            if(state.panel||g.drive)throw Error('Busy')
            Object.assign(g,{x,z,yaw:0,tilt:.125});state.world.walker.reset()
        }""",positions[key])
        p.wait_for_timeout(900)
        assert not p.evaluate("()=>__qa.state.world.collisionTest(__qa.g.x,__qa.g.z,.23)"),key
        p.keyboard.press('KeyQ')
        p.wait_for_function('()=>!!__qa.state.panel',timeout=10500)
        if p.evaluate("__qa.state.panel==='choices'"):
            index=p.evaluate("id=>__qa.state.options.findIndex(o=>o.id===id)",key)
            assert index>=0,key
            press('choose:'+str(index))
        snapshot('visit-'+key)
        assert panel.locator('[data-do="rp:job"]').count(),key
    def take(i,src):
        p.keyboard.press('KeyK')
        if not i:assert not panel.locator('[data-do="rp:take:4"]').count()
        a=press('rp:take:'+str(i))
        assert a['target']==src and a['task']==dict(i=i,pick=False)
    def cancel():
        p.keyboard.press('KeyK')
        a=press('rp:drop')
        assert not a['task'] and not a['bag'].get('parcel')
        press('close')
    def restore():
        before=snapshot('save')
        start('continue')
        after=snapshot('continue')
        for key in ('task','bag','jobs','money','done','rep','xp','fish'):
            assert before[key]==after[key],key
    try:
        start('new')
        for i,(source,dest,reward) in enumerate([
            ('post','home','camera'),('cafe','beach','float'),('market','cafe','sandwich'),
            ('stand','park','coffee'),('outlook','post','dinner'),('fish','market','float')]):
            take(i,source)
            if i==0:
                cancel()
                take(i,source)
            visit(source)
            if i==5:
                a=press('rp:job')
                assert not a['fish'] and not a['task']['pick']
                for attempt in range(8):
                    if attempt:visit(source)
                    press('cast')
                    p.wait_for_function("""()=>{const f=__qa.state.fish;return !f||
                        f.t>f.wait&&f.pos>=f.zone&&f.pos<=f.zone+f.size}""",timeout=30000)
                    if p.evaluate('!!__qa.state.fish'):p.keyboard.press('Space')
                    if snapshot('bite')['fish']:break
                else:raise AssertionError('Fish escaped')
                visit(source)
            a=press('rp:job')
            assert a['bag']['parcel']==1 and a['task']['pick'] and a['target']==dest
            if i==4:
                assert a['panel']=='photo'
                p.wait_for_function("()=>document.querySelector('#panel img.snapshot')?.naturalWidth>100")
                p.screenshot(path=str(out/'postcard.png'),timeout=90000)
                press('close')
            if i==1:restore()
            if i in (2,5):
                cancel()
                if i==5:assert snapshot('fish-returned')['fish']==1
                take(i,source)
                visit(source)
                assert press('rp:job')['bag']['parcel']==1
            visit(dest)
            a=snapshot('handover')
            b=press('rp:job')
            assert not b['task'] and not b['bag'].get('parcel')
            assert b['money']>a['money'] and b['jobs']==i+1 and str(i) in b['done']
            assert b['bag'][reward]==a['bag'].get(reward,0)+1
            assert b['rep']==a['rep']+2
            assert b['xp']-a['xp']==32+20*(b['discovered']-a['discovered'])
        restore()
        earned(p,out,5,11)
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:420]
        report['panel']=panel.inner_text(timeout=4000)[:250]
        if p.evaluate('!!window.__qa?.g?.life60'):snapshot('failure')
        p.screenshot(path=str(out/'delivery-failure.png'),timeout=80000)
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(viewport=dict(width=840,height=520)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
