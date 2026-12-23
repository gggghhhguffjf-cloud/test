"""Test the two halls through E and touch. Prior objectives are a labelled save fixture.
The other seven browser scenarios validate those 22 flags independently."""
import os,json,threading,http.server,functools
from pathlib import Path
from proof05 import earned
from playwright.sync_api import sync_playwright
root=Path(os.getenv('GAME_ROOT','release')).resolve()
out=Path(os.getenv('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
def run(p,url):
 report={'revision':(root/'build-revision.txt').read_text().strip(),'errors':[],'path':[]}
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 def start(action):
    p.goto(url,timeout=80000)
    p.evaluate("Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:78,shadows:0,water:0,effects:0,aa:true,traffic:1,crowd:1,rain:0})")
    p.locator('[data-do="'+action+'"]').first.click()
    p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=280000)
    assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
 def position(x,z):
    p.evaluate("""([x,z])=>{
      const {g,state}=__qa
      Object.assign(g,{x,z,yaw:Math.PI,tilt:.13})
      state.world.walker.reset()
    }""",[x,z])
    p.wait_for_timeout(550)
    assert not p.evaluate('()=>__qa.state.world.collisionTest(__qa.g.x,__qa.g.z,.235)'),[x,z]
 def snapshot(label):
    row=p.evaluate("""()=>{const g=__qa.g
       return {percent:Lights05.progress(g).percent,money:g.money,ending:g.lights05.ending||null,
         status:g.lights05,room:__aysuPlaces60Active.roomAt(g.x,g.z),z:g.z}
    }""")
    report['path'].append([label,row])
    print(label,row['percent'],row['room'],row['money'],flush=True)
    return row
 def walk(x,room):
    position(x,205.8)
    assert not snapshot('street')['room']
    assert p.evaluate("x=>__qa.state.world.collisionTest(x+3,208.12,.28)",x)
    p.keyboard.down('w')
    try:p.wait_for_function('()=>__qa.g.z>209',timeout=50000)
    finally:p.keyboard.up('w')
    p.wait_for_timeout(800)
    assert snapshot('walk')['room']==room
 def station(key,x,z,touch=False):
    position(x,z)
    p.wait_for_function("k=>__aysuPlaces60Active.canUse(k)",arg=key,timeout=25000)
    if touch:p.locator('#venueAction61').click(timeout=18000)
    else:p.keyboard.press('KeyE')
 def shot(name):
    p.screenshot(path=out/(name+'.png'),timeout=65000)
 def pick(label):
    p.locator('#life50').get_by_text(label,exact=True).click(timeout=22000)
 try:
    start('new')
    assert snapshot('new')['percent']==0
    assert p.evaluate('()=>!Lights05.calls(__qa.g)')
    p.keyboard.press('j')
    p.locator('#panel [data-do="book05"]').click(timeout=30000)
    p.locator('#panel [data-do="target:gallery05"]').last.click(timeout=30000)
    assert p.evaluate("__qa.g.target==='gallery05'")
    walk(23,'gallery05')
    station('project05',18.5,209.61)
    pick('Вернуться в зал')
    assert not snapshot('locked')['ending']
    station('curator05',27.87,209.85)
    pick('До встречи')
    for i in [0,0,0,1,2,2]:station('art05-'+str(i),23+(i-1)*2.7,218.27,i==1)
    picture=snapshot('picture')
    assert picture['percent']==4
    position(23,215)
    p.wait_for_timeout(1600)
    guests="()=>__aysuPlaces60Active.actors.filter(a=>Number.isInteger(a.guest05)&&a.a.root.visible).length"
    assert p.evaluate(guests)==0
    shot('gallery')
    station('art05-2',25.7,218.27)
    assert snapshot('replay')['money']==picture['money']
    walk(55,'studio05')
    station('score05',55,212.31,True)
    p.wait_for_timeout(3600)
    shot('music')
    for i in [1,0,2,1,3]:station('bell05-'+str(i),55+(1.5-i)*2.85,217.37)
    assert snapshot('song')['percent']==8
    earned(p,out,22,24)
    # Isolate the finale on a migrated save. Never use this fixture in a game build.
    p.evaluate("""()=>{
       const g=__qa.g
       Object.assign(g,{met:[true,true,true],quest:[2,2,2],festival:true,done:[1,1,1,1,1,1],
          crews:[2,2],archiveEnd:'public',northWalks:1,pub61:{cupWins:1}})
       g.life60.shifts=1;g.life60.career61={stage:4}
    }""")
    assert snapshot('prior-22-fixture')['percent']==96
    station('project05',18.5,209.61)
    pick('Весь город · репутация +12')
    assert snapshot('opening')['percent']==100
    p.wait_for_function("()=>__aysuPlaces60Active.actors.filter(a=>Number.isInteger(a.guest05)&&a.a.root.visible).length===5",timeout=18000)
    shot('finale')
    pick('Остаться в Айсу')
    p.keyboard.press('j')
    p.locator('#panel [data-do="book05"]').click(timeout=20000)
    p.locator('.lightBook').get_by_text('100%').wait_for(timeout=15000)
    shot('book')
    start('continue')
    last=snapshot('continued')
    assert last['percent']==100 and last['ending']=='city'
    earned(p,out,24,25)
    assert not report['errors'],report['errors']
 except Exception as e:
    report['error']=str(e)[:350]
    shot('lights-error')
    raise
 finally:(out/'lights.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
with http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 try:run(b.new_page(viewport=dict(width=900,height=554)),'http://127.0.0.1:'+str(server.server_port))
 finally:b.close();server.shutdown()
