import zipfile,io,re
from pathlib import Path
root=Path('release')
with zipfile.ZipFile(io.BytesIO(Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes())) as z:
 assert z.testzip() is None
 z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '5.0.0' in s
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
# Warm up current quality profile, including regional geometry and the postprocessing pass.
a=s.index("    progress(.98, 'Подготовка геометрии и шейдеров');")
b=s.index("    progress(1, 'Город готов');",a)
s=s[:a]+"""    progress(.94, 'Подготовка всех районов и материалов');
    const warm51={passes:0,ready:false,error:null};
    globalThis.__aysuWarm51=warm51;
    const warmCompile51=async(sc,ca)=>{
      if(renderer.compileAsync)await renderer.compileAsync(sc,ca);else renderer.compile(sc,ca);
      warm51.passes++;
    };
    const warmVisible51=[];
    try {
      // Same renderer and current quality settings as the actual session.
      apply();
      scene.traverse(o=>{if(!o.visible){warmVisible51.push(o);o.visible=true;}});
      await warmCompile51(scene,cam);
      progress(.96,'Компиляция материалов северных районов');
      for(const z of [460,970]){
        region.update(0,z,1);
        await warmCompile51(scene,cam);
      }
      progress(.98,'Подготовка экрана и эффектов');
      await warmCompile51(screen,ortho);
      warm51.ready=true;
    } catch(err){warm51.error=String(err);console.warn('Shader warmup',err);}
    finally{
      for(const o of warmVisible51)o.visible=false;
      region.update(base_2.g.x,base_2.g.z,1);
    }
"""+s[b:]
# Render reflections at a bounded rate instead of a second world render on each driving frame.
sub('if (++count % (base_1.g.drive || !completed ? 1 : 4))','if (++count % (base_1.g.drive ? 12 : 8))')
# Enable existing adaptive resolution for the session, preserve user's other graphics options.
sub('    const warmVisible51=[];','    const warmVisible51=[];\n    base_2.opt.dynamicResolution=true;')
# Hide the seated lower limbs (only the driver); restore on foot and keep upper body.
sub('        if (base_1.g.drive) {\n            const v = { ...base_1.g.car, fx: Math.sin(base_1.g.car.yaw), fz: -Math.cos(base_1.g.car.yaw) };','        for(const limb of player.limbs)limb.leg.visible=!base_1.g.drive;\n        if (base_1.g.drive) {\n            const v = { ...base_1.g.car, fx: Math.sin(base_1.g.car.yaw), fz: -Math.cos(base_1.g.car.yaw) };')
# Leave deliberate interactions and avoidance, remove unsolicited greeting / stop-and-chat behavior.
sub('const greets = focus &&','const greets = false && focus &&')
sub("                focus &&\n                activity !== 'sit' &&\n                activity !== 'fish') {","                false && focus &&\n                activity !== 'sit' &&\n                activity !== 'fish') {")
sub('                t > nextGreeting &&','                false && t > nextGreeting &&')
# Police dispatch is reserved for major incidents. Persistent deadline uses real elapsed time.
sub('function report(event, driver = null, citizen = null) {','function report(event, driver = null, citizen = null) {\n    if(!["pedestrian","theft","patrol"].includes(event))return;')
sub('    c.lastOffense = c.elapsed;','    c.lastOffense = c.elapsed;\n    c.expiresAt=Date.now()+180000;')
sub('    function update(dt, speed) {\n        const c = base_1.g.incident;','    function update(dt, speed) {\n        const c = base_1.g.incident;\n        if(c){c.expiresAt??=Date.now()+180000;if(Date.now()>=c.expiresAt){escape(c);return;}}')
sub('                if (c.remaining <= 0)\n                    escape(c);','                c.remaining=Math.max(0,(c.expiresAt-Date.now())/1000);')
# Existing mission XP and new storyline XP both count toward the profile.
sub('function xp(amount) {\n    base_2.g.xp += amount;','function xp(amount) {\n    if(globalThis.__aysuLife50)return globalThis.__aysuLife50.xp(amount,"cunning");\n    base_2.g.xp += amount;')
# Expose existing police report for regression tests via the public police API only.
# API already exposes road/update/offense; report may be called by collision rescue.
sub('attach({g:()=>base_1.g,state:base_1.state,opt:base_1.opt});','attach({g:()=>base_1.g,state:base_1.state,opt:base_1.opt,save:base_1.save});')
p.write_text(s.replace('5.0.0','5.1.0'))
p=root/'index.html';s=p.read_text();assert '5.0.0' in s;p.write_text(s.replace('5.0.0','5.1.0'))
(root/'assets/life50.js').write_bytes(Path('release51/life.js').read_bytes())
print('5.1: shader warmup, adaptive resolution, reflection pacing, driver leg visibility, passive NPCs, real-time wanted deadline, story XP')
