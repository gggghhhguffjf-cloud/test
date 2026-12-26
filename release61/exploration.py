"""Replay the archive and north park through the real UI. The harness only sets each scene's starting position."""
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
            'scope':'Only the four clue locations and park entrance are seeded. Walking inside the park uses WASD.'}
    def save():
        (out/'exploration.json').write_text(json.dumps(report,indent=2,ensure_ascii=False))
    def start(action):
        p.goto(url,timeout=60000)
        assert p.evaluate('window.__aysuRevision')==report['revision']
        p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})")
        p.locator('[data-do="'+action+'"]').first.click(timeout=15000)
        p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
        assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
    panel=p.locator('#panel')
    positions={'history':(5.08,1.29),'poster':(-25.7,2.03),'postcard':(11.12,-12.72),
               'album':(-12.2,36.72),'northPark':(-49,193)}
    def snap(action):
        a=p.evaluate("""()=>{const {g,state}=__qa,d=g.life60
          return {x:g.x,z:g.z,album:g.album,end:g.archiveEnd,camera:g.bag.camera||0,rep:g.reputation,
             money:g.money,xp:(d.level-1)*100+d.xp,known:Object.keys(d.discovered).length,
             point:g.northWalk?.i??null,walks:g.northWalks,record:g.parkBest61,screen:state.panel}}""")
        print(action,a['screen'],a['xp'],a['end'],a['point'],a['walks'],flush=True)
        a['action']=action;report['events'].append(a);save()
        assert not errors,errors
        return a
    def click(action):
        panel.locator('[data-do="'+action+'"]').last.click(timeout=25000)
        return snap(action)
    def visit(key):
        p.evaluate("""([x,z])=>{const {g,state}=__qa
           if(state.panel||g.drive)throw Error('Busy')
           for(let r=.54;r<=1.4;r+=.18)for(let i=0;i<24;i++){
             const a=x+r*Math.cos(i*Math.PI/12),b=z+r*Math.sin(i*Math.PI/12)
             if(state.world.collisionTest(a,b,.32))continue
             Object.assign(g,{x:a,z:b,yaw:0,tilt:.13})
             state.world.walker.reset()
             return
           }
           throw Error('No approach '+[x,z])
        }""",positions[key])
        p.wait_for_timeout(850)
        assert not p.evaluate("()=>__qa.state.world.collisionTest(__qa.g.x,__qa.g.z,.232)"),key
        p.keyboard.press('KeyQ')
        p.wait_for_function('()=>!!__qa.state.panel',timeout=22000)
        if p.evaluate("__qa.state.panel==='choices'"):
            i=p.evaluate("key=>__qa.state.options.findIndex(o=>o.id===key)",key)
            assert i>=0,key
            click('choose:'+str(i))
        return snap('visit-'+key)
    def walk():
        # The test pilot reads the same obstacles as a walker. Plan waypoints
        # on a .72 m grid and only send ordinary key presses to the game.
        result=p.evaluate("""()=>new Promise(ok=>{
          const {g,state}=__qa,held=new Set(),trace=[]
          const marks=[[-75,193],[-49,178],[-49,209],[-23,193],[-49,193]]
          const started=performance.now()
          let last=0,course=[],step=-1,lastUpdate=0,via=false,anchor=null,waiting=0
          function plan(tx,tz,radius=.52){
            const open=[{x:g.x,z:g.z,path:[]}],seen=new Set()
            for(let i=0;i<open.length&&i<12000;i++){
              const {x,z,path}=open[i]
              if(Math.hypot(x-tx,z-tz)<.87)return path.concat([[tx,tz]])
              for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
                const l=x+a*.72,r=z+b*.72
                const key=(Math.round((l+50)/.72)*1000+Math.round((r-194)/.72))
                if(seen.has(key)||l< -80||l> -18||r<172||r>216)continue
                if(state.world.collisionTest(l,r,radius)||state.world.collisionTest((l+x)*.5,(r+z)*.5,Math.min(radius,.45)))continue
                seen.add(key);open.push({x:l,z:r,path:path.concat([[l,r]])})
              }
            }
            // A pedestrian can occupy a grid cell, including the finish.
            // Record the blockage and replan at pedestrian clearance before
            // waiting. Never move the avatar or alter collision flags.
            trace.push({t:performance.now()-started,x:g.x,z:g.z,i:step,radius,
              target:[tx,tz],reason:'no route',occupied:state.world.collisionTest(tx,tz,radius),
              nearby:state.citizens.filter(p=>p.a.root.visible&&Math.min(
               Math.hypot(g.x-p.x,g.z-p.z),Math.hypot(tx-p.x,tz-p.z))<3)
               .map(p=>[p.x,p.z])})
            if(radius>.31)return plan(tx,tz,.31)
            return null
          }
          function input(code,on){
            if(held.has(code)===on)return
            if(on)held.add(code);else held.delete(code)
            document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}))
          }
          function end(error){
            clearInterval(timer)
            for(const key of held)input(key,false)
            ok({error,trace,seconds:(performance.now()-started)/1000})
          }
          const timer=setInterval(()=>{
            try{
              const now=performance.now(),i=g.northWalk?.i
              if(step!==i||now-last>800){
                trace.push({t:now-started,x:g.x,z:g.z,i,held:[...held],yaw:g.yaw,waypoint:course[0]});last=now
                // The game clears held input when an offer or a phone call ends.
                for(const k of held)input(k,false)
              }
              if(i==null)return end(g.northWalks>0?'':'Cancelled')
              if(now-started>148000||state.panel)return end('Interrupted near '+[g.x,g.z,state.panel])
              const detour=i===2&&g.z<195
              const stalled=anchor&&now-anchor.t>1450&&Math.hypot(g.x-anchor.x,g.z-anchor.z)<.22
              if(!anchor||now-anchor.t>1450)anchor={x:g.x,z:g.z,t:now}
              if(waiting&&now-lastUpdate<475)return
              if(waiting||stalled||i!==step||now-lastUpdate>4200||via!==detour){
                via=detour
                course=plan(...(detour?[-46.5,196]:marks[i]));step=i;lastUpdate=now
                if(!course){
                  course=[]
                  for(const key of held)input(key,false)
                  if(!waiting)waiting=now
                  if(now-waiting>8500)throw Error('Persistent obstruction '+[g.x,g.z]+' to '+marks[i])
                  return
                }
                waiting=0
              }
              const s=state.world.walker.state
              const x=g.x+s.vx*.1,z=g.z+s.vz*.1
              while(course.length>1&&Math.hypot(x-course[0][0],z-course[0][1])<.85)course.shift()
              const dx=course[0][0]-x,dz=course[0][1]-z
              const a=Math.cos(g.yaw),b=Math.sin(g.yaw),side=dx*a+dz*b,forward=dx*b-dz*a
              input('KeyD',side>.23);input('KeyA',side<-.23)
              input('KeyW',forward>.23);input('KeyS',forward<-.23)
            }catch(err){end(err.message)}
          },50)
        })""")
        report['walking']=result;save()
        assert not result['error'],result['error']
        assert set(range(5))<={e.get('i') for e in result['trace']}
    try:
        start('new')
        branch=os.getenv('ARCHIVE_CHOICE','public')
        assert branch in ('family','public')
        report['branch']=branch
        for i,key in enumerate(['history','history','poster','postcard']):
            a=snap('before-'+key)
            b=visit(key)
            assert b['screen']=='local' and key in b['album']
            assert b['xp']-a['xp']==(0 if i==1 else 9)+20*(b['known']-a['known'])
            click('close')
        a=visit('album')
        assert a['screen']=='archive' and len(a['album'])==3
        p.screenshot(path=str(out/'archive.png'),timeout=75000)
        b=click('local:'+branch)
        assert b['end']==branch and b['xp']==a['xp']+40
        assert b['rep']==a['rep']+(10 if branch=='public' else 0)
        if branch=='family':assert b['camera']==1
        a=visit('album')
        assert not panel.locator('[data-do="local:public"],[data-do="local:family"]').count()
        click('close')
        visit('northPark')
        assert click('local:northWalk')['point']==0
        p.keyboard.press('KeyQ')
        p.wait_for_function('()=>!!__qa.state.panel',timeout=16000)
        if p.evaluate("__qa.state.panel==='choices'"):
            i=p.evaluate("__qa.state.options.findIndex(o=>o.id==='northPark')")
            click('choose:'+str(i))
        assert click('local:northCancel')['point'] is None
        visit('northPark')
        a=click('local:northWalk')
        walk()
        b=snap('finish')
        assert b['record']>0
        assert b['walks']==1 and b['xp']-a['xp']==10+20*(b['known']-a['known'])
        p.screenshot(path=str(out/'park.png'),timeout=75000)
        start('continue')
        c=snap('restore')
        for key in ['walks','point','record','xp','camera','album','end','rep','money']:assert c[key]==b[key],key
        earned(p,out,15,17)
        report['restored']=True
    except Exception as exc:
        report['failure']=str(exc)[:420]
        report['panel']=panel.inner_text(timeout=4000)[:250]
        if p.evaluate('!!window.__qa?.g?.life60'):snap('failure')
        p.screenshot(path=str(out/'exploration-failure.png'),timeout=80000)
        raise
    finally:save()

with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:run(b.new_page(viewport=dict(width=840,height=520)),'http://127.0.0.1:'+str(server.server_port))
    finally:b.close();server.shutdown()
