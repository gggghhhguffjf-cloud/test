"""Replay faction jobs through the real UI. The harness only sets each scene's starting position."""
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
        (out/'factions.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    panel=p.locator('#panel')
    positions={'tide':(-32,11.50),'arc':(37,64.65),'outlook':(37,3.25),
               'stand':(-3.6,9.25),'post':(65,66.25),'beach':(-65,5.3),'cafe':(-18,25.2)}
    def visit(key):
        # Choose a free point on the pavement. Factions have a solid table,
        # chairs and pedestrians by the entrance. Never start inside geometry.
        p.evaluate("""([x,z])=>{const {g,state}=__qa
           if(state.panel||g.drive)throw Error('Busy')
           for(let r=0;r<1.98;r+=.23)for(let i=0;i<16;i++){
              const a=x+r*Math.cos(i*Math.PI/8),b=z+r*Math.sin(i*Math.PI/8)
              if(state.world.collisionTest(a,b,.31))continue
              Object.assign(g,{x:a,z:b,yaw:0,tilt:.13})
              state.world.walker.reset()
              return
           }
           throw Error('No free pavement near '+[x,z])
        }""",positions[key])
        p.wait_for_timeout(800)
        assert not p.evaluate("()=>__qa.state.world.collisionTest(__qa.g.x,__qa.g.z,.22)"),key
        p.keyboard.press('KeyQ')
        p.wait_for_function("()=>!!__qa.state.panel",timeout=18000)
        if p.evaluate("__qa.state.panel==='choices'"):
            i=p.evaluate("""id=>__qa.state.options.findIndex(o=>o.id===(__qa.g.crewMission?'crewStep':id))""",key)
            assert i>=0,key
            click('choose:'+str(i))
        return snap('visit-'+key)
    def snap(action):
        a=p.evaluate("""()=>{const {g,state}=__qa,d=g.life60
            return {money:g.money,rep:g.reputation,xp:(d.level-1)*100+d.xp,loyalty:g.loyalty,
                gear:g.kit61,crews:g.crews,task:g.crewMission,target:g.target,screen:state.panel,
                choices:g.crewChoice,x:g.x,z:g.z,drive:g.drive}}""")
        print(action,a['money'],a['screen'],a['target'],a['crews'],flush=True)
        a['action']=action;report['events'].append(a);save()
        assert not errors,errors
        return a
    def click(id):
        panel.locator('[data-do="'+id+'"]').last.click(timeout=25000)
        return snap(id)
    def race():
        # Sole race setup. The original Tracker drives between all three gates.
        # No position writes, steering state writes or task mutation after entry.
        p.evaluate("""()=>{const {g,state}=__qa
            Object.assign(g.car,{x:-32,z:16.72,yaw:-Math.PI/2})
            Object.assign(g,{x:-32,z:18.85,yaw:-Math.PI/2})
            state.world.resetFleet()
        }""")
        p.wait_for_timeout(950)
        p.keyboard.press('KeyQ')
        p.wait_for_function('()=>__qa.g.drive||!!__qa.state.panel',timeout=18000)
        if p.evaluate("__qa.state.panel==='choices'"):
            i=p.evaluate("__qa.state.options.findIndex(o=>o.id==='car')")
            assert i>=0
            click('choose:'+str(i))
        p.wait_for_function('()=>__qa.g.drive',timeout=14000)
        p.evaluate("""()=>{
          const {g,state}=__qa
          const keys=new Set()
          const press=(code,on)=>{
             if(on===keys.has(code))return
             if(on)keys.add(code);else keys.delete(code)
             document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}))
          }
          const path=[[-89,16.72],[-97.22,25],[-97.22,95],[-89,103.18],[-54,103.18],
                     [-46.73,95],[-46.73,67],[-43,61.38],[-30,61.30],[-11,61.37],[1,61.43],[30,61.47]]
          let i=0,prev=0,stalled=0,reverseTo=0,bypassTo=0,side=1
          window.pilot61={trace:[]}
          const timer=setInterval(()=>{
             const {x,z,yaw}=g.car,v=state.playerSpeed
             if(performance.now()-prev>750){
               pilot61.trace.push({x,z,yaw,i,v,step:g.crewMission?.step,event:g.incident?.event})
               prev=performance.now()
             }
             if(g.crewMission?.step===3||g.incident||pilot61.trace.length>115||!g.drive){
                clearInterval(timer);for(const key of keys)press(key,false)
                press('Space',true);pilot61.done=true;return
             }
             let [tx,tz]=path[i],d=Math.hypot(tx-x,tz-z)
             if(d<3.5&&i<path.length-1){[tx,tz]=path[++i];d=Math.hypot(tx-x,tz-z)}
             const now=performance.now()
             if(v<.27&&v>-.3&&keys.has('KeyW'))stalled=stalled||now
             else stalled=0
             if(stalled&&now-stalled>1600){
                stalled=0;reverseTo=now+1600;bypassTo=now+3880
                side=z>60?-1:1
             }
             if(reverseTo>now){
                press('KeyA',false);press('KeyD',false);press('KeyW',false)
                press('Space',false);press('KeyS',true)
                return
             }
             press('KeyS',false)
             if(bypassTo>now){
                tx=x+Math.sin(yaw)*6+Math.cos(yaw)*side*1.5
                tz=z-Math.cos(yaw)*6+Math.sin(yaw)*side*1.5
             }
             const a=Math.atan2(tx-x,z-tz)-yaw,delta=Math.atan2(Math.sin(a),Math.cos(a))
             const desired=d<9||Math.abs(delta)>.42?4.2:d<15?6:7.4
             const amount=Math.min(.3,Math.max(.04,Math.abs(delta)*.62))
             const margin=state.world.steeringTest().steer
             const turn=delta-margin*Math.max(0,v)*.06
             press('KeyA',turn< -amount);press('KeyD',turn>amount)
             press('KeyW',v<desired);press('Space',v>desired+1)
          },36)
        }""")
        p.wait_for_function('()=>pilot61.done',timeout=185000)
        report['race']=p.evaluate("()=>pilot61.trace")
        save()
        assert p.evaluate('__qa.g.crewMission.step===3'),report['race'][-1]
        p.wait_for_function('()=>Math.abs(__qa.state.playerSpeed)<.5',timeout=8000)
        p.keyboard.up('Space')
        p.keyboard.press('KeyE')
        p.wait_for_function("()=>!__qa.g.drive",timeout=10000)
    try:
        start('new')
        shared=os.getenv('CREW_CHOICE','share')=='share'
        report['branch']='share' if shared else 'keep'
        for index,(base,path,award,cash) in enumerate([
            ('tide',['outlook','stand'],1,420),('tide',['post','beach','arc'],4,780),
            ('arc',[],2,560),('arc',['cafe','tide','post'],5,920)]):
            group=index//2
            a=visit(base)
            assert a['screen']=='crew'+str(group)
            b=click('town:join'+str(group))
            assert b['task']==dict(i=group,j=index%2,step=0)
            for j,dest in enumerate(path):
                assert b['target']==dest
                assert visit(dest)['screen']=='crewStep'
                b=click('town:next')
                assert b['task']['step']==j+1
            if index==2:race()
            prev=snap('before-reward')
            c=visit(base)
            if index%2:
                assert c['screen']=='crewChoice'
                c=click('town:'+report['branch'])
                if not shared:cash+=270
            assert c['screen']=='crewReward' and c['crews'][group]==index%2+1
            expected=40 if index%2 else 25
            assert c['xp']==prev['xp']+expected,(prev,c)
            assert 'Опыт +'+str(expected) in panel.inner_text()
            assert c['money']==a['money']+cash and c['loyalty'][group]>a['loyalty'][group]
            assert c['gear']['stock'][str(award)]['source']==['Прилив','Красная дуга'][group]
            assert c['rep']==a['rep']+(4 if index%2==0 else 9 if shared else -5)
            p.screenshot(path=str(out/('reward-'+str(award)+'.png')),timeout=75000)
            before=click('close')
        start('continue')
        after=snap('continue')
        for k in ('money','gear','crews','choices','rep','loyalty','xp'):
            assert before[k]==after[k],k
        earned(p,out,11,15)
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:420]
        report['panel']=panel.inner_text(timeout=4000)[:250]
        if p.evaluate('!!window.__qa?.g?.life60'):snap('failure')
        p.screenshot(path=str(out/'crew-failure.png'),timeout=80000)
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(viewport=dict(width=840,height=520)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
