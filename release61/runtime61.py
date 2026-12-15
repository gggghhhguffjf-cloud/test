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
sub('    let movementDebtPerf=0;',Path('release61/simulation.js').read_text())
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
sub('        tick,\n        lockLook,','        tick, pump61, resetClock61,\n        lockLook,')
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


# Reuse the high-detail concept as a separate garage entry. Keep old keys for owned vehicles.
src=Path('release61')
cars=(src/'cars.js').read_text()
sub("function sedan(color, env, kind = 'sedan', live = false) {","""const mergeGeometries=BufferGeometryUtils_js_1.mergeGeometries;
const coachwork="""+(src/'coachwork.json').read_text()+';\n'+cars+"""
function sedan(color,env,kind='sedan',live=false){
    if(kind!=='sedan'&&kind!=='patrol')return coach61(color,env,kind,live);""")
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
sub("return collisionGrid60.get(x0+','+z0)||[];", """{
            const k=x0+','+z0,local=collisionGrid60.get(k),extra=world61.spatial.get(k)
            return local&&extra?local.concat(extra):local||extra||[]
        }""")
sub("const b=collisionGrid60.get(i+','+j);if(b)a.push(...b);","const k=i+','+j,b=collisionGrid60.get(k),extra=world61.spatial.get(k);if(b)a.push(...b);if(extra)a.push(...extra);")
p.write_text(s)
