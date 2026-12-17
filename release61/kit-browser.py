"""Walk into the shop with real input. Separate gallery stations. Only the test wallet and starting positions are seeded."""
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
        (out/'range.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    panel=p.locator('#panel')
    def click(action):
        panel.locator('[data-do="'+action+'"]').last.click(timeout=25000)
    def point(x,z):
        p.evaluate("""([x,z])=>{const {g,state}=__qa
          if(state.panel)throw Error('Panel still open')
          Object.assign(g,{x,z,yaw:Math.PI,angle:Math.PI,tilt:.115});state.world.walker.reset()
        }""",[x,z])
        p.wait_for_timeout(600)
        assert not p.evaluate('([x,z])=>__qa.state.world.collisionTest(x,z,.28)',[x,z]),(x,z)
    def shop():
        point(-31.6,412.18)
        p.wait_for_function("()=>__aysuPlaces60Active.canUse('kit-counter')",timeout=9000)
        prompt=p.locator('#venueAction61')
        prompt.filter(has_text='Асель').tap(timeout=19000)
        p.wait_for_function("()=>__qa.state.panel==='kit-store'",timeout=14000)
    def gear(i):
        p.keyboard.press('KeyX')
        click('city:pick'+str(i))
        p.wait_for_function("i=>__qa.g.kit61.selected===i&&!__qa.state.panel",arg=i,timeout=11000)
    def shot(name):
        p.screenshot(path=str(out/(name+'.png')),timeout=65000)
    try:
        start('new')
        p.wait_for_function('()=>!!__qa.g.kit61',timeout=15000)
        assert p.evaluate("()=>!__qa.g.artifact&&!Object.keys(__qa.g.kit61.stock).length")
        report['warmup']=p.evaluate("()=>window.__aysuWarm51")
        assert report['warmup']['equipmentPasses']>=1
        # A test wallet only. No inventory, scores, NPC or ammunition assignments.
        p.evaluate("__qa.g.money=6000")
        p.keyboard.press('KeyX')
        assert not panel.locator('[data-do^="city:buy"]').count()
        click('target:region-outfitters61')
        assert p.evaluate("__qa.g.target==='region-outfitters61'")
        point(-28,404.6)
        p.keyboard.down('KeyW')
        try:p.wait_for_function("()=>__qa.g.z>407.3",timeout=14000)
        finally:p.keyboard.up('KeyW')
        await_pose="()=>__aysuPlaces60Active.roomAt(__qa.g.x,__qa.g.z)==='region-outfitters61'"
        p.wait_for_function(await_pose,timeout=6500)
        await_idle="()=>Math.abs(__qa.state.world.walker.state.vz)<.1"
        p.wait_for_function(await_idle,timeout=6000)
        await_counter="()=>__aysuPlaces60Active.canUse('kit-counter')"
        p.keyboard.down('KeyW')
        try:p.wait_for_function("()=>__qa.g.z>409.3",timeout=14000)
        finally:p.keyboard.up('KeyW')
        p.keyboard.down('KeyD')
        try:p.wait_for_function("()=>__qa.g.x<-30.9",timeout=16000)
        finally:p.keyboard.up('KeyD')
        p.wait_for_function("()=>Math.abs(__qa.state.world.walker.state.vx)<.1",timeout=12000)
        p.keyboard.down('KeyW')
        try:p.wait_for_function(await_counter,timeout=15000)
        finally:p.keyboard.up('KeyW')
        p.keyboard.press('KeyE')
        p.wait_for_function("()=>__qa.state.panel==='kit-store'",timeout=12000)
        shot('counter')
        for i,price in enumerate([145,190,215,410,535,660,790,840],1):
            money=p.evaluate('__qa.g.money')
            click('city:buy'+str(i))
            assert p.evaluate('__qa.g.money')==money-price,i
        print('All eight purchases passed',flush=True)
        click('city:ammo4')
        click('close')
        shop()
        assert not panel.locator('[data-do^="city:buy"]').count()
        click('close')
        for i in range(1,9):
            point(-23.67,414.93 if i<4 else 410.15)
            gear(i)
            p.wait_for_function("()=>!document.querySelector('#loadout61').hidden",timeout=10000)
            before=p.evaluate('__qa.g.kit61.practice')
            if i==4:
                p.wait_for_timeout(950);shot('gallery')
            if i==1:
                beforeAim=p.evaluate('[__qa.g.yaw,__qa.g.tilt]')
                p.locator('#cityActions [data-do="city:cast"]').tap(timeout=16000)
                assert p.evaluate('[__qa.g.yaw,__qa.g.tilt]')==beforeAim,'Touch moved camera'
            else:p.keyboard.press('KeyF')
            p.wait_for_function('n=>__qa.g.kit61.practice===n+1',arg=before,timeout=7000)
            if i>=4:
                if i==4:p.locator('#cityActions [data-do="city:reload"]').tap(timeout=16000)
                else:p.keyboard.press('KeyR')
                p.wait_for_function('i=>!__qa.state.pose61&&__qa.g.kit61.stock[i].loaded===[0,0,0,0,9,6,4,10,18][i]',arg=i,timeout=15000)
            item=p.evaluate('i=>__qa.g.kit61.stock[i]',i)
            report['events'].append({'id':i,'score':before+1,'stock':item})
            print('RANGE',i,before+1,item,flush=True)
            save()
        previous=p.evaluate('__qa.g.kit61')
        start('continue')
        assert p.evaluate('__qa.g.kit61')==previous
        assert not errors,errors
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:430]
        report['state']=p.evaluate("()=>({x:__qa.g.x,z:__qa.g.z,angle:__qa.g.yaw,panel:__qa.state.panel,kit:__qa.g.kit61})")
        print('FAILURE',report['state'],errors,flush=True)
        shot('range-failure')
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(has_touch=True,viewport=dict(width=840,height=520)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
