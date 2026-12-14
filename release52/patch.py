import zipfile,io,re
from pathlib import Path
root=Path('release')
with zipfile.ZipFile(io.BytesIO(Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes())) as z:
 assert z.testzip() is None
 z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '5.1.0' in s
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
# The game yaw convention is forward -Z. Positive input steers right,
# but a positive Y-axis wheel rotation points a -Z vector left.
sub('wheel.rotation.y = (wheel.userData.importedWheel ? wheel.userData.front : wheel.position.z > 0) ? dynamics.steer : 0;',
'wheel.rotation.y = (wheel.userData.importedWheel ? wheel.userData.front : wheel.position.z > 0) ? -dynamics.steer : 0;')
# Reduce reflection rendering during active movement; static cached environment remains.
sub('if (++count % (base_1.g.drive ? 12 : 8))','if (++count % (base_1.g.drive ? 90 : 45))')
# Compile the current main scene before gameplay, but do not recompile unseen
# materials on every segment transition. Existing static reflections remain usable.
# Expensive cube probes are unnecessary during fast travel; static environment still lights the car.
sub('if (base_1.opt.effects < 2 || (0, district_1.room)()) {','if (base_1.g.drive || base_1.opt.effects < 2 || (0, district_1.room)()) {')
# Cap antialiasing and shadow-map resolution, with predictable shadow updates.
sub('Math.min(base_2.opt.res >= 130 ? 8 : 4, renderer.capabilities.maxSamples)','Math.min(2, renderer.capabilities.maxSamples)')
sub('[512, 1024, 2048, 4096, 8192][','[512, 1024, 1536, 2048, 2048][')
sub('renderer.shadowMap.enabled = sun.castShadow = base_2.opt.shadows > 0;','renderer.shadowMap.enabled = sun.castShadow = base_2.opt.shadows > 0;\n        renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;')
sub('        renderer.render(scene, cam);','        if(renderer.shadowMap.enabled && (!globalThis.__aysuShadowFrame52 || ++globalThis.__aysuShadowFrame52%4===0)) {renderer.shadowMap.needsUpdate=true;globalThis.__aysuShadowFrame52||=1;}\n        renderer.render(scene, cam);')
# Avoid per-frame planar render, retain weather and static reflections.
sub('        if (reflect.wet.value <= .03 && !reflect.lake.value)','        if (base_1.g.drive) {reflect.wet.value=0;reflect.lake.value=0;return;}\n        if (reflect.wet.value <= .03 && !reflect.lake.value)')
sub('        walkTest: move,','        walkTest: move,\n        renderStats:()=>({triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,scale:renderScale}),\n        steeringTest:()=>({steer:dynamics.steer,yaw:base_2.g.car.yaw}),')
# Prevent adaptive resolution from repeatedly reallocating multisampled render targets.
sub('Math.max(.6, Math.min(1, renderScale + (slowFrames / measuredFrames > .35 ? -.1 : measuredFrames / scaleClock > 57 ? .05 : 0)))','Math.max(.5, Math.min(1, renderScale + (slowFrames / measuredFrames > .35 ? -.15 : 0)))')
# Warmup has already generated the six region groups. Keep their immutable mesh resources cached.
rp=root/'assets/region49.js';region=rp.read_text()
def rs(a,b):
 global region
 assert region.count(a)==1,(a,region.count(a))
 region=region.replace(a,b)
rs('const active=new Map(), stats={','const active=new Map(),cache=new Map(), stats={')
rs('  const s=layouts[i],group=new T.Group(),colliders=[],batches=new Map();','  if(cache.has(i)){const a=cache.get(i);a.group.visible=true;solids.push(...a.colliders);active.set(i,a);stats.peak=Math.max(stats.peak,active.size);return;}\n  const s=layouts[i],group=new T.Group(),colliders=[],batches=new Map();')
rs('scene.add(group);active.set(i,{group,colliders,glow,s});','scene.add(group);active.set(i,{group,colliders,glow,s});cache.set(i,active.get(i));')
rs('scene.remove(a.group);','a.group.visible=false;')
rs('for(const r of a.group.userData.owned)r.dispose();for(const child of a.group.children)if(child.isInstancedMesh)child.dispose();','')
rs('new T.IcosahedronGeometry(1,2)','new T.IcosahedronGeometry(1,1)')
rp.write_text(region)
# Preserve source-quality model only on the player rig; distant traffic uses existing city variants.
v=Path('release492/vehicle.js').read_text()
assert v.count("if(!parts||kind!=='sedan')return null;")==1
v=v.replace("if(!parts||kind!=='sedan')return null;","if(!live||!parts||kind!=='sedan')return null;")
Path('release52/vehicle.js').write_text(v)

p.write_text(s.replace('5.1.0','5.1.1'))
p=root/'index.html';s=p.read_text();assert '5.1.0' in s;p.write_text(s.replace('5.1.0','5.1.1'))
print('5.1.1 steering, lightweight traffic, cached regions and rendering budget applied')
