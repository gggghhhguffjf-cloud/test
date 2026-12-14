import zipfile,io,re
from pathlib import Path
raw=Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes()
root=Path('release')
with zipfile.ZipFile(io.BytesIO(raw)) as z:
 assert z.testzip() is None
 z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '5.1.1' in s and '__aysuLife50' in s and '__aysuWarm51' in s
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
# Clear extension-only state on new games; existing save key remains unchanged.
sub("Object.assign(base_1.g, (0, base_1.initial)(), load ? (0, base_1.read)('save') : {});",
"""delete base_1.g.life60;delete base_1.g.life50;delete base_1.g.regionSeen;
    Object.assign(base_1.g, (0, base_1.initial)(), load ? (0, base_1.read)('save') : {});""")
# A static spatial hash reduces repeated full-array solid scans in vehicle substeps.
# The cached arrays are rebuilt only when a region changes or colliders are added/removed.
sub("    function blocked(x, z, r, drive = false, checkCamera = false, feet = 0) {",
"""    let collisionGrid60=new Map(), collisionCount60=-1, collisionRegion60=-1;
    function localSolids60(x,z,r){
        const regionKey=region.stats.revision||0;
        if(collisionCount60!==solids.length||collisionRegion60!==regionKey){
            collisionGrid60.clear();collisionCount60=solids.length;collisionRegion60=regionKey;
            for(const o of solids){
                for(let i=Math.floor((o.x-o.a)/16);i<=Math.floor((o.x+o.a)/16);i++)
                    for(let j=Math.floor((o.z-o.b)/16);j<=Math.floor((o.z+o.b)/16);j++){
                        const k=i+','+j;let a=collisionGrid60.get(k);if(!a)collisionGrid60.set(k,a=[]);a.push(o);
                    }
            }
        }
        const a=[];for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++){
            const b=collisionGrid60.get(i+','+j);if(b)a.push(...b);
        }return a;
    }
    function blocked(x, z, r, drive = false, checkCamera = false, feet = 0) {""")
sub('        for (let o of solids)\n            if (','        for (let o of localSolids60(x,z,r))\n            if (')
# Drive skill and intoxication influence available grip; preserve existing speed and collision physics.
sub('*(surfaceRoad?1:grass?.68:.87);','*(surfaceRoad?1:grass?.68:.87)*(globalThis.__aysuLife50?.drivingFactor()??1);')
# Request the discrete GPU first on dual-adapter machines.
sub("['default', 'high-performance', 'low-power']","['high-performance', 'default', 'low-power']")
# Record complete render workload instead of only the last postprocess pass.
sub('    function tick(dt) {\n        if (base_2.opt.dynamicResolution','    function tick(dt) {\n        renderer.info.autoReset=false;renderer.info.reset();\n        if (base_2.opt.dynamicResolution')
# Resetting renderer.info counters is diagnostic only; the renderer retains GPU resource caches.
p.write_text(s.replace('5.1.1','6.0.0-preview.1'))
p=root/'index.html';s=p.read_text();assert '5.1.1' in s;p.write_text(s.replace('5.1.1','6.0.0-preview.1'))
(root/'assets/life50.js').write_bytes(Path('release60/life.js').read_bytes())
# Partition huge regional instance batches by spatial tile for real frustum culling.
rp=root/'assets/region49.js';region=rp.read_text()
def rs(a,b):
 global region
 assert region.count(a)==1,(a[:100],region.count(a))
 region=region.replace(a,b)
rs('if(cur!==last){for(const [i,a] of active)', 'if(cur!==last){stats.revision=(stats.revision||0)+1;for(const [i,a] of active)')
rs('const key=m.uuid+geo.uuid;', "const key=m.uuid+geo.uuid+':'+Math.floor(x/72)+':'+Math.floor(z/72);")
# Add ordinary infrastructure at known sidewalks and plaza edges, not traffic lanes.
rs('  for(const b of s.buildings){\n   const {x,z,w,d,h,kind}=b;',"""  // Asset instances: signposts, bins, bollards, benches and planters.
  for(const x of [-120,0,120]){
    const w=x===0?16:10;
    for(let zz=s.z+30;zz<s.z+STEP-8;zz+=42){
      const xx=x+w/2+2.35;
      put(material.metal,xx,1.15,zz,.09,2.3,.09,cylinder);
      put(material.dark,xx,2.15,zz,.72,.48,.1);
      put(material.white,xx,2.16,zz+.057,.56,.33,.02);
      put(material.dark,xx,.45,zz+4,.55,.9,.55,cylinder);
      put(material.metal,xx,.91,zz+4,.6,.08,.6,cylinder);
      put(material.roof,xx,.5,zz+9,.48,.15,2);
      put(material.dark,xx,.22,zz+8.35,.12,.44,.15);
      put(material.dark,xx,.22,zz+9.65,.12,.44,.15);
    }
  }
  for(const b of s.buildings){
   const {x,z,w,d,h,kind}=b;""")
rp.write_text(region)
print('6.0 preview 1: persistent RPG migration, spatial collision broadphase, cell-batched regional geometry, contextual activities and diagnostics')
