"""Actual RAF and keyboard road crossing, no teleport after one-time scenario setup."""
import functools,http.server,threading,json,time
from pathlib import Path
from proof05 import earned
from playwright.sync_api import sync_playwright
import os
def rig_fixture():
 # Synthetic CI fixture only: no likeness or production character asset.
 import struct,base64
 blob=bytearray();views=[];accessors=[]
 def acc(fmt,vals,kind,count,typ,**extra):
  while len(blob)%4:blob.append(0)
  offset=len(blob);raw=struct.pack('<'+fmt,*vals);blob.extend(raw)
  views.append({'buffer':0,'byteOffset':offset,'byteLength':len(raw)})
  accessors.append({'bufferView':len(views)-1,'componentType':kind,'count':count,'type':typ,**extra})
  return len(accessors)-1
 pos=acc('9f',[-.2,0,0,.2,0,0,0,1.7,0],5126,3,'VEC3',min=[-.2,0,0],max=[.2,1.7,0])
 joints=acc('12H',[0,0,0,0,0,0,0,0,1,0,0,0],5123,3,'VEC4')
 weights=acc('12f',[1,0,0,0]*3,5126,3,'VEC4')
 ibm=acc('240f',[1 if i%5==0 else 0 for i in range(16)]*15,5126,15,'MAT4')
 times=acc('2f',[0,1],5126,2,'SCALAR',min=[0],max=[1])
 motion=acc('6f',[0,0,0,0,.15,0],5126,2,'VEC3')
 names=['idle','walk','run','jump','drive','punch','kick','aim','fire','enter','exit']
 nodes=[{'name':'Joint0','children':list(range(1,15))}]+[{'name':'Joint'+str(i)} for i in range(1,15)]+[{'name':'TestMesh','mesh':0,'skin':0}]
 doc={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0,15]}],'nodes':nodes,'skins':[{'joints':list(range(15)),'skeleton':0,'inverseBindMatrices':ibm}],'meshes':[{'primitives':[{'attributes':{'POSITION':pos,'JOINTS_0':joints,'WEIGHTS_0':weights},'material':0}]}],'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':[.2,.5,.7,1]}}],'animations':[{'name':n,'samplers':[{'input':times,'output':motion,'interpolation':'LINEAR'}],'channels':[{'sampler':0,'target':{'node':1,'path':'translation'}}]} for n in names],'bufferViews':views,'accessors':accessors,'buffers':[{'byteLength':len(blob)}]}
 data=json.dumps(doc,separators=(',',':')).encode();data+=b' '*((-len(data))%4);blob+=b'\x00'*((-len(blob))%4)
 glb=struct.pack('<III',0x46546c67,2,12+8+len(data)+8+len(blob))+struct.pack('<II',len(data),0x4e4f534a)+data+struct.pack('<II',len(blob),0x004e4942)+blob
 return base64.b64encode(glb).decode()
root=Path('release').resolve();out=Path(os.getenv('RESULTS_DIR','world61-results'));out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':800,'height':450},accept_downloads=True)
 p.on('console',lambda m: print('BROWSER CONSOLE:',m.text,flush=True) if m.type=='error' else None)
 errors=[];p.on('pageerror',lambda e:(errors.append(e.stack or str(e)),print('BROWSER ERROR:',str(e),flush=True)))
 try:
  p.goto('http://127.0.0.1:'+str(server.server_port)+'/',timeout=60000)
  assert p.evaluate('typeof window.__qa==="object" && typeof window.__aysuGrid61==="object" && typeof window.__aysuWorld61==="object"'),errors
  p.evaluate('()=>Object.assign(__qa.opt,__qa.presets[0],{muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0})')
  p.locator('[data-do=new]').click(timeout=15000)
  p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=240000)
  failure=p.locator('#startupError')
  assert not failure.count(),failure.inner_text() if failure.count() else ''
  assert p.locator('#hud').is_visible(),errors
  assert p.evaluate('typeof __aysuWorld61Active==="object"')
  p.evaluate("""()=>{const {g,state}=__qa;g.drive=true;g.x=g.car.x=0;g.z=g.car.z=1090;g.yaw=g.car.yaw=Math.PI;__aysuRegionActive.update(0,1090,1);__aysuWorld61Active.update(.2,0);state.world.resetFleet()}""")
  p.keyboard.press('F3');p.keyboard.down('KeyW')
  start=time.monotonic();records=[]
  while time.monotonic()-start<180:
   p.wait_for_timeout(2000)
   row=p.evaluate("""()=>({x:__qa.g.x,z:__qa.g.z,drive:__qa.g.drive,stats:{...__aysuWorld61Active.stats},oldLoaded:__aysuRegionActive.stats.loaded,render:__qa.state.world.renderStats()})""")
   row['elapsed']=round(time.monotonic()-start,2);records.append(row);print('DRIVE61:',json.dumps(row),flush=True)
   assert not errors,errors
   if row['z']>1130:break
  p.keyboard.up('KeyW')
  assert records[-1]['z']>1112,records[-1]
  assert records[-1]['stats']['loaded']<=9,records[-1]
  assert p.evaluate('__qa.state.world.collisionTest(0,1125,.98,true)')==False
  assert p.evaluate('typeof __aysuGrid61.route({x:-600,z:-1888},{x:-600,z:7108}).length')=='number'
  with p.expect_download() as dl:p.get_by_text('Экспорт JSON',exact=True).click()
  dl.value.save_as(out/'f3.json')
  p.keyboard.press('F3')
  p.screenshot(path=str(out/'road.png'))
  # Separate walk-in purchase scenario; not part of driving distance.
  v=p.evaluate('()=>__aysuGrid61.layouts.flatMap(c=>c.venues).find(v=>v.kind==="grocery")')
  p.evaluate('v=>{const {g,state}=__qa;g.drive=false;g.x=v.x;g.z=v.z-8;g.yaw=Math.PI;state.world.walker.reset();}',v)
  p.wait_for_timeout(2500)
  assert p.evaluate('v=>!__qa.state.world.collisionTest(v.x,v.z-v.d/2,.3,false)',v)
  # Use a short independent interaction setup at the physical counter.
  p.evaluate('v=>{__qa.g.x=v.x;__qa.g.z=v.z+2.1}',v)
  before=p.evaluate('()=>({money:__qa.g.money,apple:__qa.g.bag?.apple||0})')
  p.keyboard.press('KeyE');p.wait_for_timeout(1000)
  after=p.evaluate('()=>({money:__qa.g.money,apple:__qa.g.bag?.apple||0})')
  assert before['money']-after['money']==8 and after['apple']==before['apple']+1,(before,after)
  p.screenshot(path=str(out/'shop.png'))
  print('SHOP61:',json.dumps({'venue':v['name'],'before':before,'after':after}),flush=True)
  # Exercise the actual map and input bindings, including the non-POI path.
  p.keyboard.press('KeyM')
  c=p.locator('#map');c.wait_for(state='visible',timeout=10000)
  p.get_by_role('button',name='Весь мир',exact=True).click()
  assert c.evaluate('c=>c.regionOverview && c.mapTransform.k<.08')
  p.locator('.mapbar61 select').select_option('area')
  assert c.evaluate('c=>c.pins.length')>=23
  c.screenshot(path=str(out/'map.png'))
  p.get_by_role('button',name='Увеличить',exact=True).click()
  assert c.evaluate('c=>c.mapTransform.k>.1')
  rect=c.bounding_box()
  c.click(position={'x':rect['width']*.42,'y':rect['height']*.48})
  pin=p.evaluate('()=>__qa.g.pin61')
  assert pin and p.evaluate("()=>__qa.g.target==='pin61'"),pin
  (out/'navigation.json').write_text(json.dumps({'pin':pin,'visibility':p.evaluate('()=>__aysuVisibility61')},indent=2))
  # Independent scenarios at a scheduled stop, then keyboard/touch and normal RAF only.
  journeys=[]
  for i in [0,1]:
   entry=p.evaluate("""i=>{
      const g=__qa.g,grid=__aysuGrid61,l=grid.transitLines[i]
      g.drive=false;g.services61[i]=grid.serviceState(l);g.x=65;g.z=l.z+12.7;g.yaw=0;g.tilt=.19
      __qa.state.world.walker.reset()
      return {x:g.x,z:g.z,money:g.money,price:l.price}
    }""",i)
   p.wait_for_function("i=>__aysuTransit61.models[i].visible&&__qa.g.services61[i].door>.7",arg=i,timeout=12000)
   p.wait_for_timeout(1250)
   p.screenshot(path=str(out/('stop-%d.png'%i)))
   if not i:p.keyboard.press('KeyE')
   else:p.locator('#hud button').filter(has_text='сесть за').first.click(timeout=5000)
   assert p.evaluate("i=>__qa.g.passenger61===i",i),p.evaluate("()=>__qa.g.services61")
   p.wait_for_function("i=>__qa.g.services61[i].x>80",arg=i,timeout=40000)
   p.screenshot(path=str(out/('ride-%d.png'%i)))
   p.keyboard.press('KeyE')
   p.wait_for_function("()=>__qa.g.passenger61===undefined",timeout=65000)
   exit=p.evaluate("()=>({x:__qa.g.x,z:__qa.g.z,money:__qa.g.money})")
   assert exit['x']>entry['x']+140 and abs(exit['z']-entry['z'])<.5
   assert entry['money']-exit['money']==entry['price']
   journeys.append({'lineIndex':i,'from':entry,'to':exit})
   (out/'rides.json').write_text(json.dumps(journeys,indent=2))
   print('PASSENGER',journeys[-1],flush=True)
  assert not errors,errors
  # Calls leave movement available. Replay the exact pause which interrupted the long run.
  p.evaluate("""()=>{const g=__qa.g;g.x=2;g.z=9;g.yaw=0;__qa.state.world.walker.reset();__aysuLife50.call()}""")
  p.keyboard.down('KeyW')
  p.wait_for_function("()=>Math.hypot(__qa.g.x-2,__qa.g.z-9)>.5",timeout=6500)
  p.keyboard.up('KeyW')
  p.locator('#life50').get_by_text('Ответить',exact=True).click()
  p.locator('#life50').get_by_text('Пообещать перезвонить',exact=True).click()
  assert p.evaluate("()=>__aysuLife50.data().callLog.at(-1).action==='перезвоню' && !__qa.state.panel")
  p.evaluate("()=>Object.assign(__qa.g,{social:1,mood:2,alone:300,low:0})")
  p.locator('#panel [data-do="support"]').click(timeout=16000)
  p.locator('#panel [data-do="helpEnd"]').click(timeout=16000)
  p.wait_for_function('()=>!__qa.state.panel && __qa.g.low===0',timeout=15000)
  print('CALL61 and crisis support passed',flush=True)
  # Keep money, items and ownership isolated. Only the incident is seeded.
  p.evaluate("""()=>{const g=__qa.g;g.x=13.2;g.z=29.95;g.yaw=0;g.bag.parcel=1;g.money=5;__qa.state.world.walker.reset()}""")
  p.wait_for_timeout(1400)
  assert p.evaluate("()=>__aysuPlaces60Active.canUse('home-safe') && !__qa.state.world.collisionTest(13.2,29.95,.28)")
  p.keyboard.press('KeyE')
  vault=p.locator('#life50')
  vault.get_by_text('Оставить · Вода',exact=False).click(timeout=5000)
  vault.get_by_text('Закрыть',exact=True).click()
  p.screenshot(path=str(out/'home.png'))
  p.evaluate("""()=>{const {g,state}=__qa;g.incident={cost:200,events:['Проверка штрафа'],caller:'Город',activeRemaining:180};state.world.police.resolve(false)}""")
  inventory=p.evaluate("""()=>{const g=__qa.g;return {bag:g.bag,vault:g.vault61,receipt:g.lastArrest61,money:g.money,saved:JSON.parse(localStorage.getItem('aysu61-test:save')).vault61}}""")
  assert inventory['money']==0 and inventory['vault']['water']==1 and inventory['vault']['parcel']==1 and inventory['saved']==inventory['vault'] and not inventory['bag'],inventory
  p.locator('#panel [data-do="close"]').last.click()
  p.keyboard.press('KeyE')
  p.wait_for_function("()=>!document.pointerLockElement && !!document.querySelector('#life50')",timeout=5000)
  vault.get_by_text('Взять · Посылка',exact=False).click(timeout=14000)
  vault.get_by_text('Закрыть',exact=True).click()
  assert p.evaluate("()=>__qa.g.bag.parcel===1&&!__qa.g.vault61.parcel")
  (out/'arrest.json').write_text(json.dumps(inventory,indent=2))
  # Independent station checks. Keyboard interaction and real menu selections,
  # not a claim of walking the route between the four stations.
  def desk(key,x,z,action):
    p.evaluate("""([x,z])=>{const {g,state}=__qa;g.x=x;g.z=z;g.yaw=Math.PI;state.world.walker.reset()}""",[x,z])
    p.wait_for_function("k=>__aysuPlaces60Active.canUse(k)",arg=key,timeout=8000)
    p.keyboard.press('KeyE')
    button=vault.get_by_text(action,exact=True)
    button.wait_for(timeout=12000)
    if key in ('office-client','office-printer'):p.screenshot(path=str(out/(key+'.png')),timeout=60000)
    button.click(timeout=16000)
  desk('office-calendar',-31.6,695.4,'График с 09:00 со следующего дня')
  vault.get_by_text('Закрыть',exact=True).click()
  pay0=p.evaluate('__qa.g.money')
  desk('office-boss',-24,702.45,'Взять дело «Чужая накладная»')
  desk('office-client',-22.78,695.38,'Приостановить оплату до сверки')
  desk('office-printer',-34.5,703.77,'Выделить №43 и исправить счёт на 46')
  desk('office-boss',-24,702.45,'Показать сверку и потребовать премию')
  vault.get_by_text('Закрыть',exact=True).click()
  career=p.evaluate("""()=>({money:__qa.g.money,record:__qa.g.life60.career61,client:__qa.g.life60.relations.Зарина})""")
  assert career['record']['stage']==4 and career['record']['next']==1 and career['money']==pay0+110 and career['client']['trust']==7,career
  (out/'career.json').write_text(json.dumps(career,ensure_ascii=False,indent=2))
  earned(p,out,21,22)
  print('CAREER61 calendar and invoice passed',flush=True)
  # Actual GLTFLoader, WebGL compilation, attached skinned mesh and advancing mixer.
  rig=p.evaluate("""async encoded=>{const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));return await __aysuCharacter61Active.load(bytes.buffer)}""",rig_fixture())
  assert rig['bones']>=15 and rig['skins']>=1 and 'walk' in rig['clips'],rig
  p.wait_for_timeout(1000)
  status=p.evaluate('()=>__aysuCharacter61Active.status()')
  assert status['active'] and status['animationTime']>0,status
  p.screenshot(path=str(out/'rig-fixture.png'))
  p.evaluate('()=>__aysuCharacter61Active.restore()')
  assert not p.evaluate('()=>__aysuCharacter61Active.status().active')
  (out/'rig-runtime.json').write_text(json.dumps({'fixture':'synthetic CI rig, NOT Otabek','loaded':rig,'runtime':status,'restored':True},indent=2))
  assert not errors,errors
  (out/'drive.json').write_text(json.dumps(records,indent=2))
  print('DRIVE61 FINAL:',json.dumps({'distance':records[-1]['z']-1090,'seconds':records[-1]['elapsed'],'stats':records[-1]['stats'],'pageErrors':errors}),flush=True)
 finally:b.close();server.shutdown()
