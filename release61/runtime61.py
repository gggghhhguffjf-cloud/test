"""Install world simulation in the existing 6.0 renderer. Fail on base drift."""
from pathlib import Path
p=Path('release/game.js')
s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:130],s.count(a))
 s=s.replace(a,b)
def span(a,b,v):
 i=s.index(a)
 sub(s[i:s.index(b,i)],v)
span('function frame(t) {','    hud += dt;',"""let nextFrame61=0,frameWasActive61=false;
function playing61(){return base_1.state.mode==='play'&&!base_1.state.panel&&!document.hidden}
function suspend61(){
    frameWasActive61=false;nextFrame61=0;
    base_1.state.world?.present08.reset();
    globalThis.__aysuPlaces60Active?.bulletin61?.stop()
    base_1.state.world?.resetClock61();
    globalThis.__aysuPerf.reset();
}
document.addEventListener('visibilitychange',suspend61);
window.addEventListener('pagehide',suspend61);
// The fallback timer keeps movement responsive during capped or GPU-bound RAF.
setInterval(()=>{if(playing61()&&performance.now()-last>22)base_1.state.world?.pump61();
                 else if(!playing61()&&frameWasActive61)suspend61()},16);
function frame(t) {
    requestAnimationFrame(frame);
    if(!playing61()){
        if(frameWasActive61)suspend61();
        (0,input_1.clearPad)();
        return;
    }
    const fps=[0,30,45,60,90,120][base_1.opt.frameCap]||0;
    if(fps&&t<nextFrame61-.3)return;
    if(!base_1.state.world.present08.ready(t)){
        gamepadInput()
        return
    }
    nextFrame61=fps?Math.max(t,nextFrame61)+1000/fps-Math.min(1000/fps,Math.max(0,t-nextFrame61)):0;
    if(fps&&nextFrame61<=t+.1)nextFrame61=t+1000/fps;
    const realDelta=frameWasActive61?Math.max(0,(t-last)/1000):0;
    last=t;frameWasActive61=true;
    globalThis.__aysuPerf.begin(t);
    try{
        gamepadInput();
        if(!playing61())return;
        base_1.state.world.pump61();
        if(!playing61())return;
        const dt=base_1.state.world.tick(realDelta);
        base_1.state.world.present08.submit(t,realDelta*1000);
        if(!playing61())return;
        (0,story_1.advance)(dt*.68);
        (0,story_1.updateActivity)(dt);
""")
sub('        (0, base_1.save)();\n    }\n}\nglobalThis.__aysuLife50',"""        (0, base_1.save)();
    }
    globalThis.__aysuPerf.mark('hud');
    }finally{globalThis.__aysuPerf.end()}
}
globalThis.__aysuLife50""")
sub('    let movementDebtPerf=0;',Path('release61/simulation.js').read_text()+Path('release61/pace/fence.js').read_text())
span('        t += dt;\n        crashPhysics.step(dt);','        parcel.visible =',"""        const timing61=clock61.stats(),view61=pose61()
        const real61=dt
        dt=(timing61.steps-presented61)*timing61.step
        presented61=timing61.steps
        globalThis.__aysuMovementStats={...timing61,elapsed:real61,active:timing61.elapsed,steps:pumped61,totalSteps:timing61.steps,simulated:dt,totalSimulated:timing61.simulated,speed,cpuMs:pumpCost61}
        pumped61=pumpCost61=0
        perf.mark('physics')
""")
sub('        world61.update(dt,t);','        world61.present(dt,t);')
sub('        perf.renderEnd(renderer);perf.mark("render");','        perf.renderEnd(renderer);perf.mark("render");return dt;')
sub('        tick,\n        lockLook,','        tick, pump61, resetClock61, present08:presentation08(renderer.getContext()),\n        lockLook,')
sub('            places60.reset();','            resetClock61();places60.reset();')
sub('        resetFleet() {','        resetFleet() {\n            resetClock61();')
sub('player.root.position.set(base_2.g.x, 0.027 + walkState.height, base_2.g.z);','player.root.position.set(view61.x,0.027+walkState.height,view61.z);')
sub('player.root.rotation.y = Math.PI - base_2.g.angle;', 'player.root.rotation.y=Math.PI-view61.yaw;')
sub('car.position.set(base_2.g.car.x, 0.01, base_2.g.car.z);\n        car.rotation.y = Math.PI - base_2.g.car.yaw;',"""const pose=base_2.g.drive?view61:base_2.g.car;
        car.position.set(pose.x,.01,pose.z);
        car.rotation.y=Math.PI-pose.yaw;""")
sub('csh.position.set(base_2.g.car.x, 0.069, base_2.g.car.z);','csh.position.set(pose.x,0.069,pose.z);')
sub('target.set(base_2.g.x, height, base_2.g.z);','target.set(view61.x,height,view61.z);')
sub('cam.position.set(base_2.g.x - radius * sy','cam.position.set(view61.x - radius * sy')
sub('base_2.g.z + radius * cy','view61.z + radius * cy')
sub("    c.expiresAt=Date.now()+180000;","    c.activeRemaining=180;__aysuFixed61.remaining(c,0);")
sub("if(c){c.expiresAt??=Date.now()+180000;if(Date.now()>=c.expiresAt){escape(c);return;}}","if(c&&c.activeRemaining===0){escape(c);return;}")
sub("c.remaining = c.duration = 5 + c.level * 2;","c.duration=180;")
sub("                c.remaining -= dt;","")
sub("c.remaining=Math.max(0,(c.expiresAt-Date.now())/1000);","")
for name in ['places60','life50']:
 f=p.parent/'assets'/(name+'.js')
 d=f.read_text().replace('g.incident.expiresAt>Date.now()','g.incident.activeRemaining>0').replace('c.expiresAt>now','c.activeRemaining>0').replace('(c.expiresAt-now)/1000','c.activeRemaining')
 d=d.replace('(g.incident.expiresAt-Date.now())','(g.incident.activeRemaining*1000)')
 assert 'expiresAt' not in d,name
 f.write_text(d)
sub("    dynamicResolution: false,","    frameCap:0,dynamicResolution: false,")
sub("['Низкое', 'Среднее', 'Высокое', 'Ультра', 'Экстремальное', 'Вручную']","['Минимальное','Низкое','Среднее','Высокое','Ультра','Пользовательское']")
sub("check('dynamicResolution',","select('frameCap','Лимит FPS',['Без лимита','30','45','60','90','120']) + check('dynamicResolution',")
sub("    base_2.opt.dynamicResolution=true;","")
sub("renderScale + (slowFrames / measuredFrames > .35 ? -.15 : 0)","renderScale + (slowFrames / measuredFrames > .35 ? -.1 : slowFrames===0?.05:0)")
sub("if (dt > 1 / 45)","if(dt > 1/Math.min(45,([60,30,45,60,90,120][base_2.opt.frameCap]||60)*.8))")
# Keep the original save in place. Test migration reads an old local slot once and writes only its own keys.
sub("function read(key) {\n    try {\n        return JSON.parse(localStorage.getItem('aysu2:' + key));", """const savePrefix61=location.hostname==='tihiy-bereg-aysu.onrender.com'?'aysu2:':'aysu61-test:';
function read(key) {
    try {
        return JSON.parse(localStorage.getItem(savePrefix61+key)??localStorage.getItem('aysu2:'+key));""")
sub("localStorage.setItem('aysu2:' + key,","localStorage.setItem(savePrefix61+key,")
sub('    globalThis.__aysuWarm51.world61Passes=await world61.warm(renderer,cam);',"""    globalThis.__aysuWarm51.world61Passes=await world61.warm(renderer,cam,
        (done,total)=>progress(.94+.055*done/total,'Подготовка районов · '+done+' / '+total));""")
for a,b in [('.94','.80'),('.96','.82'),('.98','.84'),('.99, ','.86, '),('.995','.89'),('.997','.94')]:
 s=s.replace('progress('+a+',','progress('+b+',') if not a.endswith(' ') else s.replace('progress('+a,'progress('+b)
p.write_text(s)
f=Path('release/index.html')
f.write_text(f.read_text().replace('<script src="assets/grid61.js','<script src="assets/fixed-clock.js"></script><script src="assets/grid61.js'))
Path('release/assets/fixed-clock.js').write_bytes(Path('release61/fixed-clock.js').read_bytes())


# The factory resolves old keys to locally modelled Chevrolet vehicles.
src=Path('release61')
cars=(src/'cars.js').read_text()
sub("function sedan(color, env, kind = 'sedan', live = false) {","""const mergeGeometries=BufferGeometryUtils_js_1.mergeGeometries;
const coachwork="""+(src/'uz/fleet.json').read_text()+';\n'+cars+"""
function sedan(color,env,kind='sedan',live=false){
    return coach61(color,env,kind,live);""")
span('exports.catalog = [','exports.paints = [',(src/'catalog.js').read_text())
sub("const personal = (0, car_1.sedan)(0x1f384d, env, 'sedan', true);","const personal=(0,car_1.sedan)(0x1f384d,env,'tracker',true);")
span('exports.types = [','exports.colors = [',"""exports.types=['taxi','hatch','van','suv','tracker','pickup','rally','classic','patrol','coupe','luxe','ion','gt','wagon','touring','roadster','sedan'];
exports.typesRu=['такси','хэтчбек','фургон','внедорожник','кроссовер','пикап','ралли','ретроседан','патруль','купе','люкс','мотоцикл','фастбэк','универсал','внедорожник','спортседан','концепт'];
""")
# Preserve the original driver's calibrated arms. Bend the knee/ankle chain instead of hiding the legs.
span('function seatHeight(kind, person) {','function addHat(a) {',"""function seatHeight(kind, person) {
 return ([-.19,-.16,.04,-.01,-.11,-.08,-.18,-.19,-.19,-.24,-.19,-.124,-.24,-.14,-.052,-.22,-.23][kind]??-.11)+[0,.076,-.023,-.079][person]
}
function seated(a,dt,t){
 a.animate(dt,t,0,false,'driver')
}
""")
sub("if (role === 'sit') {","""if(role==='driver'){
                hips.position.y=548
                leg.rotation.x=-1.76;calf.rotation.x=1.03;foot.rotation.x=.53
                torso.rotation.x=.07;arm.rotation.x=-.69;fore.rotation.x=-.86;fore.rotation.z=-s*.14
            }
            else if (role === 'sit') {""")
sub('        for(const limb of player.limbs)limb.leg.visible=!base_1.g.drive;','')
sub("        const car = cars.draw(dt, t);","""        const car = cars.draw(dt, t);
        if(base_2.g.drive){
            const off=player.root.position
            off.x+=view61.x-base_2.g.x;off.z+=view61.z-base_2.g.z
            player.root.rotation.y=Math.PI-view61.yaw
        }""")
sub('        v.damage = 0;', '        v.damage = 0;delete v.check;delete v.untilCheck;')
sub('const repairCost = () => Math.ceil(currentDamage() * 3.5);','const repairCost = () => Math.ceil(currentDamage()*3.5)+(upkeep()?.check?65:0);')
sub('const repair = (0, economy_1.currentDamage)() > 0','const repair = (0, economy_1.repairCost)() > 0')
sub("    if (e.code === 'KeyG')","""    if(e.code==='KeyY'&&!e.repeat&&__aysuVehicle61.restart(base_1.g,base_1.state.playerSpeed,base_1.toast))base_1.save()
    if (e.code === 'KeyG')""")
sub("            ' <small>км/ч</small><small class=\u0022durability ' +","""            ' <small>км/ч</small>' + (base_2.g.activeModel===4&&!base_2.g.car.stolen&&base_2.g.vehicles[4]?.check?'<small style="color:#ffbd4a">CHECK · Y</small>':'')+'<small class="durability ' +""")
# Continuous rolling and aerodynamic resistance, calibrated thrust at the declared top speed.
sub('const rolling = .26 + Math.abs(v.speed) * .023 + v.speed * v.speed * .005;',"""const rolling=.19+Math.abs(v.speed)*.009+v.speed*v.speed*.00047;""")
sub('Math.max(.14, 1 - Math.abs(v.speed) / (model.top * wear + 1))','Math.max(.17,1-(Math.abs(v.speed)/(model.top*wear+1))**2)')
sub('            speed = dynamics.speed;',"""            const limit=__aysuVehicle61.tracker(base_2.g,dt,speed,base_2.toast)
            speed=dynamics.speed=Math.max(-limit,Math.min(limit,dynamics.speed));""")
sub("            car.rotation.x += bodyPitch;\n            car.rotation.z += bodyRoll;","")
sub("        lastSpeed = speed;","""        __aysuVehicle61.contact(car,dt,base_2.g.drive?dynamics.accel:0,dynamics.yawRate*speed,(0,economy_1.currentDamage)())
        if(base_2.g.drive)player.root.position.y+=car.position.y
        lastSpeed = speed;""")
sub("wheel.userData.spin||0)+(speed*dt)/.346","wheel.userData.spin||0)+(speed*dt)/(wheel.userData.radius||.346)")
sub('progress(++loaded / (pics.length + 1)','progress(.8 * ++loaded / (pics.length + 1)')
sub('        perf.renderStart(renderer);',"""        if(perf.countMaterials()) {
            const set=new Set();
            scene.traverse(o=>{if(o.material)Array.isArray(o.material)?o.material.forEach(m=>set.add(m)):set.add(o.material)})
            perf.setMaterials(set.size)
        }
        perf.renderStart(renderer);""")
p.write_text(s)
f=p.parent/'index.html'
f.write_text(f.read_text().replace('<script src="assets/fixed-clock.js','<script src="assets/vehicle61.js"></script><script src="assets/fixed-clock.js'))
(p.parent/'assets/vehicle61.js').write_bytes((src/'vehicle.js').read_bytes())
f=p.parent/'licenses.txt'
f.write_text(f.read_text()+'\n'+(src/'car-license.txt').read_text())


# Full geometry for area traffic, four material classes and independently spinning axles.
sub('exports.traffic = traffic;',"""exports.traffic = traffic;
exports.roadCar61=function(template,env){
 const wheels=template.children.filter(o=>o.name==='wheel')
 for(const w of wheels)template.remove(w)
 const group=bake(template,env)
 for(const w of wheels){
    const x=w.position.x,y=w.position.y,z=w.position.z*template.scale.z
    w.position.set(0,0,0);w.scale.set(1,1,1)
    const wheel=bake(w,env)
    for(const o of [...wheel.children])if(!o.geometry.attributes.position.count)wheel.remove(o)
    wheel.name='wheel';wheel.position.set(x,y,z);group.add(wheel)
 }
 return group
}""")
sub('    const places60=globalThis.__aysuPlaces60.create',"""    const skin61=await import('three')
    const merge61=require("three/examples/jsm/utils/BufferGeometryUtils.js").mergeGeometries
"""+(src/'batch.js').read_text()+"""
    const places60=globalThis.__aysuPlaces60.create""")
s=s.replace('(id,variant)=>(0,actor_1.actor)(tex.neighbors,id,variant)','(id,variant)=>batchPerson((0,actor_1.actor)(tex.neighbors,id,variant),skin61,merge61)')
sub('(color,kind)=>(0,car_1.sedan)(color,env,kind,false)','(color,kind)=>traffic_1.roadCar61((0,car_1.sedan)(color,env,kind,false),env)')
# Share collision buckets with the foot support checks.
sub("function locomotion(solids, blocked) {","function locomotion(solids, blocked,near61) {")
sub("const walker = (0, movement_1.locomotion)(solids, blocked)","const walker = (0, movement_1.locomotion)(solids, blocked,localSolids60)")
sub("for (const o of solids)\n            if (o.step && Math.abs(x - o.x)", "for (const o of near61(x,z,r))\n            if (o.step && Math.abs(x - o.x)")
sub("            for(const o of solids){\n                for(let i=", """            for(const o of solids){
                if(o.world61!==undefined)continue
                for(let i=""")
sub("        const regionKey=(region.stats.revision||0)+\u0022:\u0022+world61.stats.revision;", """        const regionKey=region.stats.revision||0;""")
sub('if(collisionCount60!==solids.length||collisionRegion60!==regionKey)','if(collisionCount60!==solids.length-world61.stats.colliders||collisionRegion60!==regionKey)')
sub('collisionCount60=solids.length;','collisionCount60=solids.length-world61.stats.colliders;')
sub('    function localSolids60(x,z,r){','''    const nearby61=__aysuGrid61.nearbyBuckets(collisionGrid60,world61.spatial)
    function localSolids60(x,z,r){''')
sub('            collisionGrid60.clear();','            nearby61.reset();collisionGrid60.clear();')
first=s.index('        const x0=Math.floor((x-r)/16)',s.index('    function localSolids60(x,z,r){'))
sub(s[first:s.index('    function blocked(x, z, r,',first)],'''        return nearby61.query(x,z,r,world61.stats.revision)
    }
''')
p.write_text(s)
sub('        if (!sectionId && geo === cube && arr.length > 56) {',"""        m.userData.static61 = !sectionId
        if (!sectionId && geo === cube && arr.length > 56) {""")
sub('    const places60=globalThis.__aysuPlaces60.create',(src/'visibility.js').read_text()+"""
    globalThis.__aysuVisibility61=cityVisibility(skin61,scene,cam,sun)
    const places60=globalThis.__aysuPlaces60.create""")
p.write_text(s)

sub("const point = (id) => id === 'car' ?", "const point = (id) => id==='pin61'?exports.g.pin61:id === 'car' ?")
sub("function draw(c, mini) {",(src/'navigation.js').read_text()+"\nfunction draw(c, mini) {")
span('mini ? 3.18 : c.regionOverview ?', '    c.mapTransform=',"""mini ? 3.18 : c.view.k;
    const a=venue?venue.x:mini?base_2.g.x:c.view.a,b=venue?venue.z:mini?base_2.g.z:c.view.b;
""")
span('    c.regionOverview=base_2.g.z>246;', '\n}\nlet old = {};','    mapControls61(c);')
span("            if (!mini && c.regionOverview && !p.id.startsWith","                // Keep symbols","""            if (px(mx)<-26||pz(mz)<-26||px(mx)>W+26||pz(mz)>H+26)return;
            if(!mini&&c.filter&&mapKind61(p)!==c.filter&&p.id!==base_2.g.target)return
            if(!mini&&c.regionOverview&&!c.filter&&mapKind61(p)!=='area'&&p.id!=='car'&&p.id!==base_2.g.target)return
            if (!mini) {
""")
sub("                for (let j = 0; j < 96; j++) {","                for (let j = 0; k>1 && Math.abs(p.x)<115 && p.z>-25 && p.z<155 && j < 96; j++) {")
sub("        if (dest && (!mini ||", """        if(dest&&dest.id==='pin61')circle(dest.x,dest.z,mini?8:12,'#ffc05a')
        if (dest && (!mini ||""")
sub("        ctx.fillText('О З Е Р О   А Й С У', W * 0.24, 73);","""        ctx.textAlign='left'
        const routeText=routeLabel61(base_2.g,destination())
        ctx.fillStyle='#102126ef'
        ctx.fillRect(12,H-47,ctx.measureText(routeText).width+32,36)
        ctx.fillStyle='#ffd082'
        ctx.fillText(routeText,28,H-22)""")
sub("                Math.round((0, base_2.dist)(goal, base_2.g)) +\n                ' м');","                routeLabel61(base_2.g,goal));")
p.write_text(s)
with (p.parent/'style.css').open('a') as css:
 css.write('\n.mapbar61{display:flex;gap:5px;flex-wrap:wrap;margin:0 0 8px}.mapbar61 button,.mapbar61 select{background:#223435;color:#ffe3ae;border:1px solid #87978965;border-radius:9px;padding:8px 11px;min-height:38px;font:600 14px system-ui}.mapbar61 button:hover{background:#315154}.mapbody{align-items:start}.mapbody .spots{max-height:60vh;overflow:auto}.mapbody #map{cursor:crosshair;display:block;width:min(100%,66vh);max-height:none;height:auto;margin:auto}.mapbody .spot{padding-block:7px}\n')
sub("    globalThis.__aysuWorld61Active=world61;","    globalThis.__aysuWorld61Active=world61;\n"+(src/'transit.js').read_text()+"""
    const transit61=transitFactory(skin61,merge61,actor_1.actor,scene,tex,base_2.g,base_2.toast,base_2.save,world61.traffic)
    globalThis.__aysuTransit61=transit61
""")
sub('if(!selected && (globalThis.__aysuWorld61Active?.interact()', 'if(!selected && (globalThis.__aysuTransit61?.interact()||globalThis.__aysuWorld61Active?.interact()')
sub('if(!checkCamera&&world61.trafficBlocked(x,z,r))','if(!checkCamera&&(transit61.blocked(x,z,r)||world61.trafficBlocked(x,z,r)))')
sub('        world61.present(dt,t);','        world61.present(dt,t);transit61.render(t);')
sub("        player.animate(dt, t, walk, !!base_2.state.fish, '', walkState);","""        player.animate(dt,t,walk,!!base_2.state.fish,transit61.riding()?'sit':'',walkState);
        if(transit61.riding())player.root.position.y=.57
""")
sub('        const desired = radius;','        if(transit61.riding()){height=2;radius=9}\n        const desired = radius;')
sub('            cam.position.set(eye.x, eye.y, eye.z);','            if(transit61.riding()){eye.y+=.28;eye.ty+=.28}\n            cam.position.set(eye.x, eye.y, eye.z);')
sub('function soundtrack({ g, opt, state, asset }) {','function soundtrack({ g, opt, state, asset }) {\n    const skyVoices=[]')
sub('        siren.start();',"""        siren.start();
        for(const type of ['sawtooth','triangle']){
            const level=gain(bus.vehicles,0),balance=pan(level),filter=ctx.createBiquadFilter(),o=ctx.createOscillator()
            filter.frequency.value=240;o.type=type;o.connect(filter);filter.connect(balance);o.start()
            skyVoices.push({level,balance,o})
        }
""")
sub('        if (inside !== lastRoom && lastRoom !== null)',"""        skyVoices.forEach(({level,balance,o},i)=>{
           const info=globalThis.__aysuTransit61?.audio[i]
           if(!info)return
           send(level.gain,info.volume*(inside?.009:.056),.32)
           send(balance.pan,info.pan,.2)
           send(o.frequency,info.frequency,.2)
        })
        if (inside !== lastRoom && lastRoom !== null)""")
p.write_text(s)

# Physical storage. All transfers re-check position, including callbacks on an already open panel.
house=(src/'household.js').read_text()
q=p.parent/'assets'/'life50.js'
d=q.read_text()
assert d.count('homeNews,fridge,')==1
q.write_text(house+'\n'+d.replace('homeNews,fridge,',"""homeNews,fridge,
vault(){__aysuHome61.vault(api.g(),menu,()=>globalThis.__aysuPlaces60Active?.canUse('home-safe'))},"""))
q=p.parent/'assets'/'places60.js'
d=q.read_text()
assert d.count("prop(home,'home-fridge'")==1
q.write_text(d.replace("prop(home,'home-fridge'", """mesh(home.group,'dark',-2.8,.56,-5.3,1.07,1.12,.8)
 mesh(home.group,'steel',-2.8,.56,-4.885,.94,.99,.04)
 mesh(home.group,'dark',-2.61,.69,-4.85,.29,.17,.057)
 mesh(home.group,'white',-3.06,.58,-4.825,.07,.32,.09)
 solid(home,-2.8,-5.3,1.07,.83,1.12)
 prop(home,'home-safe','Домашний сейф',-2.8,-4.1,()=>__aysuLife50.vault(),1.24)
 prop(home,'home-fridge'"""))
sub('        if (shortfall)\n            base_1.g.energy = Math.max(0, base_1.g.energy - Math.ceil(shortfall / 25));',"""        if(shortfall){
            __aysuHome61.arrest(base_1.g)
            base_1.g.energy=Math.max(0,base_1.g.energy-Math.ceil(shortfall/25))
        }""")
sub("const result = voluntary ? 'Заявление принято' : 'Патруль остановил Отабека';","const result = shortfall ? 'Отабек арестован' : voluntary ? 'Заявление принято' : 'Патруль остановил Отабека';")
sub('Остаток штрафа заменили общественными работами. Отабек потратил силы.', 'После задержания вещи из рюкзака и улов конфискованы. Ключи, камеру и предметы для поручений можно забрать из сейфа дома, слева от входа. Содержимое сейфа сохранено.')
sub('Если денег не хватит, остаток заменят общественными работами.', 'Если денег не хватит, Отабека арестуют и конфискуют вещи из рюкзака. Содержимое домашнего сейфа сохранится.')
p.write_text(s)

# Keep the active conversation independent of input handling.
q=p.parent/'assets'/'life50.js'
d=q.read_text()
d=d[:d.index('function call(){')]+(src/'mila.js').read_text()+'\n'+d[d.index('const events=['):]
d=d.replace("if(!nextCall)nextCall=t+90000;","phoneTick61(t);if(!nextCall)nextCall=t+90000;")
d=d.replace("d.phone&&!activeCall&&(g.drive||g.incident||d.work)", "d.phone&&!activeCall&&context61(g,d)[0]!=='Свободное время'")
d=d.replace("document.getElementById('life50').remove();activeCall=false;persist()", """document.getElementById('life50').remove();if(ringing61)ringing61.finish('сбросил',{hurt:2,trust:-1});activeCall=false;persist()""")
d=d.replace('max-height:80vh;overflow:auto;padding:20px;', 'max-height:78dvh;overflow-y:auto;overscroll-behavior:contain;scroll-behavior:auto;padding:14px;')
d=d.replace(' document.body.append(e);', """ if(title==='Домашний сейф'){
    const list=document.createElement('div')
    list.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(146px,1fr));gap:6px'
    for(const node of e.querySelectorAll('button')){
       node.style.margin='0';node.style.minHeight='44px';list.append(node)
    }
    e.append(list)
 }
 document.body.append(e);if(document.pointerLockElement)document.exitPointerLock();""")
q.write_text(d)
sub("const canLook = () => base_2.state.mode === 'play' && !base_2.state.panel;", """const canLook = () => base_2.state.mode === 'play' && !base_2.state.panel && !document.getElementById('life50');""")
p.write_text(s)

sub('    const skin61=await import(\'three\')', (src/'studio.js').read_text()+"\n    const skin61=await import('three')")
sub('        previewCar: (0, showroom_1.showroom)(renderer, env),',"""        inspectCharacter61:()=>inspectCharacter61(skin61,player,renderer,scene,base_2.g,base_2.state),
        previewCar: (0, showroom_1.showroom)(renderer, env),""")
sub("        case 'portrait':","""        case 'inspect61':
            base_1.state.world?.inspectCharacter61();break;
        case 'portrait':""")
sub("        (0, base_1.button)('local:guide', 'Огни Айсу · путеводитель', 'BookOpen') +", """        (!base_1.g.drive&&!base_1.g.cruise&&!base_1.state.fish&&!base_1.state.scope&&base_1.g.passenger61==null
            ?(0,base_1.button)('inspect61','Осмотр персонажа · 360°','PersonStanding'):'')+
        (0, base_1.button)('local:guide', 'Огни Айсу · путеводитель', 'BookOpen') +""")
with (p.parent/'style.css').open('a') as css:css.write((src/'studio.css').read_text())
p.write_text(s)

q=p.parent/'assets'/'places60.js'
d=q.read_text()
assert d.count(" office.flush();")==1
q.write_text(d.replace(" office.flush();",(src/'department.js').read_text()+"\n office.flush();"))
q=p.parent/'assets'/'life50.js'
d=q.read_text()
i=d.index("function raise(){")
j=d.index('function bar(){',i)
d=d[:i]+(src/'career.js').read_text()+"""
const career=careerModule({data,menu,game:()=>api.g(),opinion,xp,persist,
    near:key=>globalThis.__aysuPlaces60Active?.canUse(key),notify:s=>api.toast?.(s),lines:bosses})
function raise(){career.boss()}
"""+d[j:]
for a,b in [
 ("const i=d.work?.day===g.day?d.work.index:0;d.work=","if(!career.canStart())return;career.clockIn();const i=d.work?.day===g.day?d.work.index:0;d.work="),
 ("const pay=120+score*15+Math.floor(d.skills.enterprise/2);","const pay=career.payroll(120+score*15+Math.floor(d.skills.enterprise/2),score);"),
 ("'Смена завершена. Зарплата '+pay+'. Начальник","'Смена завершена. Зарплата '+pay+' ₽. '+career.summary()+'. Начальник"),
 ("globalThis.__aysuLife50={attach,","globalThis.__aysuLife50={career,attach,")
]:
 assert d.count(a)==1,a
 d=d.replace(a,b)
q.write_text(d)
# Count simulated objects from collision registries, independent of camera visibility.
sub('        intersects: (q) => parkedBodies.some',"""        parkedCount:()=>parkedBodies.length,
        intersects: (q) => parkedBodies.some""")
sub('        walkTest: move,',"""        walkTest: move,
        bodyCounts(){
           return {parked:drivers.parkedCount(),cityTraffic:base_2.state.traffic?.length||0,
              regionalTraffic:world61.stats.activeTraffic||0,serviceVehicles:transit61.models.length,
              debris:crashPhysics.count,car:1,walker:base_2.g.drive||transit61.riding()||base_2.g.cruise?0:1}
        },""")
p.write_text(s)

# A quest parcel left in the home safe is not available for a handover.
sub("return base_2.g.delivered ? 'Вернись к Лейле' : 'Отнеси лепёшки Руслану';","""return base_2.g.delivered?'Вернись к Лейле':
          ({home:'Забери лепёшки из домашнего сейфа',lena:'Попроси Лейлу собрать заказ заново',
            rus:'Отнеси лепёшки Руслану'})[__aysuHome61.breadTarget(base_2.g)]""")
sub("base_2.g.delivered ? ['lena'] : ['rus'],","[__aysuHome61.breadTarget(base_2.g)],")
sub("""? base_2.g.delivered
                ? 'lena'
                : 'rus'""","? __aysuHome61.breadTarget(base_2.g)")
sub("    else if (i === 2 && base_2.g.quest[0] === 1 && !base_2.g.delivered) {","""    else if ((i===0||i===2)&&base_2.g.quest[0]===1&&!base_2.g.delivered&&__aysuHome61.breadTarget(base_2.g)!=='rus'){
        const stored=__aysuHome61.breadTarget(base_2.g)==='home'
        msg=stored?'Лепёшки остались в твоём сейфе. Загляни домой.':
            i===0?'Заказ потерялся? Соберу свежие лепёшки, пока печь ещё горячая.':'Забери новый пакет у Лейлы. Я пока продолжу работу.'
        opts=stack(i===0&&!stored?main('bakeAgain61','Взять новый пакет','Coffee'):
            main(stored?'target:home':'target:lena',stored?'Показать дом':'Найти Лейлу','MapPin'),btn('close','Пока'))
    }
    else if (i === 2 && base_2.g.quest[0] === 1 && !base_2.g.delivered) {""")
sub("""        case 'give':
            base_2.g.delivered = true;""","""        case 'bakeAgain61':
            if(i===0&&base_2.g.quest[0]===1&&!base_2.g.delivered&&__aysuHome61.breadTarget(base_2.g)==='lena'){
              (0,rp_1.addItem)('buns')
              waypoint(0)
              finish('Лейла собрала заказ заново',5)
            }
            break
        case 'give':
            if(i!==2||base_2.g.quest[0]!==1||base_2.g.delivered||__aysuHome61.breadTarget(base_2.g)!=='rus')break
            base_2.g.delivered = true;""")
sub("Мотор настроен. Максимальная скорость стала выше","Руслан закончил проверку двигателя")
p.write_text(s)

# Install fittings on the original apartment surfaces. Use a single nearest
# action query for both HUD and interaction, including keyboard and mobile.
q=p.parent/'assets'/'places60.js'
d=q.read_text()
def patch_venue(old,new):
 global d
 assert d.count(old)==1,(old,d.count(old))
 d=d.replace(old,new)
patch_venue(" prop(home,'home-pc','Компьютер · проверить сообщения',3.8,-3.25,()=>{__aysuLife50.homeNews()},1.45);",
    (src/'apartment.js').read_text()+"""
 prop(home,'home-pc','Компьютер · новости и мебель',3.8,-3.25,()=>{
   __aysuHome61.desktop(g,__aysuLife50.homeMenu,canUse,__aysuLife50.homeNews,toast,save,refreshSuite)
 },1.45);""")
patch_venue(' function canUse(key){return !g.drive&&!g.cruise&&hotspots.some(h=>h.key===key&&distance(h.x,h.z)<=h.r&&groups.some(v=>v.id===h.venue&&venueInside(g.x,g.z,v)))}',"""
 const owners61=new Map(groups.map(v=>[v.id,v]))
 const targets61=new Map(hotspots.map(h=>[h.key,h]))
 function reachable61(h){
   if(!h||g.drive||g.cruise||g.passenger61!=null)return false
   if(h.key==='home-wash'&&(g.z>=30.1||g.x>11.55))return false
   if(h.key==='home-shelf'&&g.x>14.18)return false
   if(h.key==='home-lamp'||h.key==='home-shelf'||h.key==='home-espresso'){
      if(!g.fittings61?.[h.key.slice(5)])return false
   }
   return (g.x-h.x)**2+(g.z-h.z)**2<=h.r*h.r&&venueInside(g.x,g.z,owners61.get(h.venue))
 }
 function canUse(key){return reachable61(targets61.get(key))}
 function nearest61(){
   let winner,dist=Infinity
   for(const h of hotspots){
     const d=(g.x-h.x)**2+(g.z-h.z)**2
     if(d<dist&&d<=h.r*h.r&&reachable61(h)){winner=h;dist=d}
   }
   return winner
 }""")
patch_venue('hotspots.filter(h=>canUse(h.key)).sort((a,b)=>distance(a.x,a.z)-distance(b.x,b.z))[0]','nearest61()')
patch_venue('hotspots.find(h=>canUse(h.key))','nearest61()')
patch_venue('  billiards(dt);','  billiards(dt);if(home.group.visible)refreshSuite()')
q.write_text(d)
q=p.parent/'assets'/'life50.js'
d=q.read_text()
assert d.count('globalThis.__aysuLife50={career,')==1
q.write_text(d.replace('globalThis.__aysuLife50={career,','globalThis.__aysuLife50={homeMenu:menu,career,'))

q=p.parent/'assets'/'places60.js'
d=q.read_text()
# A visible venue prompt is also the touch control. It must not steal input
# from conversations, pause, the inventory or a call in progress.
patch_venue("prompt=document.createElement('div');prompt.style.cssText='position:fixed;left:50%;bottom:18%;transform:translateX(-50%);z-index:8500;color:white;background:#14232ad9;border:1px solid #748991;padding:9px 15px;border-radius:5px;pointer-events:none';", """prompt=document.createElement('button')
     prompt.id='venueAction61'
     prompt.onclick=()=>{
        if(prompt.hidden||prompt.disabled||document.getElementById('life50')||!document.getElementById('mask').hidden)return
        interact()
     }
     """)
patch_venue("prompt.textContent=line;prompt.hidden=!line","""const actionable=line.startsWith('E · ')
      prompt.textContent=actionable?line.slice(4):line
      prompt.disabled=!actionable;prompt.hidden=!line""")
q.write_text(d)
q=p.parent/'assets'/'life50.js'
d=q.read_text()
a=d.index("e.style.cssText=",d.index("function menu("))
b=d.index("const h=document",a)
d=d[:a]+d[b:]
a=d.index("b.style.cssText=",d.index("function menu("))
b=d.index("b.onclick=",a)
q.write_text(d[:a]+d[b:])
with (p.parent/'style.css').open('a') as css:css.write((src/'interaction.css').read_text())

# The archived "relics" module ID and save fields are retained for compatibility.
# Replace its contents in the active module map including the particle emitter.
q=p.parent/'assets'/'places60.js'
d=q.read_text()
patch_venue("];\nfunction create(T,scene,tex,solids,g,opt,makeActor,toast,save){",""",{id:'region-outfitters61',name:'Рубеж · магазин и тир',sym:'ShoppingBag',x:-28,z:412,description:'Вход со стороны дороги. Снаряжение продаёт Асель у левой стойки.'}
];
function create(T,scene,tex,solids,g,opt,makeActor,toast,save){""")
patch_venue(' office.flush();',' office.flush();\n'+(src/'outfitters.js').read_text())
q.write_text(d)
span("exports.relics = [\n    null,","\n},\n\"./rp.js\":function", "\n".join((src/f).read_text() for f in ['kit.js','equipment-view.js','loadout.js'])+"""
exports.canCast=canCast
""")
sub('effects = (0, relics_1.magic)(scene, player);','effects = (0, relics_1.magic)(scene, player, rescue, skin61,cam);')
sub("        else if (op.startsWith('pick'))","""        else if(op.startsWith('ammo'))(0,relics_1.buyRelic)(+op.slice(4),true)
        else if(op==='guard'||op==='dodge')base_1.state.world.effects.defend(op==='dodge')
        else if(op==='secondary')base_1.state.world.effects.alternate()
        else if(op==='reload')base_1.state.world.effects.reload()
        else if (op.startsWith('pick'))""")
sub("            (base_1.state.panel === 'relics' && e.code === 'KeyR')","            (base_1.state.panel === 'relics' && e.code === 'KeyX')")
sub("    if (e.code === 'KeyR')\n        act('city:armory');","""    if(e.code==='KeyZ'&&!e.repeat)act('city:guard')
    if(e.code==='KeyT'&&!e.repeat)act('city:dodge')
    if(e.code==='KeyX')act('city:armory')
    if(e.code==='KeyR')act('city:reload')""")
sub("""        ['Оружие Айсу', 'R'],
        ['Эффект артефакта', 'F'],""","""        ['Снаряжение', 'X'],
        ['Удар или выстрел', 'ЛКМ / F'],
        ['Удар ногой или прицел', 'ПКМ'],
        ['Перезарядка', 'R'],
        ['Блок или уклонение', 'Z / T'],""")
s=s.replace("'city:armory', 'Оружие Айсу', 'Sparkles'","'city:armory', 'Снаряжение', 'BriefcaseBusiness'").replace("'city:armory', 'Оружие Айсу · магазин', 'Sparkles'","'city:armory', 'Снаряжение', 'BriefcaseBusiness'")
span("    const c = base_2.g.incident, relic =","    if (c && !base_2.g.cruise", """    const c=base_2.g.incident
    const armed=base_2.g.kit61?.selected>=4
    const tool=(id,label,icon)=>'<button class="hudbtn glass" title="'+label+'" aria-label="'+label+'" data-do="city:'+id+'">'+(0,base_2.icon)(icon)+'</button>'
    set('cityActions',(0,relics_1.canCast)()?
         tool('armory','Снаряжение · X','BriefcaseBusiness')+
          (base_2.touch?tool('cast',armed?'Выстрел':'Удар','Orbit')+
            tool('secondary',armed?'Прицел':'Удар ногой',armed?'Camera':'Footprints')+
            (armed?tool('reload','Перезарядить','RotateCcw'):tool('guard','Блок','ShieldCheck')+tool('dodge','Уклонение','PersonStanding')):''):'')
""")
sub("const fov = base_2.state.scope ? 19 : firstPerson ?", "const fov = base_2.state.scope ? 19 : base_2.state.aim61?base_2.opt.fov*.71:firstPerson ?")
sub("    base_1.g.crews[i]++;","""    base_1.g.crews[i]++;
    const gearAward=globalThis.__aysuKit61.award(i,j)
    if(gearAward)(0,base_1.log)('В рюкзаке · '+gearAward)""")
# Grant once, only after the mission is closed, the choice recorded and the
# money credited. Life's XP writer persists the entire save synchronously.
sub("    base_1.g.target = exports.factions[i].id;\n    (0, base_1.save)();\n    (0, base_1.cue)('victory');",
    """    base_1.g.target = exports.factions[i].id;
    const crewXP=j?40:25
    globalThis.__aysuLife50.xp(crewXP)
    ;(0, base_1.cue)('victory');""")
sub("        '</h3><p>На счёт поступило ' +","        '</h3>'+(gearAward?'<p>В рюкзаке · '+gearAward+'</p>':'')+'<p>Опыт +'+crewXP+' · На счёт поступило ' +")
sub("    disturbance: 'Нарушение порядка',","    disturbance: 'Нарушение порядка',assault:'Нападение',")
sub("    disturbance: 160,","    disturbance: 160,assault:340,")
sub('if(!["pedestrian","theft","patrol"].includes(event))return;', 'if(!["pedestrian","theft","patrol","assault"].includes(event))return;')
sub("    function start(p, speed) {","    function start(p, speed, assault=false) {")
sub("        base_1.g.accidents = (base_1.g.accidents || 0) + 1;","""        if(assault){
          accident.assault=true
          ;(0,patrol_1.report)('assault',null,accident.caller||p)
          ;(0,base_1.toast)('Пострадавшему вызвали скорую')
          ;(0,base_1.save)()
          return
        }
        base_1.g.accidents = (base_1.g.accidents || 0) + 1;""")
sub("'Получает помощь' : 'Упал после ДТП'","'Получает помощь' : e.assault?'Ждёт врача':'Упал после ДТП'")
sub("p.label = 'Убегает от места ДТП';","p.label = e.assault?'Уходит от конфликта':'Убегает от места ДТП';")
sub("    return { hit, step, reset, get active()", """    return { aid(p,points){
        if(active||p.emergency)return false
        start(p,0,true)
        active.severity=Math.min(1,points/80)
        return true
    },hit, step, reset, get active()""")
sub("            if (greets) {\n                a.limbs[1].arm.rotation.x","""            if(p.reaction61>0){
              p.reaction61=Math.max(0,p.reaction61-dt)
              a.limbs[1].arm.rotation.x=-1.8*Math.sin(p.reaction61*7)
            }
            if (greets) {
                a.limbs[1].arm.rotation.x""")
span("            case 'magic':\n                chime([","            case 'preview':","""            case 'kit-swing':
                soundAt('cloth',.21,1.45);soundAt('thud',.18,1.19,0,.055)
                break
            case 'kit-reload':
                soundAt('metal',.16,1.35);soundAt('key',.15,1.15,0,.12)
                break
            case 'kit-shot':
                soundAt('thud',.45,n===6?.77:1.26)
                soundAt('metal',.23,1.57,0,.03)
                soundAt('thud',.16,.64,0,.082)
                break
""")
sub('    artifact: 0,','    artifact: 0, kit61:null,')
sub('            walker.update(dt, x, y, sprint);', '''            if(base_2.state.dodge61){x=base_2.state.dodge61;y=0;sprint=true}
            if(base_2.state.block61){x*=.4;y*=.4;sprint=false}
            walker.update(dt, x, y, sprint);''')
sub('        const desired = radius;', '''        const shoulder=base_2.g.kit61?.selected>=4&&relicsReady61()
        function relicsReady61(){return !base_2.g.drive&&!base_2.g.cruise&&!base_2.state.fish&&!base_2.state.scope&&!transit61.riding()}
        if(shoulder){height=1.46+walkState.height;radius=Math.min(radius,base_2.state.aim61?1.63:2.55);pitch-=.108}
        const desired = radius;''')
sub('        cam.lookAt(target);','''        if(shoulder&&player.root.visible){
            const dx=cy*.73,dz=sy*.73
            if(!blocked(cam.position.x+dx,cam.position.z+dz,.16,false,true,cam.position.y)){
                cam.position.x+=dx;cam.position.z+=dz
                target.set(view61.x+sy*7, height-7*Math.tan(pitch), view61.z-cy*7)
            }
        }
        cam.lookAt(target);''')
sub('        c.elapsed += dt;','''        c.elapsed += dt;
        const agent=c.officer
        if(agent){
            if(agent.down61){
                contact=0;c.run=0
                agent.down61=Math.max(0,agent.down61-dt)
                if(!agent.down61){agent.balance61=50;agent.reaction61=0}
                return
            }
            if(agent.reaction61>0){
                agent.reaction61-=dt;contact=0;c.run=0
                return
            }
        }''')
sub('                at(footShadow, c.officer, 0.06);','''                const down=c.officer.down61||0
                officer.root.rotation.x=down?-1.46*Math.min(1,(6-down)*3,down*2):c.officer.reaction61>0?-.26:0
                if(down)officer.root.position.y+=.16
                at(footShadow, c.officer, 0.06);''')
sub('                contact += dt;', '''                contact += base_1.state.dodge61?0:base_1.state.block61?dt*.2:dt;''')
q=p.parent/'assets'/'places60.js'
d=q.read_text()
patch_venue('  v.roof=mesh(group,','  plaque.rotation.y=Math.PI;v.roof=mesh(group,')
patch_venue('v.roof.visible=!venueInside(g.x,g.z,v)','v.roof.visible=(v.id==="region-outfitters61"&&g.kit61?.selected>=4&&g.tilt<.55)||!venueInside(g.x,g.z,v)')
q.write_text(d)

# Keep the legacy cast / crowds on their original rig and texture. Bind each
# opaque group once. Skip the hand-authored player seams and static drivers.
sub("function cityLife(scene, tex, contact, others, solids) {","function cityLife(scene, tex, contact, others, solids, skinResident61) {")
sub("(0, life_1.cityLife)(scene, tex, contact, others, solids);","(0, life_1.cityLife)(scene, tex, contact, others, solids,actor=>batchPerson(actor,skin61,merge61));")
sub("const a = (0, actor_1.actor)(tex.neighbors, id, index + 1);","const a = skinResident61((0, actor_1.actor)(tex.neighbors, id, index + 1));")
sub("let a = (0, actor_1.actor)(tex.neighbors, i + 1);","let a = batchPerson((0, actor_1.actor)(tex.neighbors, i + 1),skin61,merge61);")
sub("player, rescue, skin61,cam);","player, rescue, skin61,cam,merge61);")
# Draw the exact same gear meshes and materials used by the player on the
# default framebuffer and, where applicable, the screen effects target.
sub('    world61.update(.2,0);', '''    progress(.997,'Подготовка снаряжения и освещения')
    const kitCamera61=cam.clone()
    const priorTarget61=renderer.getRenderTarget()
    const saved61=scene.children.map(o=>[o,o.visible])
    const count61=renderer.info.programs.length
    try{
        for(const [o] of saved61)if(!o.isLight&&o!==sun.target)o.visible=o===player.root
        effects.warm(true)
        kitCamera61.position.set(player.root.position.x+1.3,1.35,player.root.position.z+2.2)
        kitCamera61.lookAt(player.root.position.x,1,player.root.position.z)
        kitCamera61.updateMatrixWorld(true)
        const outputs=base_2.opt.aa||base_2.opt.effects>0?[null,res]:[null]
        warm51.equipmentPasses=0
        for(const target of outputs){
           renderer.setRenderTarget(target)
           if(renderer.compileAsync)await renderer.compileAsync(scene,kitCamera61)
           renderer.render(scene,kitCamera61)
           warm51.equipmentPasses++
        }
        warm51.equipmentPrograms=renderer.info.programs.length-count61
    }finally{
        effects.warm(false)
        for(const [o,v] of saved61)o.visible=v
        renderer.setRenderTarget(priorTarget61)
        if(renderer.shadowMap.enabled)renderer.shadowMap.needsUpdate=true
    }
    world61.update(.2,0);''')

# Touch tap synthesizes a mousemove on the tapped element before click.
# Ignore that emulation, preserving native pointer gestures and locked aiming.
sub("        if (canLook() && (locked || !document.pointerLockElement))",'''
        if(!locked&&(e.sourceCapabilities?.firesTouchEvents||e.target?.closest?.('button,input,select,a,#panel,#life50')))return
        if (canLook() && (locked || !document.pointerLockElement))''')
sub("        if (base_1.g.task?.i === 5 && base_1.g.task?.pick)\n            addItem('fish');",'''        if(__aysuHome61.cancelPackage(base_1.g))addItem('fish');''')
sub("        if (!base_1.g.bag.parcel)\n            return;",'''        if (!base_1.g.bag.parcel){
            const where=__aysuHome61.recoverPackage(base_1.g,j.from)
            if(where){
                (0,base_1.close)()
                ;(0,base_1.toast)(where==='home'?'Заказ в сейфе. Забери посылку дома.':'Посылка потеряна. Вернись за заказом.',4600)
            }
            return
        }''')
# Pub activities live in the venue's scene and use the original game camera.
patch_venue(" character(pub,'Бармен'", " character(pub,'Ильяс'")
patch_venue(" character(pub,'Посетитель',"," character(pub,'Эмиль',")
patch_venue(" character(pub,'Посетительница',"," character(pub,'Дина',")
patch_venue(" pub.flush();", (src/'darts.js').read_text()+'''
 const darts=darts61(T,pub,g,mesh,cyl,prop,save,toast,sign,solid)
 prop(pub,'pub-dina','Дина · за столиком',3.91,-1.75,()=>__aysuLife50.regular61('Дина','pub-dina'),1.13)
 prop(pub,'pub-emil','Эмиль · за столиком',-3.91,-1.75,()=>__aysuLife50.regular61('Эмиль','pub-emil'),1.13)
 pub.flush();''')
patch_venue("return {groups,hotspots,actors,warmTargets,","return {groups,hotspots,actors,darts,warmTargets,")
patch_venue(" function reset(){if(prompt)"," function reset(){darts.reset();if(prompt)")
patch_venue("бар, столики и бильярд.","бар, столики, бильярд и дартс.")
q.write_text(d)
q=p.parent/'assets'/'life50.js'
d=q.read_text()
patch_venue(d[d.index('function bar(){'):d.index('function weather(){')],(src/'pub.js').read_text())
patch_venue('globalThis.__aysuLife50={homeMenu:menu,','globalThis.__aysuLife50={cup61,regular61,homeMenu:menu,')
q.write_text(d)
sub("        cruise(dt, t, cam);",'''        cruise(dt, t, cam);
        if(places60.darts.active)places60.darts.camera(cam,player,dt)''')
sub("    const canLook = () => base_2.state.mode === 'play'", "    const canLook = () => !places60.darts.active && base_2.state.mode === 'play'")
sub("document.addEventListener('aysu:lookreleased', () => { if (base_1.state.mode === 'play'", "document.addEventListener('aysu:lookreleased', () => { if (!globalThis.__aysuPlaces60Active?.darts.active && !document.getElementById('life50') && base_1.state.mode === 'play'")
sub("                : state.race\n                    ? 'race'",'''                : lastRoom==='region-pub60'?'cafe': state.race
                    ? 'race' ''')
sub("    artifact: 0, kit61:null,","    artifact: 0, kit61:null, pub61:null,")
sub("        if(transit61.riding()){walk=0;speed=0}",'''        if(!g.drive&&(places60.darts.active||base_2.state.sip61)){walker.reset();walk=0}
        else if(transit61.riding()){walk=0;speed=0}''')
sub("            walker.update(dt, x, y, sprint);",'''            const wobble=base_2.g.life60?.intox||0
            if(wobble>25&&Math.abs(y)>.1)x=Math.max(-1,Math.min(1,x+Math.sin(t*3.6)*wobble*.00155))
            walker.update(dt, x, y, sprint);''')
# Most frames use identical eyelid positions. The facial depth sampler
# interpolates an outline and allocates a result per vertex. Only resample on
# transitions, including the frame immediately after the blink ends.
sub('            lid: lid.geometry.attributes.position,','''            lid: lid.geometry.attributes.position,
            lastBlink: -1,''')
sub('        for (let { pos, attr, base, lid } of eyes) {','''        const gazeY=Math.sin(t * 1.52) * 0.0019
        for (const eye of eyes) {
            const {pos,attr,base,lid}=eye''')
sub('base[2 * i + 1] + Math.sin(t * 1.52) * 0.0019','base[2 * i + 1] + gazeY')
sub('            for (let i = 0; i < lid.count; i++) {','''            if (eye.lastBlink===blink) continue
            eye.lastBlink=blink
            for (let i = 0; i < lid.count; i++) {''')
sub('    front.updateMorphTargets();','    front.updateMorphTargets();front.userData.faceGrid61=true;')
sub('        lid.castShadow = eye.castShadow = false;','        lid.castShadow = eye.castShadow = false;lid.userData.eye61=eye.userData.eye61=true;')
sub('    scene.add(player.root, personal);',(src/'portrait-visibility.js').read_text()+'''
    const faceVisibility61=portraitVisibility61(skin61,player,cam)
    scene.add(player.root, personal);''')
# The camera is inside an opaque dome. Draw distant surfaces after foreground
# geometry (before transparencies), so early depth tests reject covered pixels.
sub("    hidden.push(lake);","""    lake.renderOrder=998
    dome.renderOrder=999
    // Keep opaque geometry on depth ties, including the distant shoreline.
    // Use Three's LessDepth value in builds where the export is tree-shaken.
    lake.material.depthFunc=dome.material.depthFunc=T.LessDepth??2
    hidden.push(lake);""")
# Two copies of skyGL are bundled, only the active one is integrated here.
sky=s.index('function atmosphere(scene, tex, hidden, reflect) {')
cut=s.rindex(' vec3 midnight=mix(c*vec3(.024,.061,.116)',0,sky)
s=s[:cut]+' if(daylight==1.)return c;\n'+s[cut:]
sub("выбрать задание, купить машину или артефакт.","выбрать задание или купить машину. За снаряжением зайди в «Рубеж» или выполни поручения у пирса.")
sub("Артефакты доступны через рюкзак или значок со звёздами.","Снаряжение открывается клавишей X. F — удар или выстрел, R — перезарядка. В пабе «Север» подойди к линии дартса и нажми E.")
sub("Огни Айсу · 4.3","Огни Айсу")
# Update the shared TV, news bulletin and billboards together, including the
# tick where a charge is paid. Never keep a per-frame canvas or texture pool.
q=p.parent/'assets'/'places60.js'
d=q.read_text()
patch_venue(d[d.index(" const billboardCanvas="):d.index(" for(const z of [268,412")],(src/'newsroom.js').read_text())
patch_venue(" paintBill(false);","")
patch_venue("if(active!==wanted){wanted=active;paintBill(active);}","bulletin61.update(dt)")
patch_venue(" function reset(){darts.reset();"," function reset(){bulletin61.stop();darts.reset();")
patch_venue("return {groups,hotspots,actors,darts,warmTargets,","return {groups,hotspots,actors,darts,bulletin61,warmTargets,")
q.write_text(d)
q=p.parent/'assets'/'life50.js'
d=q.read_text()
patch_venue("['Погода',weather],['Телефон: ", "['Погода',weather],['Новости Айсу',homeNews],['Телефон: ")
patch_venue(d[d.index('function homeNews()'):d.index('function fridge()')],"""function homeNews(){
  const g=api.g(),board=globalThis.__aysuPlaces60Active?.bulletin61
  board?.update(0)
  menu('Новости Айсу','Городская сводка',[['Закрыть',()=>{}]])
  const dialog=document.getElementById('life50')
  if(!dialog)return
  const text=dialog.querySelector('p')
  function refresh(){
     if(!dialog.isConnected)return
     const active=g.incident?.activeRemaining>0
     const tag=active?g.incident.event||'report':''
     if(dialog.dataset.case!==tag){
        dialog.querySelector('.bulletin61')?.remove()
        board?.display(dialog);dialog.dataset.case=tag
     }
     text.textContent=active?'Розыск · '+Math.ceil(g.incident.activeRemaining)+' с до конца объявления. '+(g.incident.events?.at(-1)||'') :
       'Сейчас ориентировок нет.\\n'+(g.log||[]).slice(0,4).map(x=>typeof x==='string'?x:x.text||x.msg||'').filter(Boolean).join('\\n')
     setTimeout(refresh,500)
  }
  refresh()
}
""")
q.write_text(d)
sub("    c.activeRemaining=180;__aysuFixed61.remaining(c,0);","""    c.event=event
    c.activeRemaining=180;__aysuFixed61.remaining(c,0);""")
sub("            (0, base_1.button)('close', 'Вернуться', 'ArrowLeft') +\n            '</div>');\n    }\n    return { update, road, reset, resolve, details, offense };","""            (0, base_1.button)('close', 'Вернуться', 'ArrowLeft') +
            '</div>');
        const board=globalThis.__aysuPlaces60Active?.bulletin61
        const slot=document.querySelector('#panel .report')
        if(board&&slot){board.update(0);board.display(slot)}
    }
    return { update, road, reset, resolve, details, offense };""")
sub("            p.sleeping = night;", """            // Recognition is passive. No automatic conversation or new charge.
            const bulletin=base_1.g.incident
            const recognizes=visible&&!night&&!base_1.g.drive&&!p.calling&&proximity<5.2&&
                bulletin?.activeRemaining>0&&bulletin.elapsed>=4&&
                (m?.met||p.profile?.openness>.55||p.profile?.fear>.64)&&
                (0,district_1.room)(p)===(0,district_1.room)()
            p.recognized61=recognizes?bulletin:null
            if(recognizes){
                p.label=p.profile?.fear>.64?'Испугался ориентировки':'Узнал Отабека по сводке'
                p.stress=Math.max(p.stress,p.profile?.fear>.64?.74:.26)
                const facing=Math.atan2(base_1.g.x-p.x,base_1.g.z-p.z)
                if(walk<.3)p.yaw+=Math.atan2(Math.sin(facing-p.yaw),Math.cos(facing-p.yaw))*Math.min(1,dt*5)
            }
            p.sleeping = night;""")
sub("function opening(p, m) {","""function opening(p, m) {
    if(p.recognized61&&p.recognized61===base_1.g.incident&&p.recognized61.activeRemaining>0){
        if(m.trust>=30)return 'Я видел твоё фото в сводке. Отабек, поговори с полицией, пока дело не зашло дальше.'
        if(p.profile?.fear>.64)return 'Я тебя узнал по ориентировке. Пожалуйста, отойди.'
        return 'Твоё лицо на всех экранах. Что случилось?'
    }""")
p.write_text(s)
# Weather uses the same shader set for all ten conditions.
weatherSource=(src/'weather.js').read_text().split("if(typeof module")[0]
sub('function climate(day = 1, minute = 0, override = 3) {',weatherSource+'''exports.rainField61=rainField61
function climate(day = 1, minute = 0, override = 3) {''')
span('    if (override !== 3) {','    const leaf = smooth(245', '')
i=s.index('    return lastValue = { date, season, sunrise, sunset')
sub(s[i:s.index('\n',i)],'''    return lastValue={date,season,sunrise,sunset,light,leaf,dormant,
        ...conditions61(override,minute,fronts,temperature,cloud,wet,pRain,pSnow,snow)}
''')
sub("            'Динамическая погода',","            'Динамическая погода','Облачно','Морось','Ливень','Гроза','Туман','Снег','Сильный ветер',")
sub("    const drops = new T.LineSegments(rainGeo,", """    const moveRain61=climate_1.rainField61(data)
    const drops = new T.LineSegments(rainGeo,""")
sub("&& !(0, district_1.room)();\n        drops.material", "&& !(0, district_1.room)()&&!globalThis.__aysuPlaces60Active?.roomAt(base_1.g.x,base_1.g.z)&&!globalThis.__aysuWorld61Active?.roomAt(base_1.g.x,base_1.g.z);\n        drops.material")
span("            for (let i = 0; i < data.length; i += 6) {\n                const x = Math.sin(i * 917.2)",'            rainGeo.attributes.position.needsUpdate',"""            moveRain61(t,cam.position,weatherNow,snowy)
""")
sub('        scene.fog.color.set(0x27374a)',"""        const veil=inside?0:weather.veil
        scene.fog.near=base_2.opt.far*.48*(1-veil)
        scene.fog.far=base_2.opt.far*(1-veil*.78)
        if(!inside){
          sun.intensity*=1-.42*weather.cloud
          if(weather.storm&&Math.sin(t*.53)>.999)hemi.intensity+=.66
        }
        scene.fog.color.set(0x27374a)""")
sub('wind.value = .5 + climate.rain * 2;', 'wind.value = .5 + climate.rain * 2 + climate.wind * 1.6;')
sub("(0.077 + 0.075 * park", "(0.055 + climateState.wind*.15 + 0.075 * park")
sub("const boat = !!g.cruise, raining = weather === 2,", "const boat = !!g.cruise, raining = climateState.rain > .1,")
sub("track('rain', 'rain', raining ?", "track('rain', 'rain', raining ? climateState.rain*")
sub("track('rain2', 'rain', raining ?", "track('rain2', 'rain', raining ? climateState.rain*")
sub("opt:base_1.opt,save:base_1.save,toast:base_1.toast", "opt:base_1.opt,storeWeather:()=>base_1.write('settings',base_1.opt),save:base_1.save,toast:base_1.toast")
q=p.parent/'assets'/'life50.js'
d=q.read_text()
patch_venue(d[d.index('function weather(){'):d.index('function homeNews(){')],weatherSource.split('function conditions61')[0]+"""
function weather(){
 menu('Погода Айсу','Сейчас · '+weatherNames61[api.opt.rain],
  [...weatherNames61.map((name,i)=>[name,()=>{
    api.opt.rain=i;api.storeWeather();api.toast('Погода · '+name)
  }]),['Закрыть',()=>{}]])
}
""")
q.write_text(d)
p.write_text(s)

# Walking trail. Use actual endpoints on both maps, keep old saves playable
# and do not set a time record after taking a car or a bus.
sub("    northWalks: 0,", "    northWalks: 0, parkBest61:null,")
sub("const trailPoint = () => exports.g.northWalk", """exports.northTrail.forEach((p,i)=>{p.trail61=true;p.name=['Западная аллея','Южный вход','Северный вход','Восточная аллея','Финиш'][i]})
const trailPoint = () => exports.g.northWalk""")
sub("base_1.g.northWalk = { i: 0 };","base_1.g.northWalk = { i: 0, seconds:0 };")
sub("маршрут из пяти точек.', b('northRest'", """маршрут из пяти точек. Рекорд учитывается только пешком.'+(base_1.g.parkBest61?' Лучшее время · '+__aysuGrid61.trailTime(base_1.g.parkBest61):''), b('northRest'""")
sub('            base_2.g.northWalk = null;', '            const result61=__aysuGrid61.trailResult(base_2.g)\n            base_2.g.northWalk = null;')
sub("'Прогулка завершена · настроение +12'", "result61||'Прогулка завершена · настроение +12'")
sub("'До точки ' + Math.round((0, base_2.dist)(base_2.g, (0, base_1.trailPoint)())) + ' м'", """(0,base_1.trailPoint)().name+' · '+Math.round((0,base_2.dist)(base_2.g,(0,base_1.trailPoint)()))+' м'+(base_2.g.northWalk.assisted?'':' · '+__aysuGrid61.trailTime(base_2.g.northWalk.seconds))""")
sub("const graph61=globalThis.__aysuGrid61.cachedRoute(base_2.g,dest);","""const graph61=dest.trail61?null:globalThis.__aysuGrid61.cachedRoute(base_2.g,dest);
            if(dest.trail61){ctx.strokeStyle='#71e7bc';c.route61=null}""")
sub("else if(dest.z>246||base_2.g.z>246)", "else if(!dest.trail61&&(dest.z>246||base_2.g.z>246))")
p.write_text(s)

# Apply learned ranks at the action itself without altering a fresh profile.
sub("base_1.g.energy - (a.vault ? 1.25 : 2.5)", "base_1.g.energy - (a.vault ? 1.25 : 2.5)*(1-.42*__aysuGrid61.training(base_1.g,'agility'))")
sub("base_1.g.energy - dt * 0.125", "base_1.g.energy - dt * 0.125*(1-.35*__aysuGrid61.training(base_1.g,'endurance'))")
sub("wait: 1 + Math.random() * 2.1,", "wait: 1 + Math.random() * 2.1*(1-.5*__aysuGrid61.training(base_2.g,'luck')),")
sub("let notice;\nfunction toast(t, delay = 3000) {","""let notice,rankUntil61=0,rankText61='';
function toast(t, delay = 3000) {
    if(typeof t==='string'&&t.startsWith('Новый уровень · ')){
        rankText61=t;rankUntil61=performance.now()+3800;delay=4000
    }else if(performance.now()<rankUntil61)t=t+' · '+rankText61;""")
q=p.parent/'assets'/'life50.js'
d=q.read_text()
patch_venue('const d=data();d.xp+=Math.floor(n);','const d=data(),before=d.level;d.xp+=Math.floor(n);')
patch_venue('d.level++;d.points+=2;}sync(d);persist()',"""d.level++;d.points+=2;}sync(d);persist()
 if(d.level>before)api.toast?.('Новый уровень · '+d.level+' · Очки навыков +'+(2*(d.level-before)))""")
patch_venue("j[0],j[1],[[j[2]", "j[0],j[1]+__aysuGrid61.officeClue(g,i),[[j[2]")
patch_venue("else {const first=choice==='first';opinion", """else {const first=choice==='first';g.mood=clamp(g.mood-4*(1-__aysuGrid61.training(g,'resilience')),0,100);opinion""")
for old,new in [('Управление телом','Меньше сил на прыжки и перелезание'),('Реакция на провокации','Точнее прицел в дартсе'),('Вероятность удачного исхода','Быстрее клюёт рыба'),('Рабочие задачи и документы','Подсказки в офисе на 8, 12 и 16'),('Работа и расход энергии','Меньше усталости на работе и при беге')]:
 patch_venue(old,new)
q.write_text(d)
p.write_text(s)

q=p.parent/'assets'/'life50.js'
d=q.read_text()
patch_venue(next(line for line in d.splitlines() if line.startswith("function fridge(){")), """function fridge(){
 __aysuHome61.kitchen(api.g(),menu,()=>!!globalThis.__aysuPlaces60Active?.canUse('home-fridge'),api.toast)
}""")
q.write_text(d)

span("const savePrefix61=location.hostname", "exports.opt = {", (src/'storage.js').read_text()+"""
const store61=saveStore61(location.hostname,()=>localStorage)
function read(key){return store61.read(key)}
function write(key,o){return store61.write(key,o)}
""")
p.write_text(s)

# Load/reset the full slot even if the renderer was reused after exiting to menu.
sub("""    delete base_1.g.life60;delete base_1.g.life50;delete base_1.g.regionSeen;
    Object.assign(base_1.g, (0, base_1.initial)(), load ? (0, base_1.read)('save') : {});""",
    """    __aysuHome61.replaceSlot(base_1.g, (0, base_1.initial)(), load ? (0, base_1.read)('save') : {});""")
sub("Object.assign(base_2.g, (0, base_2.initial)(), (0, base_2.read)('checkpoint') || {});",
    "__aysuHome61.replaceSlot(base_2.g, (0, base_2.initial)(), (0, base_2.read)('checkpoint') || {});")
sub("""    if (base_1.g.quest[0] === 1 && !base_1.g.delivered)
        base_1.g.bag.buns = 1;""","    __aysuHome61.restoreBread(base_1.g);")
p.write_text(s)

# Cycle 02. Never use people as a step. Vaulting needs an explicit jump request.
span('            if (!a.air && !a.prep && !a.lock && pace > 1.15', '            if (a.prep > 0)', """            if(a.queued){
                a.queued=false
                if(pace>1.15){
                    const dx=Math.sin(wanted),dz=-Math.cos(wanted),g=base_1.g
                    const lip=support(g.x+dx*.64,g.z+dz*.64)
                    if(lip>a.height+.3&&lip<=1.08&&!blocked(g.x+dx*1.56,g.z+dz*1.56,.25,false,false,lip+.05)){
                        a.vault=lip;a.prep=.112
                    }
                }
            }
""")
span("            if (!drive &&\n                base_2.state.citizens?.some", "            if (!globalThis.__aysuRegion.inside", """            if(!drive&&Avenue61.body(base_2.g,x,z,r,base_2.state,world61,places60))return true;
""")
sub("            let walk = 0, activity = role;", "            const lastX61=p.x,lastZ61=p.z;let walk = 0, activity = role;")
sub("            p.where = key;", """            if(visible&&!base_1.g.drive&&!base_1.g.cruise&&Avenue61.approaching(p.x,p.z,{x:lastX61,z:lastZ61},base_1.g.x,base_1.g.z,.56)){
                p.x=lastX61;p.z=lastZ61;walk=0
            }
            p.where = key;""")
q=p.parent/'assets'/'places60.js'
d=q.read_text()
patch_venue("return {groups,hotspots,actors,darts,bulletin61,warmTargets,", "return {groups,hotspots,actors,pair,pairGroup,darts,bulletin61,warmTargets,")
q.write_text(d)
with (p.parent/'assets'/'grid61.js').open('a') as extra:
 extra.write('\n'+(src/'avenue.js').read_text())
p.write_text(s)

span('const phase = (j, t = base_1.state.signalClock', 'exports.walkLight = walkLight;',"""const phase=(j,t=base_1.state.signalClock||0)=>Avenue61.phase(j,t)
exports.phase=phase
function signal(j,h,t){return Avenue61.light(j,h,phase(j,t))}
const walkLight=(j,t)=>Avenue61.walk(phase(j,t))
""")
sub("((x / 48 + 2) * 4 + ((z - 18) / 42) * 5 + 2) % 28", "42-((x/48+2)*4+(z-18)/42*3.5)")
sub("x: -18, z: 18, offset: 10","x: -18, z: 18, offset: 35.5")
sub("p.looking < 0.56 || !(0, exports.walkLight)(c.j)","p.looking < 0.56 || !Avenue61.startWalk(phase(c.j))")
sub("(0, exports.phase)(c.j) > 26","!Avenue61.startWalk(phase(c.j))")
sub("(0, exports.phase)(l.j) > 27","!Avenue61.startWalk(phase(l.j))")
sub("const line = j.mid ? 3.7 : 8;", "const line = j.mid ? 4.97 : 11.95;")
span('            const v = (0, signals_1.phase)(j), h = v < 11;', '        }\n        for (let v of all) {', """            Avenue61.extend(j,(0,signals_1.phase)(j),dt,all)
""")
sub("const emergency = col === 1 && !v.yellow && line < (v.s * v.s) / 9 + 0.27 * v.s;", """const emergency = col===1&&!v.yellow&&v.s>.5&&line<v.s*v.s/9+.27*v.s;""")
p.write_text(s)

sub("                crossing: null,", "                crossing: null,duel61:null,impulse61:null,reaction61:0,balance61:100,")
sub("            if (p.calling > 0 || p.enchanted) {", """            const reaction61=(p.duel61||p.impulse61)?Avenue61.duel(p,base_1.g,base_1.state,dt,(x,z,ray)=>{
                if(ray)return !base_1.state.world?.collisionTest(x,z,.04,false,true,1)
                return findPath.free(x,z)&&!people.some(q=>q!==p&&Math.hypot(q.x-x,q.z-z)<.49)
            },base_1.toast):null
            if(reaction61){
                yaw=reaction61.yaw;walk=reaction61.walk;activity=walk?'walk':'chat'
                p.calling=Math.max(0,p.calling-dt)
            }else if (p.calling > 0 || p.enchanted) {""")
sub('            p.sleeping = night;', '            if(reaction61)p.label=reaction61.label;\n            p.sleeping = night;')
sub("              a.limbs[1].arm.rotation.x=-1.8*Math.sin(p.reaction61*7)","              // Recoil is composed with the guard below.")
sub("            if (greets) {\n                a.limbs[1].arm.rotation.x", "            Avenue61.responsePose(p,a)\n            if (greets) {\n                a.limbs[1].arm.rotation.x")
sub("                m.angry = !!r.angry;","""                m.angry = !!r.angry
                if(m.angry&&Avenue61.react(p,base_1.g,'insult')==='fight')response+=' Отойди, а то получишь!'""")
sub("            label = 'Ссора';","            label = 'Ссора';Avenue61.react(p,base_1.g,'insult')")
sub("            label = 'Принёс извинения';","            label = 'Принёс извинения';p.duel61=null;p.calling=0")
sub("function opening(p, m) {","""function opening(p, m) {
    if(p.duel61?.mode==='fight')return 'Стой! Ещё шаг, и я буду защищаться.'
    if(p.duel61?.mode==='flee')return 'Мне страшно. Не подходи ближе.'
    if(!m.angry&&p.stress>.52)return 'Мне нужно перевести дух. Ты видел, что только что случилось?'
""")
p.write_text(s)

sub('const people = routes.map(([name, role, id, path, text], index) => {','const people = [...routes,...Avenue61.neighbors].map(([name, role, id, path, text], index) => {')
sub('            resident: true,\n            profile:', '            resident: true,street61:Math.max(0,index-routes.length+1),\n            profile:')
sub('i < [9, 16, 24][base_1.opt.crowd]', 'p.street61 || i < [9, 16, 24][base_1.opt.crowd]')
sub('            if(reaction61)p.label=reaction61.label;',"""            if(p.street61&&m?.days?.street61!==base_1.g.day&&!walk&&!p.calling)p.label='Просит на ночлег'
            if(reaction61)p.label=reaction61.label;""")
sub("    if (!m.met && base_1.g.reputation >= 6)\n        return 'Так это", """    if(p.street61&&m.days.street61!==base_1.g.day)return (m.kindDay61?'Помню, как ты мне помог. ':p.text+' ')+'Не найдётся мелочи на ночлег? Или чего-нибудь поесть?'
    if(p.street61&&m.kindDay61===base_1.g.day)return 'Спасибо за помощь. Завтра с утра пойду искать работу.'
    if (!m.met && base_1.g.reputation >= 6)
        return 'Так это""")
sub('    h += stack(m.angry &&',"""    const request61=p.street61&&!m.angry&&allowed('street61')&&(0,base_1.dist)(p,base_1.g)<=2.9
    h += stack(request61&&base_1.g.money>=15&&act('coin61','Дать 15 ₽ на ночлег','HandHeart'),
        request61&&base_1.g.bag.apple>0&&act('snack61','Поделиться яблоком','Apple'),
        request61&&act('no61','Сейчас не могу помочь','MessageCircle'),m.angry &&""")
sub("        case 'greet':\n            bond = 8;", """        case 'coin61': case 'snack61': case 'no61': {
            const outcome=Avenue61.request(p,m,base_1.g,cmd)
            if(!outcome)return
            ;[bond,value,fame,label,response]=outcome
            break
        }
        case 'greet':
            bond = 8;""")
sub("response = answer[i];","response = answer[i]||p.text;")
sub("    talkCitizen(i, response);","""    if(cmd==='no61'&&p.duel61?.mode==='fight'){
       (0,base_1.toast)(p.name+' замахивается · отойди или поставь блок',2300)
       return
    }
    talkCitizen(i, response);""")
sub("            else if (role === 'sit' || role === 'fish' || role === 'chat') {","            else if (!p.street61&&(role === 'sit' || role === 'fish' || role === 'chat')) {")
p.write_text(s)

sub("n = face ? 40 : young ? 24 : 18,", "n = face ? 40 : part==='head'&&!side?30:young?24:18,")
sub("z + d * v + nose - org.z", "z+d*v+nose-org.z+(part==='head'&&!back&&!side?Avenue61.relief(u,y,id,variant):0)")
sub("head.scale.x = 0.95 + (variant % 5) * 0.025;", """head.scale.x = .94+(variant%5)*.026
        head.scale.y = .975+((variant*7)%5)*.012
        head.scale.z = .959+((variant*3)%7)*.013
        torso.scale.x = .961+((variant*13)%6)*.016
        const complexion=[0xf7eee3,0xf5dfce,0xfff6ef,0xeac7ad,0xf7e3d7]
        if(!face)mat.color.set(complexion[(variant+id)%5])""")
sub("let m = new T.Mesh((0, BufferGeometryUtils_js_1.mergeGeometries)(pieces), material);", """const joined=(0,BufferGeometryUtils_js_1.mergeGeometries)(pieces)
        const hand=parts.find(v=>v.fore===node)
        if(hand){
            const pos=joined.attributes.position,grip=pos.clone()
            for(let i=0;i<pos.count;i++)grip.setXYZ(i,...Avenue61.curl(pos.getX(i),pos.getY(i),pos.getZ(i),hand.s))
            joined.morphAttributes.position=[grip]
        }
        let m = new T.Mesh(joined,material)
        if(hand)hand.gripMesh=m;""")
sub("    function animate(dt, t, speed = 0, fishing = false, role = '', motion = null) {","""    let grasp61=0, attention61=0
    function animate(dt, t, speed = 0, fishing = false, role = '', motion = null) {
        if(face){
          const target=base_1.state.pose61==='punch'||base_1.state.block61?1:
            fishing||role==='driver'||(base_1.g.kit61?.selected||0)>0 ? .52:.064
          grasp61+=(target-grasp61)*(1-Math.exp(-22*dt))
          for(const part of limbs)if(part.gripMesh)part.gripMesh.morphTargetInfluences[0]=grasp61
        }""")
sub("        if (motion)\n            (0, movement_1.pose)", """        const stride61=Avenue61.sway(phase,m,running)
        hips.rotation.z=stride61
        torso.rotation.z=-stride61*.7
        head.rotation.z=-stride61*.3
        if(!role||role==='walk'||role==='run'){
            torso.rotation.x+=Math.sin(t*2.18+variant)*.012*(1-m)
            for(const l of limbs){
                const swing=Math.sin(phase+.28)*l.s
                l.fore.rotation.x-=m*(.11+.12*running)*(1+swing)
                l.foot.rotation.x+=Math.max(0,swing)*m*.096
                l.arm.rotation.z+=l.s*.039*(1-m)
            }
        }
        if(!face&&role!=='driver'){
           const dx=base_1.g.x-root.position.x,dz=base_1.g.z-root.position.z
           const turn=dx*dx+dz*dz<12?Avenue61.turn(base_1.g.x,base_1.g.z,root.position.x,root.position.z,root.rotation.y):0
           attention61+=(turn-attention61)*(1-Math.exp(-dt*5))
           head.rotation.y+=attention61*(1-.6*m)
        }
        if (motion)
            (0, movement_1.pose)""")
sub("arm.rotation.x = -0.21;\n                arm.rotation.z = s * 0.14;", """const beat61=.5+.5*Math.sin(2.6*t+variant+1.4*s)
                arm.rotation.x=-.19-.3*beat61*beat61
                arm.rotation.z=s*(.11+.18*beat61)
                fore.rotation.z=-s*.21*beat61""")
sub("        const blink = Math.max(0, 1 - Math.abs(cycle - 2.6) / 0.114);","""        const blink = Avenue61.beat(cycle,2.498,2.588,2.746);""")
sub("0.34 + 0.25 * Math.sin(t * 1.11) + blink * 0.26;", """0.32 + .16*Math.sin(t*1.11)+blink*.26+(base_1.g.incident?.activeRemaining>0?.19:0);""")
p.write_text(s)

sub("                    opacity: 0.26,\n                    depthWrite: false,\n                    metalness: 0.25,", """                    opacity: 0.21,
                    depthWrite: false,
                    forceSinglePass:true,
                    metalness: 0.08,""")
sub("        m.castShadow = i < 2;\n        m.receiveShadow = i < 2;", """        m.castShadow=i<2;m.receiveShadow=i<2
        m.userData.bodyClass61=i
        if(i===3)m.name='glazing'""")
p.write_text(s)

sub("    const skin61=await import('three')","    const skin61=await import('three')\n    globalThis.Avenue61.coat=skin61.MeshPhysicalMaterial")
p.write_text(s)

sub('globalThis.Avenue61.coat=skin61.MeshPhysicalMaterial', 'globalThis.Avenue61.coat=skin61.MeshPhysicalMaterial;globalThis.Avenue61.graphics=skin61')
span('        // Baked traffic geometry mixes several materials. Never warp it.', '    function crash(speed, blocked, police)', """        const state=globalThis.Avenue61.dentTraffic(other,nx,nz,shock)
        dent(other.model,state)
    }
""")
sub('    function dent(car, d) {','    const damageStamped61=new WeakMap();\n    function dent(car, d) {')
sub('        const key=JSON.stringify(zones);',"""        const key=zones.length?JSON.stringify(zones):''
        if(damageStamped61.get(car)===key)return
        damageStamped61.set(car,key)
        globalThis.Avenue61.fracture(car,zones)""")
span('            // Imported body panels are explicitly tagged.', '            if(!geometry.has(panel))', """            if(imported){
                if(!panel.userData.damageable)continue
            }else if(!(panel.userData.bodyClass61<3||panel.userData.trim61||panel.material===car.userData.paint))continue
            else if(panel.position.lengthSq()>.0001||Math.abs(panel.scale.x-1)+Math.abs(panel.scale.y-1)+Math.abs(panel.scale.z-1)>.001)continue
""")
span('                const x=orig[3*i],y=orig[3*i+1],z=orig[3*i+2];let dx=0,dy=0,dz=0;', '            p.needsUpdate=true;',"""                globalThis.Avenue61.crush(p,i,orig[3*i],orig[3*i+1],orig[3*i+2],zones)
            }
""")
p.write_text(s)

sub("env),base_2.toast,base_2.save);\n    globalThis.__aysuWorld61Active","env),base_2.toast,base_2.save,base_2.cue);\n    globalThis.__aysuWorld61Active")
sub("            case 'delivery':\n                chime([76, 71]", """            case 'musicGarden61':
                chime(n,.39)
                break
            case 'delivery':
                chime([76, 71]""")
q=p.parent/'assets'/'places60.js'
d=q.read_text()
assert d.count("const line=h?'E · '")==1 and d.count("        interact()\n     }")==1
d=d.replace("const line=h?'E · '","const melody=globalThis.__aysuWorld61Active?.gardenHint();const line=melody?'E · '+melody:h?'E · '")
d=d.replace("        interact()\n     }","        if(!globalThis.__aysuWorld61Active?.playGarden())interact()\n     }")
q.write_text(d)
p.write_text(s)

sub("(base_1.state.panel === 'relics' && e.code === 'KeyX')", "(base_1.state.panel === 'relics' && !e.repeat && (e.code === 'KeyR' || e.code === 'KeyX'))")
sub("    if(e.code==='KeyX')act('city:armory')\n    if(e.code==='KeyR')act('city:reload')","""    if(!e.repeat&&(e.code==='KeyX'||e.code==='KeyR')){
        act(e.code==='KeyR'&&globalThis.__aysuKit61.reloadable()?'city:reload':'city:armory')
    }""")
sub("        else if (op === 'armory')","""        else if(op==='counter61')globalThis.__aysuKit61.open(true)
        else if (op === 'armory')""")
sub("        ['Снаряжение', 'X'],","        ['Оружие', 'R / X'],")
sub("        ['Перезарядка', 'R'],","        ['Перезарядка неполного магазина', 'R'],")
sub("tool('armory','Снаряжение · X','BriefcaseBusiness')+","""'<button class="hudbtn glass gearShortcut61" title="Оружие · X" aria-label="Оружие" data-do="city:armory"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h20v5h-9v4H9l-1 5H3l2-9H2zm7 5v4m8-9V4m-11 4h5"/></svg><span>Оружие</span></button>'+""")
sub("<span><kbd>R</kbd>Оружие</span><span><kbd>F</kbd>Эффект</span>", """<span><kbd>'+ (globalThis.__aysuKit61.reloadable()?'X</kbd>Оружие</span><span><kbd>R</kbd>Перезарядка':'R</kbd>Оружие')+'</span><span><kbd>F</kbd>'+(base_2.g.kit61?.selected>=4?'Выстрел':'Удар')+'</span>""")
s=s.replace("'city:armory', 'Снаряжение', 'BriefcaseBusiness'", "'city:armory', 'Оружие', 'BriefcaseBusiness'")
s=s.replace("Снаряжение открывается клавишей X. F — удар или выстрел, R — перезарядка.","R или X открывает оружие. Если в магазине не хватает патронов и есть запас, R перезаряжает. F — удар или выстрел.")
p.write_text(s)

# Cycle 03. Sharpen only resolved, locally consistent texture detail. Do not
# resample the UI or add a full-screen copy to the native low preset.
sub("    { res: 85, hdTextures: false, textureTier: 0, anisotropy: 4,", "    { res: 100, hdTextures: false, textureTier: 0, anisotropy: 8,")
sub("    bright: 100,", "    bright: 100, sharpness61:58,")
sub("        slide('bright', 'Яркость', 65, 140) +", """        slide('bright', 'Яркость', 65, 140) +
        slide('sharpness61','Резкость при сглаживании и эффектах',0,100,'%',1) +""")
span('        let ratio = (Math.min(2, devicePixelRatio)', '        let w = Math.max(1, Math.floor(innerWidth * ratio))', """        const ratio=Avenue61.pixelRatio(innerWidth,innerHeight,devicePixelRatio,base_2.opt,renderScale,renderer.capabilities.maxTextureSize)
""")
span("                const next = Math.max(.5, Math.min(1, renderScale", "                if (next !== renderScale)", """                const next=Avenue61.adjustScale(renderScale,slowFrames,measuredFrames)
""")
sub("            smoothAA: { value: 0 },","            smoothAA: { value: 0 }, edgeStrength61:{value:.58},")
legacy61,s=s.split("            smoothAA: { value: 0 }, edgeStrength61:{value:.58},")
sub(" uniform float intensity,level,aspect,time,rain,tanHalf,daylight,smoothAA;"," uniform float intensity,level,aspect,time,rain,tanHalf,daylight,smoothAA,edgeStrength61;")
sub("        u.smoothAA.value = base_1.opt.aa ? 1 : 0;", """        u.smoothAA.value = base_1.opt.aa ? 1 : 0;
        u.edgeStrength61.value=Math.max(0,Math.min(1,(base_1.opt.sharpness61??58)*.01));""")
sub(" if(smoothAA>.5){"," if(smoothAA>.5||edgeStrength61>.001){")
span("    if(level>1.5){\n      vec3 detail=c-.25*(l+r+b+t);", " }\n if(level>.5){\n vec2 sc", """    vec3 lo=min(c,min(min(l,r),min(b,t))),hi=max(c,max(max(l,r),max(b,t)));
    float contrast=luma(hi-lo);
    float lx=abs(luma(l-r)),ly=abs(luma(t-b));
    vec3 centre=mix(c,lx>ly?(b+t)*.5:(l+r)*.5,.125*smoothAA*smoothstep(.07,.32,min(lx,ly)));
    float gain=edgeStrength61*(1.-.8*smoothstep(.064,.32,contrast));
    vec3 detail=centre-.25*(l+r+b+t);
    vec3 margin=min((hi-lo)*.19,vec3(.018));
    c=max(vec3(0.),clamp(centre+gain*detail,lo-margin,hi+margin));
""")
s=legacy61+"            smoothAA: { value: 0 }, edgeStrength61:{value:.58},"+s
p.write_text(s)

sub("        return new T.MeshStandardMaterial({ map: m, normalMap: n, roughness: 0.84 });","""        m.wrapS=m.wrapT=n.wrapS=n.wrapT=T.RepeatWrapping
        return Avenue61.masonry(new T.MeshStandardMaterial({map:m,normalMap:n,roughness:.81}),t===tex.red_brick);""")
p.write_text(s)

sub("scene.fog.far=base_2.opt.far*(1-veil*.78)","scene.fog.far=(base_2.opt.far+198*(1-veil))*(1-veil*.78)")
sub("scene.fog.color.set(0x27374a).lerp(new T.Color(0xc6d0d5), day);","scene.fog.color.set(0x27374a).lerp(new T.Color(0xad9280).lerp(new T.Color(0x8194a1),noon).lerp(new T.Color(0xa1abb2),veil),day);")
p.write_text(s)

sub("function impacts(scene, solids) {","function impacts(scene, solids) {\n    const panels61=Avenue61.panels(scene)")
sub("        wait = Math.max(0, wait - dt);\n        shake *=", "        panels61.step(dt)\n        wait = Math.max(0, wait - dt);\n        shake *=")
sub("        debris.length = 0;","        panels61.clear()\n        debris.length = 0;")
sub("        globalThis.Avenue61.fracture(car,zones)","""        panels61.release(car,zones,car.userData.damageZones)
        globalThis.Avenue61.fracture(car,zones)""")
sub("                globalThis.Avenue61.crush(p,i,orig[3*i],orig[3*i+1],orig[3*i+2],zones)","""                const x=orig[3*i],z=orig[3*i+2]
                if(panel.userData.plate61&&Avenue61.lost(zones,Math.sign(z))){
                    p.setXYZ(i,0,.46,0);continue
                }
                if(panel.userData.light61&&zones.some(q=>q.power>.62&&q.z*z>3.2&&Math.abs(q.x-Math.sign(x)*.68)<.76)){
                    p.setXYZ(i,0,.42,0);continue
                }
                globalThis.Avenue61.crush(p,i,x,orig[3*i+1],z,zones)""")
p.write_text(s)

sub("        [147, 42, 52],\n        [207, 43, 48, 0, 4, 40],\n        [224, 46, 54, 0, 1, 41, 0, 219],","""        [147, 37, 46],
        [207, 37, 43, 0, 4, 40],
        [224, 42, 49, 0, 1, 41, 0, 219],""")
sub("    const emote = face &&", """    if(face)head.scale.set(1.094,1.046,1.063)
    else{head.scale.x*=1.032;head.scale.z*=1.024}
    const emote = face &&""")
sub("let half = 17 * Math.pow(Math.max(0.001, 1 - u * u), 0.69);","let half = 18.9 * Math.pow(Math.max(0.001, 1 - u * u), 0.69);")
sub("Math.sin(t * 1.76) * 0.47 + Math.sin(t * 0.84) * 0.59","Avenue61.glance(t)")
sub("let grasp61=0, attention61=0","let grasp61=0, attention61=0, jog61=0, nod61=0, scan61=0")
sub("""        movement += (Math.min(speed / 1.75, 1) - movement) * Math.min(dt * 11, 1);
        const running = Math.min(Math.max(0, (speed - 2) / 3), 1), m = movement;
        phase += dt * (speed > 0 ? 6 + speed * 1.6 : 0);""","""        movement=Avenue61.follow(movement,Math.min(speed/1.75,1),11,dt)
        jog61=Avenue61.follow(jog61,Math.min(Math.max(0,(speed-2)/3),1),9,dt)
        const running=jog61,m=movement
        phase+=dt*m*(6+Math.min(speed,6)*1.6)""")
sub("        if (motion)\n            (0, movement_1.pose)", """        if(role!=='driver'){
           const speaking=role==='chat',seed=variant*1.735+id
           const scan=Avenue61.glance(t,face?0:seed)
           const breath=Math.sin(t*2.26+seed)
           const listen=speaking?.079*Math.sin(t*5.23+seed)*(.56+.44*Math.sin(t*1.8)):0
           scan61=Avenue61.follow(scan61,scan*(speaking?.072:.19),6,dt)
           nod61=Avenue61.follow(nod61,listen+breath*.012,10,dt)
           head.rotation.y+=scan61*(1-.8*m)
           head.rotation.x+=nod61+.023*m*Math.sin(phase*2+.4)
           torso.rotation.y+=scan61*.26*(1-m)
           for(const l of limbs){
              const b=Math.sin(phase-.46)*l.s
              if(!fishing&&(!role||role==='walk'||role==='run')){
                 l.arm.rotation.x+=b*.061*m+.022*breath*(1-m)
                 l.fore.rotation.z-=l.s*(.077+.18*running)*(1+b*.43)*m
                 l.fore.rotation.x-=.047*breath*(1-m)
              }
           }
        }
        if (motion)
            (0, movement_1.pose)""")
p.write_text(s)

sub("   const hit=target(w)\n   if(hit&&!w.capacity", """   const hit=target(w)
   if(hit?.tag!=='range'&&(w.capacity||hit?.tag==='resident'||hit?.tag==='officer')){
      Avenue61.witnesses(state.citizens,g,hit?.o,!!w.capacity,(p,r)=>{
        const n=Math.ceil(r/.62)
        for(let i=1;i<n;i++)if(state.world.collisionTest(g.x+(p.x-g.x)*i/n,g.z+(p.z-g.z)*i/n,.04,false,true,1.32))return false
        return true
      })
   }
   if(hit&&!w.capacity""")
sub("    if(!m.angry&&p.stress>.52)", """    if(!m.angry&&m.seenFight61===base_1.g.day)return m.trust>=25?
      'Отабек, я за тебя переживаю. Давай отойдём в сторону и спокойно поговорим о том, что случилось.' :
      'После того, что ты устроил у меня на глазах, давай держать дистанцию.'
    if(!m.angry&&p.stress>.52)""")
p.write_text(s)

sub("    function blocked(x, z, r, drive = false, checkCamera = false, feet = 0) {","""    function blocked(x, z, r, drive = false, checkCamera = false, feet = 0,contact61=null) {""")
sub("Avenue61.body(base_2.g,x,z,r,base_2.state,world61,places60)","Avenue61.body(base_2.g,x,z,r,base_2.state,world61,places60,contact61)")
sub("function locomotion(solids, blocked,near61) {","""function locomotion(solids, blocked,near61,person61) {
    const obstacle61={hit:false}
    const clear61=(x,z)=>!blocked(x,z,.25,false,false,a.height)&&support(x,z,.25)<=a.height+.005""")
sub("                p.x=lastX61;p.z=lastZ61;walk=0","""                const vx=p.x-lastX61,vz=p.z-lastZ61,dist=Math.hypot(vx,vz)
                p.x=lastX61;p.z=lastZ61
                let pass=false
                if(!p.street61&&!p.crossing&&!p.duel61&&dist>.00001){
                   for(const sign of [1,-1]){
                     const x=p.x+sign*vz,z=p.z-sign*vx
                     if(!Avenue61.approaching(x,z,p,base_1.g.x,base_1.g.z,.56)&&findPath.free(x,z)&&
                       !people.some(q=>q!==p&&(q.x-x)**2+(q.z-z)**2<.285)){
                       p.x=x;p.z=z;pass=true;break
                     }
                   }
                }
                if(!pass)walk=0""")
p.write_text(s)

sub("        base_1.state.signalClock += dt;","""        base_1.state.signalClock += dt;
        Avenue61.clearCrossings(signals_1.junctions,base_1.state.citizens,base_1.state.signalClock,dt)""")
sub("v.free = !gate || v.line > 18 || space(v, gate);","v.free = !gate || v.line > 18 || (!gate.j.occupied61 && space(v, gate));")
p.write_text(s)

sub("locomotion)(solids, blocked,localSolids60)","locomotion)(solids, blocked,localSolids60,(x,z,contact)=>Avenue61.body(base_2.g,x,z,.25,base_2.state,world61,places60,contact))")
sub("""            moveAxis('x', 'vx');
            moveAxis('z', 'vz');""","""            if(!a.air&&!a.prep&&(a.vx||a.vz)&&person61(base_1.g.x+a.vx*h,base_1.g.z+a.vz*h,obstacle61)){
                // Handle a diagonal approach as a single vector, even if X
                // alone would not yet be blocked. Keep only tangent speed.
                const x=base_1.g.x,z=base_1.g.z
                Avenue61.slide(base_1.g,obstacle61,a.vx,a.vz,h,clear61)
                a.vx=(base_1.g.x-x)/h;a.vz=(base_1.g.z-z)/h
            }else{
                moveAxis('x','vx')
                moveAxis('z','vz')
            }""")
p.write_text(s)

sub("""                a.vx += (0, base_1.clamp)((targetX - a.vx) * blend, -13 * grip * h, 13 * grip * h);
                a.vz += (0, base_1.clamp)((targetZ - a.vz) * blend, -13 * grip * h, 13 * grip * h);""","""                // Clamp total acceleration, not the individual axes. The
                // old clamp curved a straight sprint toward the nearest diagonal.
                const ax=(targetX-a.vx)*blend,az=(targetZ-a.vz)*blend
                const gain=Math.min(1,13*grip*h/Math.max(.000001,Math.hypot(ax,az)))
                a.vx+=ax*gain
                a.vz+=az*gain""")
p.write_text(s)

harbour=Path('release61/harbour')
for file in ('harbour.js','harbour.bin','concept.bin'):
    (p.parent/'assets'/file).write_bytes((harbour/file).read_bytes())
f=p.parent/'index.html'
tag='<script src="assets/grid61.js'
assert f.read_text().count(tag)==1
f.write_text(f.read_text().replace(tag,'<script src="assets/harbour.js"></script>'+tag))
f=p.parent/'licenses.txt'
f.write_text(f.read_text()+'\n'+(harbour/'assets.txt').read_text())
sky='    const sky = (0, city_1.atmosphere)(scene, tex, hidden, fx.reflect);'
sub(sky,"    await Harbour61.load(await import('three'),tex,base_2.opt);\n"+sky)
p.write_text(s)

def harbour_fallback(begin,end,condition):
    start=s.index(begin)
    old=s[start:s.index(end,start)]
    sub(old,'        if (!('+condition+')) {\n'+''.join('    '+row+'\n' for row in old.splitlines())+'        }\n')

harbour_fallback('        const b = (u, y, v, w, h, d, c) => box(x + u,','        if (parent === scene) {',
    "Harbour61.place(put,'painted_wooden_bench',x,.058,z,2,.918,.55,r,parent)")
harbour_fallback('        pole(x, 2.13, z, 0.094,','    }\n    for (let x = -103;',
    "z===1.25 && Harbour61.place(put,'street_lamp_01',x,.054,z,.86,4.65,.46)")
harbour_fallback('        pole(x, 0.49, z, 0.11, 0.96,','        if (!parent) {',
    "Harbour61.place(put,'outdoor_table_chair_set_01',x,.06,z,.94,1.04,2.46,Math.PI/2,parent)")
harbour_fallback('        box(x, 0.3, 5.1, 2.8,','        solid(x, 5.1, 2.94,',
    "Harbour61.place(put,'planter_box_01',x,.053,5.1,2.8,.63,.96)")
anchor='        solid(x, 5.1, 2.94, 1.07, 0.91);'
sub(anchor,"""        if (Harbour61.has('planter_box_01'))
            for (let j=-2;j<=2;j++)
                Harbour61.place(put,'flower_gazania',x+.484*j,.58,5.1+.11*Math.sin(j*5),.65,.46+.07*Math.cos(x+j),.63,j*2)
"""+anchor)
p.write_text(s)

anchor="    const parked = [[12, 14.31]];"
sub(anchor,"""    function monument61(key,x,z,y,w,h,d,rotation,diameter,title) {
        if (!Harbour61.place(put,key,x,y,z,w,h,d,rotation)) return
        const foot=.055
        pole(x,foot+.055,z,diameter,.11,0x564f48)
        pole(x,foot+.129,z,diameter*.914,.038,0xb69252)
        pole(x,(foot+.15+y-.084)/2,z,diameter*.88,y-foot-.234,0x304042)
        pole(x,y-.069,z,diameter*.93,.03,0xae8a48)
        pole(x,y-.027,z,diameter*.96,.054,0x455457)
        const plaque=document.createElement('canvas')
        plaque.width=512;plaque.height=116
        const ctx=plaque.getContext('2d')
        ctx.fillStyle='#32271d';ctx.fillRect(0,0,512,116)
        ctx.strokeStyle='#c89c62';ctx.lineWidth=5;ctx.strokeRect(5,5,502,106)
        ctx.fillStyle='#ffe2a5';ctx.textAlign='center';ctx.font='bold 46px Georgia,serif'
        ctx.fillText(title,256,74,470)
        const map=new T.CanvasTexture(plaque);map.colorSpace=T.SRGBColorSpace
        const plate=new T.MeshStandardMaterial({map,roughness:.52,metalness:.22})
        const width=Math.min(diameter*.58,1.13)
        put(plane,plate,x,y*.54+.05,z+diameter*.445,width,width*.227,1,0xffffff,0,0,false)
        solid(x,z,diameter,diameter,y+h)
        shade(x,z,diameter*1.84,diameter*1.84)
    }
    monument61('bronze_whale_statue',-2.89,3.89,.71,1.72,1.99,2.54,-1.18,1.86,'ВОЛНА')
    monument61('bronze_ray_statue',29.7,3.38,.84,2.56,2.13,1.94,.3,1.94,'ТЕЧЕНИЕ')
    monument61('horse_statue_01',-32,183,.99,2.86,3.93,1.96,-.38,2.98,'ВЕТЕР С ГОР')
    monument61('concrete_cat_statue',-68.25,6.66,.57,.32,.62,.55,2.71,.78,'СТОРОЖ')
"""+anchor)
p.write_text(s)

anchor="    kiosk(-4.5, 10.74, 'У ОЗЕРА', 0xba5538);"
sub(anchor,"""    if (Harbour61.place(put,'CoffeeCart_01',-4.04,.057,10.27,2.48,1.97,1.23,Math.PI)) {
        box(-4.5,2.747,10.74,4.28,.195,2.45,0x303c39)
        box(-4.5,1.36,11.795,3.96,2.64,.082,0x21312e)
        sign(-4.5,9.65,'КОФЕ У ОЗЕРА','#29483f')
        solid(-4.5,10.74,4,2.16,2.86)
        shade(-4.04,10.27,3.66,2.2)
    } else {
    """+anchor+"""
    }
    function streetProp61(key,x,z,w,h,d,yaw=0) {
        if (!Harbour61.place(put,key,x,.054,z,w,h,d,yaw)) return
        solid(x,z,w,d,h)
        shade(x,z,w*1.88,d*1.92)
    }
    for (let x of [-88,-54,-30,-10,22,41,71,90])
        streetProp61('fire_hydrant',x,12.28,.375,1.02,.411,.13*x)
    for (let x of [-61,-24,26,59,84])
        streetProp61('metal_trash_can',x,9.94,.72,.934,.57,x*.26)
    for (let i=0;i<4;i++)
        streetProp61('barrel_03',-61.96+(i%2)*.78,6.59+Math.floor(i/2)*.76,.71,1.01,.71,i*1.73)
    for (let i=0;i<19;i++) {
        const x=-96+i*10.58,k=.74+.38*Math.sin(i*4.1)
        if (Math.abs(x-9)>5)
            Harbour61.place(put,'rock_09',x,-.92,-2.71-1.57*Math.cos(i*2.9),2.11*k,1.12*k,4.7*k,i*2.64)
    }""")
sub("row('store', 'Купить продукты', 'ShoppingCart'), p.id === 'market' &&",
    "row('store', 'Купить продукты', 'ShoppingCart'), p.id==='stand' && (0, base_1.button)('coffee','Кофе с собой · 65 ₽','Coffee'), p.id === 'market' &&")
a='        box(-70 + i * 1.65, 0.46, 109.89, 1.55, 0.95, 0.96, 0x926637);'
sub(a,"""        if (Harbour61.has('wooden_crate_01')) {
            for (let j=0;j<2;j++)
                Harbour61.place(put,'wooden_crate_01',-70+i*1.65,.05+j*.5,109.89,1.56,.51,.966)
        } else {
    """+a+"""
        }""")
p.write_text(s)

sub('    0x426999, 0xf9fcfc,','    0x426999, 0xf9fcfc, 0x9c2724, 0x161e27, 0xdedbc9, 0xc52d16,')
sub('    const paths = [\n        route(-96, 18, 192, 126, false),',"""    if (Harbour61.has('gt')) models[12]=bake((0, car_1.sedan)(exports.colors[12],env,'gt'),env)
    const paths = [
        route(-96, 18, 192, 126, false),""")
sub('const variant = patrol ? 8 : (j + i * 3) % 8;',
    'const variant = patrol ? 8 : models[12] && i===1 && j===1 ? 12 : (j + i * 3) % 8;')
anchor='    const harbourLights = (0, skyline_1.skyline)(scene, tex, blocks, solids);'
sub(anchor,"""    // Append the showroom demonstrator so existing saved vehicle keys keep their meaning.
    if (Harbour61.has('gt')) {
        parked.push([28,14.31,12])
        solid(28,14.31,4.48,2,1.4)
        solids.at(-1).slot='c'+(parked.length-1)
    }
"""+anchor)
sub("""    const curb = parked.map(([x, z], i) => {
        let m = models[1 + ((i * 3) % 7)].clone();""","""    const curb = parked.map(([x, z, special], i) => {
        const kind=special??(1+((i*3)%7));
        let m = models[kind].clone();""")
sub('            kind: 1 + ((i * 3) % 7),','            kind,')
sub('        a.position.set(0.405, seatHeight(v.kind, i === 8 ? 2 : variants[i]), -0.07);',"""        a.position.set(v.kind===12?0:.405, seatHeight(v.kind, i === 8 ? 2 : variants[i]), v.kind===12?.15:-.07);""")
sub('seat: local(v, 0.405, -0.07),','seat: v.kind===12 ? local(v,0,.15) : local(v, 0.405, -0.07),')
sub('            at(player.root, local(v, 0.402, -0.058), seatHeight(base_1.g.car.kind ?? 4, 0));',"""            const modelId=base_1.g.car.kind ?? base_1.g.activeModel ?? 4
            at(player.root, modelId===12 && Harbour61.has('gt')?local(v,0,.15):local(v, .402,-.058),seatHeight(modelId,0));""")
sub('    const x = g.x + (driving ? (-.405 * rightX + .11 * fx) : 0),',"""    const sport=driving && (g.car?.kind ?? g.activeModel)===12 && globalThis.Harbour61?.has('gt')
    const x = g.x + (driving ? (sport?.29*fx:-.405 * rightX + .11 * fx) : 0),""")
sub('(-.405 * rightZ + .11 * fz) : 0), y = driving ?', '(sport?.29*fz:-.405 * rightZ + .11 * fz) : 0), y = sport?1.095:driving ?')
anchor='            const k = v.kind === 1 || v.kind === 6 ? 0.82 : 1;'
sub(anchor,"""            if (v.kind===12) {
                for (const sign of [-1,1]) light(sign*.38,-1.918,1.14,.38,v.brake?.065:.022,v.brake?on:off)
                if (v.turn && t%.81<.423) light(-v.turn*.69,-1.71,1.15,.104,.05,amber)
                continue
            }
"""+anchor)
p.write_text(s)

sub('        box(x, 0.927, z - 1.14, 3.986, 0.1, 0.1, bronze);',
    "        if (x!==-4.5 || !Harbour61.has('CoffeeCart_01')) box(x, 0.927, z - 1.14, 3.986, 0.1, 0.1, bronze);")
a='function seatHeight(kind, person) {'
sub(a,a+"""
 if (kind===12 && globalThis.Harbour61?.has('gt')) return -.356+[0,.076,-.023,-.079][person]""")
p.write_text(s)

# Cycle 05 · Keep the original save and UI command dispatch.
cycle=Path('release61')
assets=p.parent/'assets'
(assets/'lights05.js').write_bytes((cycle/'lights05.js').read_bytes())
f=p.parent/'index.html'
tag='<script src="assets/places60.js'
assert f.read_text().count(tag)==1
f.write_text(f.read_text().replace(tag,'<script src="assets/lights05.js"></script>'+tag))
with (p.parent/'style.css').open('a') as style:
    style.write("""
.lightBook{background:linear-gradient(110deg,#174341,#183236);border:1px solid #47726a;border-radius:14px;margin:8px 0;padding:15px 17px;color:#faf4e6}
.lightBook b{float:right;color:#ffce7f;font-variant-numeric:tabular-nums}
.lightBook small{display:block;color:#c2d4d1;font-weight:500}
.lightTrack{height:6px;border-radius:8px;margin:12px 0 9px;background:#0a2026;overflow:hidden}
.lightTrack i{display:block;height:100%;background:linear-gradient(90deg,#77cbb5,#ffd38a)}
""")
sub('    if (!base_2.g.festival)\n        s +=',"""    s+=Lights05.book(base_2.g,base_2.button,false)
    if (!base_2.g.festival)
        s +=""")
sub("        case 'journal':\n            journal();","""        case 'book05':
            (0,base_2.panel)('book05','Истории города',Lights05.book(base_2.g,base_2.button,true))
            break
        case 'journal':
            journal();""")
sub("base_2.g.target = base_2.poi[base_2.g.quest.findIndex((q) => q !== 2)]?.id || 'lena';",
    """const next05=base_2.g.quest.findIndex(q=>q!==2)
            base_2.g.target=next05<0?'lena':Lights05.next(base_2.g,next05);""")
sub('    let left = Math.ceil((0.25 - (base_2.g.km - base_2.g.startKm)) * 1000);',
    '    let left = Math.ceil((.25 - (base_2.g.km - base_2.g.startKm))*1000 - 1e-8);')
sub("        case 'complete':\n            base_2.g.quest[i] = 2;","""        case 'complete':
            if(base_2.g.quest[i]!==1||!Lights05.ready(base_2.g,i))return
            base_2.g.quest[i] = 2;""")
sub("        case 'accept':\n            base_2.g.quest[i] = 1;","""        case 'accept':
            if(base_2.g.quest[i]!==0)return
            base_2.g.quest[i] = 1;""")
sub("        case 'festival':\n            base_2.g.festival = true;","""        case 'festival':
            if(base_2.g.festival||!base_2.g.quest.every(q=>q===2))return
            base_2.g.festival = true;""")
sub("            base_2.g.target = 'park';\n            change(60,", """            base_2.g.target = 'gallery05';
            change(60,""")
sub("main('close', 'Остаться в городе', 'Sun')","""stack('<p>Лейла протягивает конверт с негативами. «У Северного парка открывают галерею. Давай соберём там истории всех, кто нам помог?»</p>',btn('book05','Огни Айсу · журнал заданий','BookOpen'),main('close','Остаться в городе','Sun'))""")
life05=assets/'life50.js'
d=life05.read_text()
assert d.count('d.work.index++;if(correct)')==1
d=d.replace('d.work.index++;if(correct)','d.work.index++;Lights05.get(g).work=Math.max(Lights05.get(g).work||0,d.work.index);if(correct)')
life05.write_text(d)
p.write_text(s)

sub('    base_2.state.near = options[0];','    base_2.state.near = Lights05.primary(base_2.g,options);')
sub("""    set('action', !base_2.state.swapping && action && !base_2.state.fish""","""    if(!action && options.length && !base_2.g.drive) {
        set('action',(0,base_2.button)('more','Рядом · Q','Ellipsis','circle'))
        return
    }
    set('action', !base_2.state.swapping && action && !base_2.state.fish""")
sub('    let p = selected || (0, rp_1.nearest)();','    let p = selected || Lights05.primary(base_2.g,(0,rp_1.nearby)());')
sub('            const focus = visible &&\n                proximity < 1.48 &&',
    '            const focus = visible && base_1.g.follow===i &&\n                proximity < 1.48 &&')
sub('Avenue61.approaching(p.x,p.z,{x:lastX61,z:lastZ61},base_1.g.x,base_1.g.z,.56)',
    'Avenue61.approaching(p.x,p.z,{x:lastX61,z:lastZ61},base_1.g.x,base_1.g.z,p.duel61?.56:.94)')
sub('Avenue61.approaching(x,z,p,base_1.g.x,base_1.g.z,.56)','Avenue61.approaching(x,z,p,base_1.g.x,base_1.g.z,.94)')
d=life05.read_text()
assert 't>nextCall&&d.phone' in d and "['Телефон: '+" in d
d=d.replace('t>nextCall&&d.phone','t>nextCall&&Lights05.calls(g)&&d.phone')
d=d.replace("['Телефон: '+","""['Мила · позвонить',()=>call(),!d.phone],
 ['Входящие Милы · '+(Lights05.calls(api.g())?'включены':'выключены'),()=>{
    const s=Lights05.get(api.g());s.calls=!s.calls;nextCall=performance.now()+90000;persist();activities()
 }],['Телефон: '+""")
life05.write_text(d)
p.write_text(s)

# venues05 · use the same actor system, scene, collisions and E/touch handling as the office
with (assets/'lights05.js').open('a') as file:
    file.write('\n'+(cycle/'pavilions05.js').read_text())
venue05=assets/'places60.js'
d=venue05.read_text()
def venueSub05(a,b):
    global d
    assert d.count(a)==1,(a[:70],d.count(a))
    d=d.replace(a,b)
venueSub05(" const owners61=new Map", """ const halls05=Lights05.build({T,g,tex,save,toast,construct,prop,solid,mesh,character,sign,cyl,materials,canUse})
 const owners61=new Map""")
venueSub05('a.a.animate(a.clock,t,0,false,a.role)','a.a.animate(a.clock,t,a.gait05||0,false,a.role)')
venueSub05('  for(const a of actors)if(a.a.root.visible)', '  halls05(dt,t);for(const a of actors)if(a.a.root.visible)')
venueSub05('for(const p of globalThis.__aysuPlaces60.markers)',"""globalThis.__aysuPlaces60.markers.push(...Lights05.halls)
for(const p of globalThis.__aysuPlaces60.markers)""")
venue05.write_text(d)
sub("    if(p?.id?.startsWith('region-'))", """    if(p?.id==='gallery05'||p?.id==='studio05'){
        (0,base_2.toast)(p.id==='gallery05'?'У дальней стены находятся три фрагмента панорамы. Проектор слева от входа.':'Подойди к пульту у сцены. Колокола звучат от низкого к высокому.')
        return
    }
    if(p?.id?.startsWith('region-'))""")
p.write_text(s)

sub("    const places60=globalThis.__aysuPlaces60.create","    Lights05.cue=notes=>base_2.cue('musicGarden61',notes)\n    const places60=globalThis.__aysuPlaces60.create")
p.write_text(s)

a='function portrait(head, face, body) {'
sub(a,(cycle/'otabek05.js').read_text()+'\n'+a)
sub('z[Math.round(v * ny)][Math.round(u * nx)] * 0.1,','z[Math.round(v * ny)][Math.round(u * nx)]*.1+relief05(x,y),')
sub('    let front = grid(head, nx, ny, skin,',"""    skin.roughness=.58
    skin.emissive.set(0x302525)
    skin.bumpScale=.011
    face.anisotropy=4
    portraitFinish05(skin)
    let front = grid(head, nx, ny, skin,""")
sub('        sclera.roughness = 0.22;',"""        sclera.roughness=.29
        sclera.emissive.set(0x414143)
        portraitFinish05(sclera,true)""")
sub('depth(x, y) + 0.28 + 1.24 *','depth(x,y)+relief05(x,y)+.38+1.35*')
sub('let half = 18.9 *','let half = 19.8 *')
sub('const gazeY=Math.sin(t * 1.52) * 0.0019','const gazeY=Math.sin(t*1.52)*.00098')
sub('look * 0.006 * (1 - offs * offs)','look*.0036*(1-offs*offs)')
sub('let q = depth(x, y) - 4.45;', 'let q = depth(x, y)+relief05(x,y)-4.45;')
sub('if(face)head.scale.set(1.094,1.046,1.063)','if(face)head.scale.set(1.121,1.042,1.065)')
sub('let x = 634 + s * (312 + 31 * h * Math.cos(a) - 22 * v + 20 * h);',
    'let x = 634 + s * (304 + 29*h*Math.cos(a)-23*v+19*h);')
sub('        color: 0x564137,\n        map: body,','        color: 0x342b27,\n        map: body,')

p.write_text(s)

craft=Path('release61/craft')
(assets/'craft.bin').write_bytes((craft/'craft.bin').read_bytes())
hf=assets/'harbour.js'
hf.write_text(hf.read_text().replace('  // ROOM_BATCHES_06',(craft/'batches.js').read_text()))
lic=p.parent/'licenses.txt'
lic.write_text(lic.read_text()+(craft/'assets.txt').read_text())
p.write_text(s)

# Keep the stock geometry available if the optional model download fails.
def replaceDetail(start,end,model):
    a=s.index(start)
    old=s[a:s.index(end,a)]
    sub(old,"            if (!("+model+")) {\n"+old+"            }\n")
replaceDetail('            soft(17.25, 0.48, 36.36,','            box(17.06, 0.058,',
              "Harbour61.place(put,'sofa_02',17.25,.055,36.36,3.49,1.04,1.03,Math.PI)")
sub("            cup(17.52, 0.549, 34.51);","""            cup(17.52, 0.549, 34.51);
            Harbour61.place(put,'binder_notebook',17.22,.551,34.2,.43,.018,.206,.42)
            Harbour61.place(put,'wooden_bowl_01',18.6,1.165,39,.365,.1,.36)
            Harbour61.place(put,'bananas',18.58,1.206,39,.174,.152,.246,-.48)
            Harbour61.place(put,'Avocado',18.95,1.164,38.83,.084,.126,.055,1.26)
            Harbour61.place(put,'croissant',19.17,1.166,39,.21,.067,.088,.62)""")
def vsub(a,b):
    global venue6
    assert venue6.count(a)==1,(a[:120],venue6.count(a))
    venue6=venue6.replace(a,b)
def vwrap(a,b,cond):
    left=venue6.index(a)
    old=venue6[left:venue6.index(b,left)]
    vsub(old,"if(!("+cond+")){"+old+"}\n")
venue6=venue05.read_text()
vsub('  const batches=new Map();','  v.craft=Harbour61.furnishings(group);const batches=new Map();')
vsub('  v.flush=()=>{for','  v.flush=()=>{v.craft.flush();for')
vwrap("add('dark',x,1.08,z+.15","solid(v,x,z,w,.78,.85)","v.craft('classic_laptop',x,.815,z,.518,.392,.39,z>2?0:Math.PI)")
vsub("function chair(v,x,z){const add=v.put;", """function chair(v,x,z,turn=Math.PI){
 if(v===office&&z!==1.7)x+=x>2?-.64:.64
 const key=v===office?(z>3?'ArmChair_01':'GreenChair_01'):'painted_wooden_chair_01'
 if(v.craft(key,x,.051,z,z>3?.76:.54,z>3?1.09:.948,z>3?.68:.54,turn))return
 const add=v.put;""")
vsub('chair(office,xx,1.7);','chair(office,xx,1.7,0);')
vsub(' office.flush();',""" for(const [x,z] of [[-4,-1],[0,-1],[4,-1],[4,3.7]]){
   office.craft('desk_lamp_arm_01',x+.656,.813,z+.08,.14,.52,.36,1.18)
   office.craft('binder_notebook',x-.56,.815,z-.14,.415,.018,.192,.13)
 }
 office.craft('wall_clock',.4,2.13,5.69,.47,.47,.065,Math.PI)
 office.craft('potted_plant_02',6.96,.051,4.58,.91,1.16,.91)
 solid(office,6.96,4.58,.49,.49,.55)
 office.craft('binder_notebook',-3.94,.818,2.56,.54,.02,.244,.2)
 office.craft('classic_laptop',-2.78,.814,2.51,.45,.35,.36,Math.PI)
 office.craft('cardboard_box_01',-4.56,2.08,4.6,.53,.38,.415)
 office.craft('book_encyclopedia_set_01',-3.59,2.081,4.58,.78,.31,.22,Math.PI)
 office.flush();""")
vsub(" mesh(home.group,'dark',3.1,"," const homeProps=Harbour61.furnishings(home.group);\n mesh(home.group,'dark',3.1,")
vwrap("mesh(home.group,'dark',3.8,1.06"," mesh(home.group,'white',-.65","homeProps('classic_laptop',3.83,.814,-4.14,.474,.36,.373,0)")
vsub(" const lamp=suite('lamp')",""" homeProps('book_encyclopedia_set_01',4.31,.813,-4.29,.394,.209,.169)
 homeProps.flush()
 const lamp=suite('lamp')""")
venue05.write_text(venue6)
p.write_text(s)

# Detail placed on existing counters and shelves preserves interactions.
replaceDetail('            for (let a of [-1, 1])\n                for (let b of [-1, 1])\n                    pole(u + a * 0.192,','            cup(x + s * 0.46,',
  "Harbour61.place(put,'GreenChair_01',u,.053,z,.59,1.06,.63,-s*Math.PI/2)")
sub('        pendant(x, z, 1.44);',"""        Harbour61.place(put,'croissant',x-.26,.884,z+.25,.206,.063,.083,.17*x)
        pendant(x, z, 1.44);""")
sub('            counter(-20.5, 78.01, 4.32, teal);',"""            counter(-20.5, 78.01, 4.32, teal);
            Harbour61.place(put,'CashRegister_01',-21.68,1.092,78.01,.458,.443,.48,Math.PI)
            for(const x of [-20.8,-20.47,-20.152])
                Harbour61.place(put,'bananas',x,1.092,77.81,.158,.18,.24,x*4)
            """.rstrip())
sub('                            if (i % 2 && j % 2)',"""                            if(j===2&&n%3===0&&i%2===0&&Harbour61.place(put,'russian_food_cans_01',q,y+.041,zz,.45,.228,.159,side*Math.PI/2))continue
                            if (i % 2 && j % 2)""")
sub('                            roll(q + i * 0.281, 0.807 + j * 0.46,','                            if(j!==1||!Harbour61.place(put,"croissant",q+i*.281,1.152,79.857,.25,.086,.115,i*.1))roll(q + i * 0.281, 0.807 + j * 0.46,')
replaceDetail('                        box(q, 0.49 + j * 0.733, 81.21,','                    }\n                }\n            }\n            block(34.5,',
    "Harbour61.place(put,'cardboard_box_01',q,.226+j*.733,81.21,.505,.471,.765,0)")
vwrap("for(let i=0;i<20;i++){const xx=-4.1+i*.43;"," for(const xx of [-4,-2,0,2,4])","Harbour61.has('wine_bottles_01')")
vsub(" for(const xx of [-4,-2,0,2,4]){add('steel'", """ for(const xx of [-4,-2,0,2,4]){
   if(pub.craft('bar_chair_round_01',xx,.052,2.46,.49,.754,.49))continue
   add('steel'""")
vsub("add('wood',xx,.76,zz,1.45,.12,.95);add('steel',xx,.35,zz,.17,.7,.17,cyl);","""if(!pub.craft('WoodenTable_01',xx,.05,zz,1.45,.77,.95)){
 add('wood',xx,.76,zz,1.45,.12,.95);add('steel',xx,.35,zz,.17,.7,.17,cyl)}
 pub.craft('wooden_bowl_01',xx,.824,zz,.254,.078,.254)
 pub.craft('wine_bottles_01',xx+.44,.823,zz+.115,.08,.319,.081,xx);""")
vsub('chair(pub,xx,zz-1);','chair(pub,xx,zz-1,0);')
vsub(' pub.flush();',""" for(const shelf of [1.479,2.18]){
   for(let i=0;i<18;i++){
     const x=(i-8.5)*.46
     if(i%6===0)pub.craft('wooden_bowl_01',x,shelf,5.37,.27,.09,.27)
     else pub.craft('wine_bottles_01',x,shelf,5.37,.084,.31+i%4*.024,.084,i*.41)
   }
 }
 pub.craft('CashRegister_01',3.4,1.2,3.55,.464,.433,.44,Math.PI)
 pub.craft('Ukulele_01',-5.33,1.26,5.69,.31,.85,.086,Math.PI)
 for(const x of [-3.25,-1.93,1.82])pub.craft('wine_bottles_01',x,1.205,3.49,.09,.346,.09,.9)
 pub.flush();""")
vsub(' store.flush()',""" store.craft('CashRegister_01',-5.45,1.42,1.29,.46,.425,.47,Math.PI)
 store.craft('cardboard_box_01',-1.53,1.42,1.29,.46,.41,.54,.09)
 store.flush()""")
venue05.write_text(venue6)
p.write_text(s)

# Street fittings. Existing spatial buckets batch these by model and surface.
sub("z===1.25 && Harbour61.place(put,'street_lamp_01'", "Harbour61.place(put,'street_lamp_01'")
replaceDetail("                        box(ax, y - .51, edge + side * .25,", "                    }\n                }\n            }",
 "Harbour61.place(put,'exterior_aircon_unit',ax,y-.81,edge+side*.295,.71,.677,.361,side<0?Math.PI:0)")
sub("            box(x + u, 4, z + 5.67, .65, .45, .35, 0xb3b6b2);","""            if(!Harbour61.place(put,'exterior_aircon_unit',x+u,3.64,z+5.738,.75,.66,.36))
                box(x + u,4,z+5.67,.65,.45,.35,0xb3b6b2);""")
sub("        pole(x, 1.45, 196, .08, 2.9, 0x3d4844);\n        box(x, 2.94, 196, .42, .12, .42, 0xf3e3b6);","""        if(!Harbour61.place(put,'Lantern',x,.048,196,1.88,3.33,.559,x<-49?0:Math.PI)){
            pole(x,1.45,196,.08,2.9,0x3d4844)
            box(x,2.94,196,.42,.12,.42,0xf3e3b6)
        }""")
sub("    for (let x of [-61,-24,26,59,84])","""    for(const x of [-61,59,84]) streetProp61('trashbag',x+.704,10.06,.545,.58,.474,x)
    for(const x of [-84,-64,-35,38,83]){
        streetProp61('utility_box_01',x,11.56,.56,1.17,.49,Math.PI)
    }
    for (let x of [-61,-24,26,59,84])""")
vsub(" office.flush();",""" office.craft('WetFloorSign_01',-6.72,.055,-4.2,.33,.68,.383,-.62)
 solid(office,-6.72,-4.2,.346,.394,.65)
 office.flush();""")
venue05.write_text(venue6)
p.write_text(s)

span("function driveStep(v, input, dt, model, grip, damage) {","function newDrive()",(craft/'drive.js').read_text())
sub("return { speed: 0, steer: 0, lateral: 0, accel: 0, yawRate: 0 };","return { speed: 0, steer: 0, lateral: 0, accel: 0, yawRate: 0, pedal:0, gear:1, shift:0 };")
p.write_text(s)

# Integrate stride distance and landing compression on the simulation clock.
sub("        queued: false,\n        hold: 0,", """        queued: false,
        stride06:0,impact06:0,load06:0,turn06:0,
        hold: 0,""")
sub("            const blend = (a.air ? 1.14 : (pace ? 6.4 : 8.4) * grip) * h;", """            const braking06=a.vx*Math.sin(wanted)-a.vz*Math.cos(wanted)<-.18
            const turnScale06=Math.min(1,Math.hypot(a.vx,a.vz)/4)
            const bend06=1-.26*Math.min(1,Math.abs(delta)/1.57)*turnScale06
            if(!a.air)pace*=bend06*(1-(a.land?.15*a.impact06:0))
            const blend=-Math.expm1(-(a.air?.86:(pace?(braking06?7.35:6.55):8.65)*grip)*h)
            const speed06=Math.hypot(a.vx,a.vz)
            a.turn06+=(turn*turnScale06-a.turn06)*-Math.expm1(-h*13)""")
sub("                const gain=Math.min(1,13*grip*h/Math.max(.000001,Math.hypot(ax,az)))","""                const bound06=a.air?2.35:grip*(braking06?10.6:pace?12.4:14)
                const gain=Math.min(1,bound06*h/Math.max(.000001,Math.hypot(ax,az)))""")
sub("            let speed = Math.hypot(a.vx, a.vz);","""            let speed = Math.hypot(a.vx, a.vz);
            const drive06=(0,base_1.clamp)((speed-speed06)/(11*h),-1,1)
            a.load06+=(drive06-a.load06)*-Math.expm1(-h*13)""")
sub("                const bad = a.wall || a.vy < -5.5;","""                a.impact06=Math.min(1,Math.max(.18,-a.vy/4.35))
                const bad = a.wall || a.vy < -5.5;""")
sub("        if (a.speed > 3)","""        if(!a.air)a.stride06+=Math.PI*a.speed*dt/(.655+.192*Math.max(0,Math.min(4,a.speed-1.44)))
        if (a.speed > 3)""")
sub("    let bend = prep * 0.45 + fall * 0.53 + stumble * 0.18;", """    let bend = prep*.45 + fall*.58*(a.impact06??1) + stumble*.18
    torso.rotation.x+=a.load06*.098
    head.rotation.y-=a.turn06*.024
    head.rotation.x-=a.load06*.052""")
sub("        phase+=dt*m*(6+Math.min(speed,6)*1.6)","""        if(motion?.stride06!==undefined)phase=motion.stride06
        else phase+=dt*Math.PI*speed/(.655+.192*Math.max(0,Math.min(4,speed-1.44)))""")
sub("                l.foot.rotation.x+=Math.max(0,swing)*m*.096","""                const flight=Math.max(0,Math.cos(phase)*l.s)
                l.calf.rotation.x+=flight**2*m*(.105+.17*running)
                l.foot.rotation.x+=m*(swing*.105-flight*.118)
                l.arm.rotation.x+=.068*m*l.s*Math.sin(phase-.59)
                l.fore.rotation.x-=.086*m*l.s*Math.sin(phase-.91)
                if(motion&&!motion.air){
                   l.arm.rotation.z+=motion.turn06*.018
                   l.fore.rotation.x-=Math.abs(motion.load06)*.115
                }""")
p.write_text(s)

span('function impulse(vx, vz, nx, nz, elastic = 0.23) {','function impacts(scene, solids)',"""function impulse(vx, vz, nx, nz, elastic=.23, ox=0, oz=0, mass=1500, obstacle=Infinity) {
    const length=Math.hypot(nx,nz)||1
    nx/=length; nz/=length
    const dx=vx-ox,dz=vz-oz, approach=-(dx*nx+dz*nz)
    if(approach<=0)return {x:vx,z:vz,shock:0,ox,oz}
    // A single equal and opposite contact impulse. Sliding friction is limited by the normal impulse.
    const share=1/(1+mass/obstacle)
    const normal=approach*(1+elastic), limit=.28*normal
    const drag=Math.max(-limit,Math.min(limit,dz*nx-dx*nz))
    const jx=normal*nx+drag*nz,jz=normal*nz-drag*nx
    return {x:vx+jx*share,z:vz+jz*share,shock:approach*share,otherShock:approach*(1-share),
            ox:ox-jx*(1-share),oz:oz-jz*(1-share)}
}
""")
sub('        const v = impulse(s * speed + co * side, -co * speed + s * side, nx, nz, other ? 0.29 : 0.21);',"""        let v
        if(other){
            const dx=c.x-other.x,dz=c.z-other.z,r=Math.hypot(dx,dz)
            if(r>.001 && (dx*s-dz*co)*sign<-.1){nx=dx/r;nz=dz/r}
            const profiles=require('./driving').driveStep.profiles
            const mass=k=>profiles?.[k]?.[0]??(k===8?1810:1500)
            v=impulse(s*speed+co*side,-co*speed+s*side,nx,nz,.18,
                other.fx*other.s,other.fz*other.s,mass(c.kind??base_1.g.activeModel),mass(other.kind))
            other.s=Math.max(0,v.ox*other.fx+v.oz*other.fz)
        }else v=impulse(s*speed+co*side,-co*speed+s*side,nx,nz,.21);""")
span("            const relative = Math.max(0, -((s * speed - other.fx", "            other.brake = true;", """            dentTraffic(other, -nx, -nz, v.otherShock);
""")
sub('return (v.x * s - v.z * co) * 0.89;', 'return v.x * s - v.z * co;')
vsub('const count=Math.min(5,Math.max(1,Math.ceil(dt/.012))),step=dt/count;', 'dt=Math.min(dt,.25);const count=Math.max(1,Math.ceil(dt*180)),step=dt/count;')
vsub('const f=Math.exp(-step*1.65);b.vx*=f;b.vz*=f;', '''const speed=Math.hypot(b.vx,b.vz),f=speed?Math.max(0,1-step*(.46+.22/speed)):0;
     b.o.rotation.x+=step*b.vz/.047;b.o.rotation.z-=step*b.vx/.047;b.vx*=f;b.vz*=f;''')
vsub('if(v>0){a.vx-=v*nx;a.vz-=v*nz;b.vx+=v*nx;b.vz+=v*nz;}', 'if(v>0){const j=.975*v;a.vx-=j*nx;a.vz-=j*nz;b.vx+=j*nx;b.vz+=j*nz;}')
venue05.write_text(venue6)
p.write_text(s)

hf.write_text(hf.read_text()+chr(10)+(craft/'street.js').read_text())
sub('            if(reaction61){', """            const ambient06=visible&&!reaction61&&!focus&&!p.enchanted&&!p.calling&&!p.street61&&
                !p.emergency&&!p.duel61&&!p.impulse61&&key!=='invite'&&key!=='night'&&
                role!=='sit'&&role!=='fish'&&role!=='work'&&base_1.g.follow!==i;
            const avoid06=ambient06&&Street06.street(p,base_1.g,base_1.state,dt,t,people,findPath.free)
            let chat06
            if(avoid06){
                yaw=avoid06.yaw;walk=avoid06.walk;activity=avoid06.activity
            }else if(reaction61){""")
sub('const alert = base_1.g.drive && visible && !p.calling && !p.enchanted ?', 'const alert = !avoid06 && !reaction61 && base_1.g.drive && visible && !p.calling && !p.enchanted ?')
sub('            const friendly = base_1.g.reputation >= 6 && !m?.angry;',"""            if(ambient06&&!avoid06&&!alert&&!walk&&!dest&&key==='usual'){
                chat06=Street06.exchange(p,people,t,findPath.free)
                if(chat06){activity=chat06.activity;yaw=chat06.yaw}
            }
            const friendly = base_1.g.reputation >= 6 && !m?.angry;""")
sub('            if(reaction61)p.label=reaction61.label;',"""            if(avoid06||chat06)p.label=(avoid06||chat06).label
            if(reaction61)p.label=reaction61.label;""")
vsub('  // Paved approach and threshold.',"""  // Single-sided interior ceiling. The outside chase camera sees through the back.
  v.liner=mesh(group,'wall',0,3.278,0,w-.04,d-.04,1,new T.PlaneGeometry(1,1));
  v.liner.rotation.x=Math.PI/2;
  for(const zz of [-d/4,d/4])for(const xx of [-w/4,w/4])add('trim',xx,3.234,zz,.82,.085,.31);
  for(const offset of [-.32,0,.32])add('wood',w*offset,3.214,0,.14,.13,d-.36)
  // Paved approach and threshold.""")
venue05.write_text(venue6)
p.write_text(s)

vsub('new T.MeshBasicMaterial({map:t,side:T.DoubleSide}));o.position.set(x,y,z);parent.add(o);return o}',"""new T.MeshBasicMaterial({map:t}));
 const reverse=new T.Mesh(o.geometry,o.material);reverse.rotation.y=Math.PI;reverse.position.z=-.004;o.add(reverse)
 o.position.set(x,y,z);parent.add(o);return o}""")
vsub(" if(v===office&&z!==1.7)x+=x>2?-.64:.64"," if(v===office&&x===4&&z===0)x-=.28")
vsub("character(office,'Махмуд',4,4.6,2,5,Math.PI,'chat');","character(office,'Махмуд',4,4.64,2,5,Math.PI,'boss06');")
vsub("character(office,'Сотрудница',-4,.1,1,3,Math.PI,'work');","character(office,'Сотрудница',-4,-.055,1,3,Math.PI,'desk06');")
vsub("character(office,'Менеджер',0,.1,3,6,Math.PI,'work');","character(office,'Менеджер',0,-.055,3,6,Math.PI,'desk06');")
venue05.write_text(venue6)
sub("            else if (role === 'sit') {\n                hips.position.y = 453;", """            else if (role === 'sit'||role==='desk06'||role==='boss06') {
                hips.position.y = role==='sit'?453:522;""")
sub("                fore.rotation.z = -s * 0.26;\n            }\n            else if (role === 'exercise')", """                fore.rotation.z = -s * 0.26;
                if(role==='desk06'){
                    torso.rotation.x=.17+.016*Math.sin(t*2)
                    arm.rotation.x=-.56
                    fore.rotation.x=-1.01+.07*Math.sin(t*9+s*2)
                    fore.rotation.z=-s*.16
                }else if(role==='boss06'&&s===1){
                    arm.rotation.x=-.38-.11*Math.sin(t*1.72)
                    fore.rotation.x=-1.46-.35*Math.sin(t*2.15)
                }
            }
            else if (role === 'exercise')""")
p.write_text(s)

uz=Path('release61/uz')
(assets/'face.webp').write_bytes((uz/'otabek.webp').read_bytes())
sub('function portrait(head, face, body) {',(uz/'landmarks.js').read_text()+'\nfunction portrait(head, face, body) {')
span('            (x -\n                (x - c) *','        ];\n    });\n    const points = front.', '            ...uv07(x,y),\n')
sub('                x / 1254,\n                y / 1254,','                ...uv07(x,y),')
sub('                (s < 0 ? 303 : 962) / 1254 + s * Math.cos(a) * 0.019 * h,\n                y / 1254,',"""                (s < 0 ? 255 : 1020) / 1254 + s * Math.cos(a) * 0.022 * h,
                (548+v*256) / 1254,""")
sub('0.034 + (xyz[3 * i + 1] - 413) * 0.00061','0.022 + (xyz[3 * i + 1] - 413) * 0.00011')
sub('abs(st05.x-.514)-.112,st05.y-.447','abs(st05.x-.498)-.125,st05.y-.479')
sub('abs(st05.x-.51)-.142,st05.y-.533','abs(st05.x-.496)-.151,st05.y-.579')
vsub('w*.15,h*.025,w*.7,h*.9','w*.125,h*.005,w*.75,h*.965')
venue05.write_text(venue6)
p.write_text(s)

sub('return 1.7*profile(143,496,90,34)',"""return 1.56*profile(143,496,90,34)
    +1.15*profile(176,714,95,103)
    -.73*profile(135,829,27,36)
    +.62*profile(54,706,45,34)
    +.86*profile(165,946,74,64)""")
sub('head.scale.set(1.121,1.042,1.065)','head.scale.set(1.144,1.048,1.083)')
sub('0x281814, 0x34261f, 0x231a16, 0x4a362a, 0x191414','0x161418, 0x211c1e, 0x282023, 0x372f2f, 0x161316')
sub('        let length = 2 + rand() * 4;','''        let length = 2.8 + rand() * 4.2;
        const sweep07 = x>786 ? -.33 : 1 + (786-x)*.0014;''')
sub('[a - 6, b + length * 0.76, q + 5], [a - length, b + length * 0.93, q - 14]', '[a-6*sweep07,b+length*.68,q+3.6], [a-length*sweep07*1.22,b+length*.85,q-12]')
sub('        color: 0x342b27,','        color: 0x2a2424,')
sub('vec3(1.105,1.065,1.05)+warm05*vec3(.052,.015,.015)','vec3(1.02,1.019,1.018)+warm05*vec3(.024,.009,.009)')
p.write_text(s)

sub('(824 + Math.sin(a) * Math.min(w / 6, 53) * 0.88) / 1122,','(824 + Math.sin(a) * Math.min(w / 6, 44) * (.82-.53*Math.min(1,Math.max(0,(v-.49)*4)))) / 1122,')
sub('coord.setX(i, 0.49 + xyz[i * 3] * 0.00243);','coord.setX(i,.712+xyz[i*3]*.00105);')
sub('coord.setY(i, 0.022 + (xyz[3 * i + 1] - 413) * 0.00011);','coord.setY(i,.422+(xyz[3*i+1]-413)*.00058);')
sub("(0, base_2.asset)('damir.webp') +","(0, base_2.asset)('face.webp') +")
s=s.replace('background-size:430px auto;background-position:-86px -21px','background-size:cover;background-position:center')
sub('    skin.roughness=.58',"""    // The back atlas has a grey margin behind the earlobes. Blend its narrow
    // neckline towards the shaded jaw rather than sampling background pixels.
    rear.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        float nape=smoothstep(.114,.139,1.-vMapUv.y);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.482,.229,.156),nape);
      `)
    }
    skin.roughness=.64""")
sub('    skin.bumpScale=.011','    skin.bumpScale=.006')
p.write_text(s)

import json
fleet07=json.loads((uz/'fleet.json').read_text())
roadNames07=['Мотоцикл']*17
for i,name,*_ in fleet07.values():
 roadNames07[i]=name+(' · такси' if i==0 else ' · YPX' if i==8 else '')
span('exports.typesRu=[','exports.colors = [','exports.typesRu='+json.dumps(roadNames07,ensure_ascii=False)+';\n')
s=s.replace('Красивый у тебя седан.', 'Красивая у тебя Chevrolet.')
p.write_text(s)

span("    const imported = globalThis.__aysuCar48?.make", '\n},\n"./city.js":', '}\n')
span("    const models = exports.colors\n        .slice(0, 9)",'    const paths = [',"""    const models=exports.types.map((key,i)=>i===11?null:
        bake((0,car_1.sedan)(exports.colors[i],env,key),env))
    const pool07=[0,16,7,9,3,4,1,6,10,2,15,13,5,14,12]
""")
sub("if (Harbour61.has('gt')) {","{")
sub("        const kind=special??(1+((i*3)%7));","        const kind=special??pool07[1+(i*5)%14];")
sub('const variant = patrol ? 8 : models[12] && i===1 && j===1 ? 12 : (j + i * 3) % 8;', 'const variant = patrol ? 8 : i===1&&j===1 ? 12 : pool07[(i*2+j*7)%pool07.length];')
sub('0x426999, 0xf9fcfc, 0x9c2724, 0x161e27, 0xdedbc9, 0xc52d16,','0xf4f4ef, 0xf9fcfc, 0xeef1f4, 0x161e27, 0xdedbc9, 0xc52d16, 0x7b8286, 0x1f272e, 0x7890a6, 0xe4e1db,')
sub('    batches.forEach((buf, i) => {',"""    root.name=template.name
    root.userData.uz07=template.userData.uz07
    batches.forEach((buf, i) => {""")
sub(" if (kind===12 && globalThis.Harbour61?.has('gt')) return -.356+[0,.076,-.023,-.079][person]",'')
sub('v.kind===12?0:.405, seatHeight', '.405, seatHeight')
sub('v.kind===12?.15:-.07);','-.07);')
sub('seat: v.kind===12 ? local(v,0,.15) : local(v, 0.405, -0.07),','seat: local(v, 0.405, -0.07),')
sub("modelId===12 && Harbour61.has('gt')?local(v,0,.15):local(v, .402,-.058)",'local(v,.402,-.058)')
sub("===12 && globalThis.Harbour61?.has('gt')","===12")
sub('(sport?.29*fx:-.405 * rightX + .11 * fx)','(-.405 * rightX + .11 * fx)')
sub('(sport?.29*fz:-.405 * rightZ + .11 * fz)','(-.405 * rightZ + .11 * fz)')
span('            if (v.kind===12) {','            for (let s of [-1, 1])\n                light(s * 0.62,','            const k=(v.model.userData.uz07?.length||4.69)/4.69;\n')
sub('strip.position.set(i * 0.95, 0.68, 0);','strip.position.set(i * .924,.668,0);')
sub('text.position.set(i * 0.965, 0.68, 0.28);','text.position.set(i*.955,.668,.28);')
sub('light.position.set(i * 0.275, 1.587, -0.49);','light.position.set(i*.266,1.647,-.26);')
sub('bar.position.set(0, 1.498, -0.49);','bar.position.set(0,1.57,-.26);')
sub('label.position.set(0, 0.805, -2.282);','label.position.set(0,.831,car.scale.z===1?-2.218:-2.302);')
sub('float skin05=smoothstep',"""float mask07=smoothstep(.49,.69,st05.y)*(1.-smoothstep(.014,.075,pigment05.r-pigment05.b));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.223,.161),mask07);
     float skin05=smoothstep""")
p.write_text(s)

span('    for (let x = -96; x <= 96; x += 48) {\n        for (let z = 24;', '    const env = tex.env, blocks = [];',(uz/'avenues.js').read_text())
sub('0, 6.5, 220, 13, 4, 0xfff8f1','0, 6.1, 220, 12.2, 4, 0xfff8f1')
sub('0, 84, 212, 142, 5, road','0, 84, 212, 144, 5, road')
sub('x, z, 38, 32, 4, 0xe5d6be','x, z, 36.4, 30.4, 4, 0xe5d6be')
sub('z + s * 15.94, 38, 0.13','z + s * 15.14, 36.4, 0.13')
sub('x + s * 18.94, 0.006, z, 0.14, 0.13, 32','x + s * 18.14, 0.006, z, 0.14, 0.13, 30.4')
sub("streetProp61('fire_hydrant',x,12.28","streetProp61('fire_hydrant',x,11.89")
sub('return dz < 5 || (z >= 13 && dx < 5);','return dz < 5.8 || (z >= 12.2 && dx < 5.8);')
sub('Math.round((c.z-18)/42))<5 || (c.z>=13 && Math.abs(c.x-48*Math.round(c.x/48))<5)','Math.round((c.z-18)/42))<5.8 || (c.z>=12.2 && Math.abs(c.x-48*Math.round(c.x/48))<5.8)')
a=s.index('function permitted(x, z) {')
b=s.index('    function instances(geo, points)',a)
cross07=s[a:b]
sub(cross07,cross07.replace('5.1','5.92').replace('4.99','5.79').replace('5.65','6.47')
 .replace('4.76','5.56').replace('5.42','6.23').replace('5.48','6.28').replace('3.95','4.68')
 .replace('4.31','5.04').replace('4.7 : 2.61','5.6 : 2.61').replace('2.61 : 4.8','2.61 : 5.6').replace('Math.abs(r) < 4.9','Math.abs(r) < 5.72').replace('2.18','2.79').replace('4.11','5.41')
 .replace('if (c.alongX || (!c.j.mid && c.x < c.j.x))','').replace('for (let i = -4; i <= 4; i++)','for (let i = -5; i <= 5; i++)'))
# Preserve parking IDs. Search both shoulders and shift along a block to avoid trees, crossings and businesses.
sub('    const parked = [[12, 14.31]];',"""    const parked = [[12,10.97]];
    function bay07(x,z){
        ground('asphalt_02',x,z,5.46,2.22,4,0x999a99,.027)
        for(const end of [-1,1])box(x+end*2.68,.035,z,.084,.013,2.16,0xe9e6db)
    }
    bay07(12,10.97);bay07(4.16,10.97);bay07(30,10.97)
    function park07(x,z,sign){
        for(const a of [sign,-sign])for(const k of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]){
            const px=x+k,pz=z+a*7.03
            if(Math.abs(px-Math.round(px/48)*48)<11.9||z===18&&Math.abs(px+18)<5.1)continue
            if(z===18&&a<0&&[4.16,30].some(w=>Math.abs(px-w)<5.7))continue
            if(solids.some(q=>Math.abs(q.x-px)<q.a+2.65&&Math.abs(q.z-pz)<q.b+1.09))continue
            return [px,pz]
        }
        // Overflow parking on the opposite side of the western perimeter road.
        return [-105.1,26+parked.length*3.17]
    }""")
sub('x: 12, z: 14.31','x: 12, z: 10.97')
sub('let zz = z + (rand() > 0.5 ? 3.72 : -3.72);\n            parked.push([x, zz]);\n            solid(x, zz, 4.29, 1.92, 1.45);',"""const [xx,zz]=park07(x,z,rand()>.5?1:-1);
            parked.push([xx,zz]);bay07(xx,zz)
            solid(xx,zz,4.6,1.92,1.45);""")
s=s.replace('28,14.31','30,10.97').replace('-3.46, z: 14.35','4.16, z: 10.97').replace("'CarFront', -3.46, 14.35","'CarFront', 4.16, 10.97")
sub('    const { parked, solids, shadow: shadowMat, update: cityUpdate, } =',"""    for(const saved of [base_2.g.personal,!base_2.g.drive&&base_2.g.car]){
        if(saved&&saved.x===-3.46&&saved.z===14.35){saved.x=4.16;saved.z=10.97}
    }
    const { parked, solids, shadow: shadowMat, update: cityUpdate, } =""")
p.write_text(s)

sub('function route(x, z, w, h, rev) {\n    const lane = rev ? -1.28 : 1.28, r = rev ? 6.8 : 4;',"""function route(x, z, w, h, rev,outer=false) {
    const lane=(rev?-1:1)*(outer?4.2:1.4),r=6.92-lane;""")
sub('    return { length, pos };\n}\nfunction bake(template, env)', '    return { length, pos, lane };\n}\nfunction bake(template, env)')
span('    const paths = [\n        route(-96, 18, 192, 126, false),','    const list = [];\n    for (let j = 0; j < 9; j++)',"""    const corridors07=[[-96,18,192,126],[-48,60,96,42],[0,18,48,126]]
    const paths=corridors07.flatMap(a=>[false,true].map(rev=>[false,true].map(outer=>{
        const p=route(...a,rev,outer)
        prepare(p)
        return p
    })))
""")
sub('let p = paths[i], d = ([74, 506, 5, 61, 60, 110][i] +','let p = paths[i][(i+j)%2], d = ([74, 506, 5, 61, 60, 110][i] +')
sub('const style = (v.j + v.ix * 2) % 3;', 'const style = Math.abs(v.p.lane)<2?1+v.j%2:v.j%2;')
# Cars with a low roof share the same leg reach but have a lower seat and reclined back.
sub('[-.19,-.16,.04,-.01,-.11,-.08,-.18,-.19,-.19,-.24,-.19,-.124,-.24,-.14,-.052,-.22,-.23]', '[-.222,-.2,.033,-.04,-.154,-.026,-.229,-.255,-.222,-.245,-.25,-.124,-.32,-.113,-.04,-.245,-.255]')
sub('leg.rotation.x=-1.76;calf.rotation.x=1.03;foot.rotation.x=.53','leg.rotation.x=-1.84;calf.rotation.x=.888;foot.rotation.x=.66')
sub('torso.rotation.x=.07;arm.rotation.x=-.69;', 'torso.rotation.x=-.04;arm.rotation.x=-.81;')
sub('local(v,.402,-.058)','local(v,.402,-.117)')
sub('.405, seatHeight(v.kind, i === 8 ? 2 : variants[i]), -.07);','.405, seatHeight(v.kind, i === 8 ? 2 : variants[i]), -.117);')
sub('seat: local(v, 0.405, -0.07),','seat: local(v,.405,-.117),')
p.write_text(s)

# Keep late-loaded benches and trees clear of marked bays.
sub('tree(x, 10.6, 7 + rand() * 3','tree(x===14?16:x===27?25.65:x, 10.6, 7 + rand() * 3')
s=s.replace('[-8.61, 10.4, -36, 27.4, 58]', '[-8.61, 8.12, -36, 24.38, 58]')
sub('if(solids.some(q=>Math.abs(q.x-px)<q.a+2.65','''if(z===18&&a>0&&Math.abs(px+34.5)<5.6||z===102&&a<0&&Math.abs(px+61)<3.7)continue
            if(solids.some(q=>Math.abs(q.x-px)<q.a+2.65''')
p.write_text(s)

# Northern approach from the old town. Match surface friction, minimap,
# streamed sidewalks and line markings to the width used by the GPS graph.
sub("x===0?8:5)) || Math.abs(((c.z-246)%144)-4)<5","x===0?8:6)) || Math.abs(((c.z-246)%144)-4)<6")
approach=Path("release/assets/region49.js")
corridor=approach.read_text()
assert corridor.count("x===0?16:10")==3
corridor=corridor.replace('x===0?16:10','x===0?16:12').replace('x===0?8:5','x===0?8:6')
corridor=corridor.replace('s.z+4,WIDTH,10','s.z+4,WIDTH,12')
corridor=corridor.replace("put(material.white,x,.035,zz,.12,.012,4);","for(const lane of [-1,0,1])put(material.white,x+lane*(x===0?3.5:2.86),.035,zz,.12,.012,4);")
corridor=corridor.replace("put(material.white,xx,.039,s.z+4,4,.012,.13);","for(const lane of [-1,0,1])put(material.white,xx,.039,s.z+4+lane*2.86,4,.012,.13);")
approach.write_text(corridor)
p.write_text(s)

pace=Path('release61/pace')
sub('        if (face && part === \'neck\') {',"""        geo.userData.grid08=[n,rows.length-1,2]
        if (face && part === 'neck') {""")
sub('    geo.setIndex(ix);\n    geo.computeVertexNormals();\n    const mesh = new T.Mesh(geo, mat);',"""    geo.setIndex(ix);
    geo.userData.grid08=[w,h,1]
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, mat);""")
sub('    head.add(hair);','    hair.geometry.userData.strands08=pieces.length;head.add(hair);')
sub('    const faceVisibility61=portraitVisibility61(skin61,player,cam)',(pace/'mesh.js').read_text()+"""
    const faceVisibility61=portraitVisibility61(skin61,player,cam)
    gameplayDetail08(skin61,scene,cam,player)""")
p.write_text(s)

sub('    const cabins = [];',(pace/'wheel.js').read_text()+"""
    const turn08=carriages08(harbour,cabin)
    turn08(0)
""")
span('        const q = i === 0 ? cabin : cabin.clone();','    }\n    rim.build();','')
span('        for (let i = 0; i < cabins.length; i++)','        boats.forEach((a, i) => {','        if(harbour.visible)turn08(spin)\n')
p.write_text(s)

sub('        m.userData.static61 = !sectionId','''        m.userData.static61 = !sectionId
        m.userData.pool08 = !sectionId && geo === cube && !mat.transparent''')
p.write_text(s)

# Retain authored indices when flattening traffic. UV seams and hard normals
# remain distinct. Interleaved vertex colours stay editable for dents.
i=s.index("function bake(template, env) {")
j=s.index("// Oriented boxes mirror",i)
old=s[i:j]
new=old.replace('    template.updateMatrixWorld();','    for (const b of batches)b.indices=[];\n    template.updateMatrixWorld();')
new=new.replace('let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();','''const geo=o.geometry.clone(),base=buf.length/9
        if(geo.index){
            for(const i of geo.index.array)buf.indices.push(i+base)
        }else for(let i=0;i<geo.attributes.position.count;++i)buf.indices.push(base+i)''')
new=new.replace('        const opt = { vertexColors:', '        geo.setIndex(buf.indices);\n        const opt = { vertexColors:')
assert new.count('buf.indices')==3
sub(old,new)
sub('exports.roadCar61=function(template,env){','exports.display08=bake;\nexports.roadCar61=function(template,env){')
sub('let auto = (0, car_1.sedan)(0x9c3523, env);',"""let auto=require('./traffic').display08((0,car_1.sedan)(0x9c3523,env,'sedan'),env);""")
sub("const car = (0, car_1.sedan)(0xef6432, tex.env, 'hatch');","""const car = require('./traffic').display08((0,car_1.sedan)(0xef6432,tex.env,'hatch'),tex.env);""")
sub('const car = models.get(k) || (0, car_1.sedan)(color, env, traffic_1.types[k]);','const car = models.get(k) || (0, car_1.sedan)(color, env, traffic_1.types[k],true);')
p.write_text(s)

# Two index ranges per opaque traffic surface. The complete wheels,
# silhouette, glass and lights stay present when trim is subpixel.
sub('    for (const b of batches)b.indices=[];', '    for (const b of batches){b.indices=[];b.detail=[]}')
span('        if(geo.index){\n            for(const i of geo.index.array)buf.indices.push(i+base)','        geo.applyMatrix4(o.matrixWorld);',"""        const type=geo.type
        const shape=o.geometry.parameters
        const minor=type==='BoxGeometry'&&Math.max(o.scale.x,o.scale.y,o.scale.z)<.255||
          type==='CylinderGeometry'&&shape.radiusTop<.10||
          type==='SphereGeometry'&&Math.max(o.scale.x,o.scale.y,o.scale.z)<.14||
          type==='TorusGeometry'&&shape.radius<.225
        const dst=minor&&!m.isMeshBasicMaterial&&!m.transparent?buf.detail:buf.indices
        if(geo.index)for(const i of geo.index.array)dst.push(i+base)
        else for(let i=0;i<geo.attributes.position.count;++i)dst.push(base+i)
""")
sub('        geo.setIndex(buf.indices);','''        geo.setIndex(buf.indices.concat(buf.detail))
        if(buf.indices.length&&buf.detail.length)geo.userData.reach08=buf.indices.length''')
sub('    const lights = driverLights(scene, list, contact);',"""    const lights = driverLights(scene, list, contact);
    const eye08=new T.Vector3()
    function detail08(renderer,scene,camera,g){
        if(!camera.isPerspectiveCamera||!g.userData.reach08)return
        eye08.setFromMatrixPosition(this.matrixWorld)
        const px=.5*renderer.domElement.height*camera.projectionMatrix.elements[5]
        if(camera.position.distanceToSquared(eye08)>Math.max(14,px*.039)**2)
            g.setDrawRange(0,g.userData.reach08)
    }
    function clear08(r,s,c,g){g.setDrawRange(0,Infinity)}
    for(const v of [...list,...curb])for(const m of v.model.children)if(m.geometry?.userData.reach08){
        m.onBeforeRender=detail08
        m.onAfterRender=clear08
    }""")
p.write_text(s)

sub('    const env = tex.env, blocks = [];','    const env = tex.env, blocks = [];scene.userData.facades08=[];')
sub('            solid(x, z, w, d, height);','''            solid(x, z, w, d, height);
            scene.userData.facades08.push({x,z,w,d,h:height});''')
p.write_text(s)

# Preserve leaf counts, texture coordinates and seasonal transitions.
i=s.index('function prototype(T, type, variant) {')
j=s.index('function createVegetation(T, scene, foliage',i)
before=s[i:j]
after=before.replace("for (let j = 0; j < 8; j++)\n            for (const s of [[0, 0, .12], shape[j], shape[(j + 1) % 8]])", "for (const s of leaf08)")
after=after.replace("const bark = meshGeometry(T, bp, bu, bc), levels = [];", """const bark = meshGeometry(T, bp, bu, bc), levels = [],leaf08=[[0,0,.12],...shape]""")
after=after.replace("levels.push(meshGeometry(T, p.slice(), u.slice(), c.slice()));","""{
             const ring=i<420?[0,2,4,6]:i<1350?[0,1,2,4,6,7]:[0,1,2,3,4,5,6,7]
             const geo=new T.BufferGeometry(),idx=[]
             for(let k=0;k<=i;k++)for(let j=0;j<ring.length;j++)
                idx.push(k*9,k*9+1+ring[j],k*9+1+ring[(j+1)%ring.length])
             for(const [name,a,size] of [['position',p,3],['uv',u,2],['color',c,3]])
               geo.setAttribute(name,new T.Float32BufferAttribute(a,size))
             geo.setIndex(idx)
             geo.userData.leafStride08=ring.length*3
             geo.computeVertexNormals()
             geo.computeBoundingSphere()
             levels.push(geo)
            }""")
assert after.count('leaf08')==2
sub(before,after)
sub('geo.setDrawRange(0, Math.floor(geo.attributes.position.count / 24 * (1 - climate.dormant * .87)) * 24);','geo.setDrawRange(0, Math.floor(geo.attributes.position.count / 9 * (1 - climate.dormant * .87)) * geo.userData.leafStride08);')
p.write_text(s)

# A four-lane connection to the original park, including curb collision,
# transverse cuts in the paving for the junction and lane-edge drainage.
sub("0, 197, 10, 100, 5, 0xffffff, 0.014", "0, 197, 13.6, 100, 5, 0xffffff, 0.014")
sub("40, 198, 90, 8, 5, 0xffffff, 0.017", "43.5, 198, 87, 12, 5, 0xffffff, 0.017")
sub("81, 173, 8, 52, 5, 0xffffff, 0.014", "81, 173, 12, 52, 5, 0xffffff, 0.014")
sub("ground('concrete_pavers_02', 9, 197, 3.4, 100, 3, 0xe4dfd2, 0.018);","""for(const z of [170,225])ground('concrete_pavers_02',9,z,3.4,43,3,0xe4dfd2,.018);""")
span('    for (let z = 151; z < 245; z += 6)','    for (let z = 157; z < 244; z += 15)',"""    function markLink08(x,z,len,axis,step){
        for(const sign of [-1,1]){
           const strip=(a,b,w,d,c)=>box(x+(axis?a:b),.027,z+(axis?b:a),axis?w:d,.009,axis?d:w,c)
           strip(sign*.123,len*.5,.092,len,0xffce67)
           strip(sign*step*2,len*.5,.116,len,0xf2f0e6)
           for(let i=2;i<len-1.25;i+=5.7)strip(sign*step,i,.112,2.51,0xf2f0e6)
        }
    }
    markLink08(0,150.5,40.8,true,3.28)
    markLink08(0,204.6,40.9,true,3.28)
    markLink08(81,150.5,40.8,true,2.86)
    markLink08(7.35,198,67,false,2.86)
""")
a=s.index('    for (let z = 157; z < 244; z += 15)')
b=s.index('    for (let x of [-77, -22])',a)
q=s[a:b]
sub(q,q.replace('box(7, .032, z','if(Math.abs(z-198)>6.5)box(7.38, .032, z').replace('5.6, .09, z','7.02, .09, z').replace('5.6, z, .25','7.02, z, .25').replace('4.35, .025','6.12, .025'))
sub('Math.abs(x) < 5 || (Math.abs(z - 198) < 4 && x >= -5 && x <= 85) || (Math.abs(x - 81) < 4 && z < 202)','Math.abs(x)<6.8 || (Math.abs(z-198)<6 && x>=0 && x<87) || (Math.abs(x-81)<6 && z<204)')
sub('Math.abs(c.x)<5 || (Math.abs(c.z-198)<4 && c.x>=-5 && c.x<=85) || (Math.abs(c.x-81)<4 && c.z<202)','Math.abs(c.x)<6.8 || (Math.abs(c.z-198)<6 && c.x>=0 && c.x<87) || (Math.abs(c.x-81)<6 && c.z<204)')
sub('if(z===18&&a>0&&Math.abs(px+34.5)','if(z===144&&a>0&&Math.abs(px-81)<8.7)continue\n            if(z===18&&a>0&&Math.abs(px+34.5)')
p.write_text(s)

# Profile, hairline and neck use the same portrait revision.
sub("const asset = (f) => window.offline?.[f] || 'assets/' + f;","""const asset = (f) => window.offline?.[f] || 'assets/' + f +
    (f==='face.webp'&&window.__aysuRevision?'?v='+window.__aysuRevision:'');""")
sub('    return a.map((v, j) => T.MathUtils.lerp(v, b[j], (y - a[0]) / (b[0] - a[0])));',"""    const ring=a.map((v, j) => T.MathUtils.lerp(v, b[j], (y - a[0]) / (b[0] - a[0])));
    // A softer chin transition below the lower lip. Preserve both end caps.
    const chin=Math.sin(Math.PI*Math.max(0,Math.min(1,(y-887)/204)))
    ring[2]*=1+.078*chin
    return ring;""")
sub('coord.setX(i,.712+xyz[i*3]*.00105);','coord.setX(i,.658+xyz[i*3]*.00066);')
sub('coord.setY(i,.422+(xyz[3*i+1]-413)*.00058);','coord.setY(i,.024+(xyz[3*i+1]-451)*.00043);')
sub('float nape=smoothstep(.114,.139,1.-vMapUv.y);','float nape=smoothstep(.102,.124,1.-vMapUv.y);')
sub('vec3(.482,.229,.156),nape','vec3(.394,.176,.119),nape')
sub('                color: 0xfffae9,\n                emissiveMap: face,\n                emissive: 0x4a3625,','                color: 0xfbf5f1,\n                emissiveMap: face,\n                emissive: 0x32251f,')
sub('    face.anisotropy=4','    face.anisotropy=Math.max(4,face.anisotropy)')
sub('    const sweep07 = x>786 ? -.33 : 1 + (786-x)*.0014;', '    const sweep07 = x>770 ? -.42 : 1.16 + (770-x)*.00165;')
p.write_text(s)

# Join the two sections of the head along the temple, ear and jaw.
sub('    grid(head, 60, ny, rear, (u, v) => {','    const back08=grid(head, 60, ny, rear, (u, v) => {')
sub('    // Rounded ear rims with a recessed concha and separate lobes.', '''    const cap08=back08.geometry
    const rearPos=cap08.attributes.position
    for(let y=0;y<=ny;y++)for(const side of [0,1]){
        const a=y*(nx+1)+side*nx,b=y*61+(1-side)*60
        // Share exact positions even where the face has sculpted relief.
        rearPos.setXYZ(b,points.getX(a),points.getY(a),points.getZ(a))
    }
    cap08.computeVertexNormals()
    const normal08=front.geometry.attributes.normal,backN=cap08.attributes.normal
    const seam08=new T.Vector3()
    for(let y=0;y<=ny;y++)for(const side of [0,1]){
        const a=y*(nx+1)+side*nx,b=y*61+(1-side)*60
        seam08.set(normal08.getX(a)+backN.getX(b),normal08.getY(a)+backN.getY(b),normal08.getZ(a)+backN.getZ(b)).normalize()
        normal08.setXYZ(a,seam08.x,seam08.y,seam08.z)
        backN.setXYZ(b,seam08.x,seam08.y,seam08.z)
    }
    // Rounded ear rims with a recessed concha and separate lobes.''')
sub('float mask07=smoothstep(.49,.69,st05.y)*(1.-smoothstep(.014,.075,pigment05.r-pigment05.b));','''float edge08=smoothstep(.145,.225,abs(st05.x-.498))*smoothstep(.56,.71,st05.y);
     float mask07=edge08*(1.-smoothstep(.024,.089,pigment05.r-pigment05.b));''')
sub('vec3(.48,.223,.161),mask07','vec3(.356,.157,.108),mask07')
p.write_text(s)

# Preserve grip morphs and all source vertices for close-ups.
sub('        const hand=parts.find(v=>v.fore===node)', '''        if(pieces.every(g=>g.attributes.position.count===117))joined.userData.stitches09=pieces.length
        const hand=parts.find(v=>v.fore===node)''')
p.write_text(s)

look09=src/'look'
sub('exports.presets = [',(look09/'surface.js').read_text()+'\nexports.presets = [')
sub('        put(plane, mats[key], x, y, z, w, d, 1, c, 0, -Math.PI / 2, false);','''        if(!mats[key].userData.street09){
            Coast09.surface(mats[key],texture)
            mats[key].userData.street09=true
        }
        put(plane, mats[key], x, y, z, w, d, 1, c, 0, -Math.PI / 2, false);''')
p.write_text(s)

span('    const windows = new T.MeshStandardMaterial({\n        map: tex.lake.clone(),','    const facadeMat = new T.MeshStandardMaterial({','    const windows = Coast09.glazing(T,tex);\n')
sub('        let day = weather.light;','        let day = weather.light;Coast09.light(day);')
p.write_text(s)

# Keep both groups of sailboats in the original lake, south of the bypass.
sub('rand() * 265 - 128, -0.48, -41 - rand() * 128','rand() * 265 - 128, -0.48, -33 - rand() * 45')
sub('-67 - (i % 3) * 16','-47 - (i % 3) * 14')

# Preserve the aperture in screen space with a nine-point disk. Rotate once
# per pixel, so narrow highlights don't form a stationary spoke pattern.
def both09(a,b):
 global s
 assert s.count(a)==2,(a,s.count(a))
 s=s.replace(a,b)
both09(''' for(int i=0;i<14;i++){
 float f=float(i)+r;
 vec2 dir=vec2(cos(f*2.4),sin(f*2.4))*sc;
''', ''' const vec2 spiral09[9]=vec2[9](
   vec2(1.,0.),vec2(-.73737,.67549),vec2(.08743,-.99617),
   vec2(.60844,.79360),vec2(-.98471,-.17418),vec2(.84385,-.53657),
   vec2(-.25960,.96572),vec2(-.46091,-.88745),vec2(.93932,.34304));
 float phi09=2.4*r;
 vec2 rot09=vec2(cos(phi09),sin(phi09));
 mat2 basis09=mat2(rot09,vec2(-rot09.y,rot09.x));
 for(int i=0;i<9;i++){
 float f=(float(i)+r)*(14./9.);
 vec2 dir=(basis09*spiral09[i])*sc;
''')
both09(' c*=1.-min(.51,ao*.139);',''' ao*=14./9.;glow*=14./9.;lum*=14./9.;
 c*=1.-min(.46,ao*.139);''')
both09(' c+=glow*(.053-.042*daylight);',' c+=glow*(.05-.043*daylight)/(1.+.21*glow);')
both09(' c=(c*(1.21*c+.274))/(c*(1.15*c+.31)+.14)+.008*c;',''' // Keep bright stucco, clouds and chrome below clipping.
 c=(c*(1.145*c+.255))/(c*(1.13*c+.315)+.121);
 c*=mix(vec3(.993,1.,1.015),vec3(1.),smoothstep(.01,.26,luma(c)));''')
sub(' ? 0.98 : 0.82);',' ? 1.04 : 0.925);')
sub(' ? 0.85 : 2.62);',' ? 0.85 : 2.56);')
# The helix folds around the concha on the outer side. Keep the original
# portrait UVs, reconnect both poles, soften the transition at the nape.
sub('float nape=smoothstep(.102,.124,1.-vMapUv.y);','float nape=smoothstep(.097,.132,1.-vMapUv.y);')
sub('let x = 634 + s * (304 + 29*h*Math.cos(a)-23*v+19*h);','''const outer09=Math.max(0,Math.cos(a))
            const d09=Math.hypot((v-.46)*2.24,Math.sin(a)*.99)
            const helix09=6.6*Math.exp(-(((d09-.8)/.142)**2))
            const concha09=12.6*Math.exp(-((d09/.45)**2))
            const inner09=3.8*Math.exp(-(((d09-.49)/.09)**2))
            let x = 634 + s * (304 + 29*h*Math.cos(a)-23*v+19*h+h*outer09*(helix09+inner09-concha09));''')
sub('3 * Math.sin(a * 3);','3 * h * Math.sin(a * 3);')
p.write_text(s)

# A triangulated leaf outline for the shadow buffer only. Reuse all original
# perimeter UVs. Keep a distinct reduced index shared by each tree template.
sub('function createVegetation(T, scene, foliage, opt, g, asset) {','''function prepareLeafShadow10(T,geo){
 const stride=geo.userData.leafStride08
 const points=stride/3
 const count=geo.index.count/stride
 const shadowStride=3*(points-2)
 const indices=new geo.index.array.constructor(count*shadowStride)
 const src=geo.index.array
 let dst=0
 for(let k=0;k<count;k++){
   const offset=k*stride+1
   for(let q=1;q<points-1;q++){
      indices[dst++]=src[offset]
      indices[dst++]=src[offset+q*3]
      indices[dst++]=src[offset+(q+1)*3]
   }
 }
 return {color:geo.index,shadow:new T.BufferAttribute(indices,1),stride,shadowStride,count}
}
function createVegetation(T, scene, foliage, opt, g, asset) {
    const edges10=new WeakMap()
    function shadowLeaves10(renderer,mesh,camera,shadowCamera,g){
        if(!shadowCamera.isOrthographicCamera||renderer.getRenderTarget()?.height>2048)return
        const e=edges10.get(g)
        e.before=g.drawRange.count
        const n=Math.min(e.count,Math.floor(e.before/e.stride))
        g.setIndex(e.shadow);g.setDrawRange(0,n*e.shadowStride)
    }
    function restoreLeaves10(renderer,mesh,camera,shadowCamera,g){
        const e=edges10.get(g)
        if(g.index===e.shadow){g.setIndex(e.color);g.setDrawRange(0,e.before)}
    }''')
sub('    for (let k = 0; k < foliage.length; k++)\n        for (const f of foliage[k]) {','''    for(const family of templates)for(const tpl of family)for(const g of tpl.levels)
       edges10.set(g,prepareLeafShadow10(T,g))
    for (let k = 0; k < foliage.length; k++)
        for (const f of foliage[k]) {''')
sub('            trunk.receiveShadow = crown.receiveShadow = true;','''            trunk.receiveShadow = crown.receiveShadow = true;
            crown.onBeforeShadow=shadowLeaves10
            crown.onAfterShadow=restoreLeaves10''')
p.write_text(s)

# Tree levels are normally reconsidered at ~3 Hz. Invalidate immediately
# if a spawn, restore, fast car or a camera test crosses a block.
sub("    let last = -Infinity, signature = '';","    let last = -Infinity, signature = '',treeX10=Infinity,treeZ10=Infinity;")
sub("if (t >= last && t - last < .3 && key === signature)","if (t >= last && t - last < .3 && key === signature && (treeX10-g.x)**2+(treeZ10-g.z)**2 < 49)")
sub("return; last = t; signature = key; for (const list of templates)","return; last = t; signature = key;treeX10=g.x;treeZ10=g.z; for (const list of templates)")
p.write_text(s)

# Cycle 11. The small procedural mesh sources travel with the revisioned
# harbour library. No runtime fetch, file format or player save changes.
marina=Path('release61/marina')
parts=['loft','cutter','fleet','quay','garden','street']
hf=Path('release/assets/harbour.js')
hf.write_text(hf.read_text()+'\n;globalThis.Seafront11=(()=>{\n'+
    '\n'.join((marina/(n+'.js')).read_text() for n in parts)+
    '\nreturn {quay11,fleet11,street11,cutter11,enamel11}\n})()\n')
sub('foliage = [[], [], []], animated = [], upgrades =','foliage = [[], [], []], upgrades =')
span('    for (let i = 0; i < 15; i++) {\n        let a = new T.Group();\n        scene.add(a);\n        animated.push(a);',
     '    function kiosk(x, z, name, tint) {','''    const sailing11=Seafront11.fleet11(T,scene,rand)
    Seafront11.quay11(T,put)
''')
span('            animated.forEach((a, i) => {','        },\n    };\n}', '            sailing11(t)\n')
span('    const boats = [];\n    for (let j = 0; j < 5; j++) {',
     '    const streets = group(scene), f = batch(streets);','''    const boats = [], sailFinish11=Seafront11.enamel11(T)
    for(let j=0;j<5;j++){
        const obj=group(scene)
        obj.scale.setScalar(.78+(j%3)*.19)
        obj.add(new T.Mesh(Seafront11.cutter11(T,colors[j],true,false),sailFinish11))
        boats.push(obj)
    }
''')
sub('-47 - (i % 3) * 14','[-72,-76,-70,-47,-61][i]')
sub('    function active(p) {\n        return base_1.g.wreckage', '''    const street11=Seafront11.street11(T,scene,obstacles)
    street11(base_1.g,active,true)
    function active(p) {
        return base_1.g.wreckage''')
sub('        if (!debris.length && stamp === token)', '''        street11(base_1.g,active,stamp!==token)
        if (!debris.length && stamp === token)''')
sub('            if (active(p))\n                for (const [x, y, z, a, b, d, c] of types[p.type])',
    '            if (p.type!==1 && active(p))\n                for (const [x, y, z, a, b, d, c] of types[p.type])')
# Fragments only. Remove the old intact rectangular canopy and trunk blocks.
span('            [0, 0.15, 0, 1.21, 0.22, 0.47, 0x322923],','        ],\n        [\n            [-0.58,','''            ...[-.49,-.17,.17,.49].flatMap((x,i)=>[
                [x,.21,-.16,.27,.18,.067,0x9d5234],
                [x,.5,.17,.28,.27,.072,0x9d5234],
                [x,.69,-.215,.295,.163,.055,0x286367],
                [x,.85,.207,.29,.086,.073,0xffdba6],
                [x,1.014,.071,.12,.063,.11,i%2?0x53782c:0xd74133],
            ]),
''')
p.write_text(s)

# Cycle 12. Package the renderer with the world script that owns its lifetime.
scenery=Path('release61/landscape')
world12=Path('release/assets/world61.js')
sources12=['terrain','stone','waves','air','water','particles']
world12.write_text(';globalThis.Landscape12=(()=>{\n'+
    '\n'.join((scenery/(f+'.js')).read_text() for f in sources12)+
    '\nreturn {relief12,ridge12,stone12,sample12,float12,wavesVS12,bay12,air12,solar12,surface12,reservoir12,precipitation12,fountain12}\n})();\n'+
    world12.read_text())
# Keep the photographed horizon, night lights and cloud cover. Compute
# scattering in linear space, also for rays reflected from both lake types.
sub('const skyGL = ' + chr(96),'const skyGL = Landscape12.air12+'+chr(96))
sub(' if(daylight==1.)return c;\n vec3 midnight=mix(c*vec3(.024,.061,.116)', ' vec3 midnight=mix(c*vec3(.024,.061,.116)')
k=s.index('function atmosphere(scene, tex, hidden, reflect)')
h=s.rindex(' return mix(midnight,c,daylight);',0,k)
s=s[:h]+s[h:].replace(' return mix(midnight,c,daylight);',' return scatter12(mix(midnight,c,daylight),d,daylight,clouds);',1)
sub('        ripples: { value: tex.asphalt_02 },','''        ripples: { value: tex['asphalt_02-n'] },
        solar12:{value:new T.Vector3(.3,.32,-.9).normalize()},
        wind12:{value:.21},haze12:{value:0},''')
span('    const lake = add(new T.PlaneGeometry(1150, 610),','    lake.renderOrder=998','''    const hydro12={uniforms,sky:skyGL}
    scene.userData.hydro12=hydro12
    const lake=add(Landscape12.bay12(T,base_2.opt.res<80||navigator.deviceMemory<=2),Landscape12.surface12);
    lake.material.vertexShader=Landscape12.wavesVS12
    lake.name='AySu / bay'
    dome.name='AySu / scattering'
''')
sub('        dome.position.copy(cam.position);','''        dome.position.copy(cam.position);
        const w12=(0,climate_1.climate)(base_2.g.day,base_2.g.time,base_2.opt.rain)
        Landscape12.solar12(uniforms.solar12.value,base_2.g.time,w12)
        uniforms.wind12.value=w12.wind
        uniforms.haze12.value=w12.veil''')
# Follow the same wave field rather than two unrelated sine oscillators.
span('        root.position.y += Math.sin(t * 2.5) * 0.044;', '        if (!riding)\n            return;',"""        root.rotation.y=Math.atan2(heading.x,heading.z)
        Landscape12.float12(root,t,require('./climate').climate(base_1.g.day,base_1.g.time,base_1.opt.rain),base_1.opt.water)
""")
sub('            sailing11(t)','            sailing11(t,climateNow,base_2.opt.water)')
sub('            a.rotation.set(0.053 * Math.sin(i + t * 1.4), 0.33 * Math.cos(t * 0.017 + i), 0.034 * Math.sin(t * 1.67 + i));',"""            a.rotation.y=.33*Math.cos(t*.017+i)
            Landscape12.float12(a,t,require('./climate').climate(base_1.g.day,base_1.g.time,base_1.opt.rain),base_1.opt.water)""")
# The old CPU particle implementation remains in weather.js as a test
# reference. It is excluded from the shipped game.
span('// Reuse the typed array. A uniform crosswind displaces both vertices','function climate(day = 1, minute = 0, override = 3) {','')
span('    const rainGeo = new T.BufferGeometry(), data = new Float32Array(6 * 1450);','    scene.add(drops);','''    const storm12=Landscape12.precipitation12(T)
    const drops=storm12.drops
''')
span('        drops.material.color.set(snowy ?', '        head.intensity = base_1.g.drive','''        if(drops.visible)storm12.update(t,weatherNow,snowy,globalThis.__aysuWorld61Active?.altitude(base_1.g.x,base_1.g.z)??0)
''')
# A raised surface is walkable. Slow climbing, keep wheels on existing
# roads and stop the chase camera at the actual slope, not an invisible box.
sub('        if(!checkCamera&&(transit61.blocked(x,z,r)||world61.trafficBlocked(x,z,r)))return true;', '''        if(drive||checkCamera){
          const ground12=world61.altitude(x,z)
          if(ground12>0&&(checkCamera?ground12+.17>feet:ground12>.09))return true
        }
        if(!checkCamera&&(transit61.blocked(x,z,r)||world61.trafficBlocked(x,z,r)))return true;''')
sub('            const braking06=a.vx*Math.sin(wanted)', '''            const walk12=globalThis.__aysuWorld61Active
            if(walk12&&pace>0&&!a.air){
              const x=base_1.g.x,z=base_1.g.z
              const change=walk12.altitude(x+Math.sin(wanted),z-Math.cos(wanted))-walk12.altitude(x,z)
              pace/=Math.sqrt(1+change*change)+Math.max(0,change)*.59
            }
            const braking06=a.vx*Math.sin(wanted)''')
sub('        player.root.position.set(view61.x,0.027+walkState.height,view61.z);','''        const ground12=world61.altitude(view61.x,view61.z)
        player.root.position.set(view61.x,ground12+.027+walkState.height,view61.z);''')
sub('sh.position.set(player.root.position.x, walkState.air ? 0.07 : 0.07 + walkState.height, player.root.position.z);','''sh.position.set(player.root.position.x,ground12+.07+(walkState.air?0:walkState.height),player.root.position.z);
        if(ground12>0){
          const dx=(world61.altitude(view61.x+.15,view61.z)-world61.altitude(view61.x-.15,view61.z))/.3
          const dz=(world61.altitude(view61.x,view61.z+.15)-world61.altitude(view61.x,view61.z-.15))/.3
          sh.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(-dx,1,-dz).normalize())
        }else sh.rotation.set(-Math.PI/2,0,0)''')
sub('        const desired = radius;\n        target.set(view61.x,height,view61.z);','''        height+=ground12
        const desired = radius;
        target.set(view61.x,height,view61.z);''')
sub('            cam.position.y = 1.65 + walkState.height;', '            cam.position.y = ground12+1.65 + walkState.height;')
sub('            target.y = 1.65 + walkState.height - radius', '            target.y = ground12+1.65 + walkState.height - radius')
sub('            if(transit61.riding()){eye.y+=.28;eye.ty+=.28}', '''            eye.y+=ground12;eye.ty+=ground12
            if(transit61.riding()){eye.y+=.28;eye.ty+=.28}''')
p.write_text(s)

# The original CC0 maps are served locally. Use the same decode queue,
# revision URLs and recovery policy as the other ground materials.
for name in ('rock_face_03.jpg','rock_face_03-n.jpg'):
    (p.parent/'assets'/name).write_bytes((scenery/name).read_bytes())
credit=p.parent/'licenses.txt'
credit.write_text(credit.read_text()+"""
Rock Face 03, photography by Dario Barresi, processing by Rico Cilliers.
https://polyhaven.com/a/rock_face_03   CC0 1.0   https://polyhaven.com/license
Unmodified 1K Diffuse and OpenGL normal maps distributed as JPEG.
https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rock_face_03/rock_face_03_diff_1k.jpg
https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/rock_face_03/rock_face_03_nor_gl_1k.jpg
""")
sub("        'leafy_grass-n.webp',\n    ];","        'leafy_grass-n.webp',\n        'rock_face_03.jpg','rock_face_03-n.jpg',\n    ];")
sub("        t.colorSpace = f.endsWith('-n.webp') ?", "        t.colorSpace = f.endsWith('-n.webp')||f.endsWith('-n.jpg') ?")
p.write_text(s)
sub("(f==='face.webp'&&window.__aysuRevision?", "((f==='face.webp'||f.startsWith('rock_face_03'))&&window.__aysuRevision?")
p.write_text(s)
