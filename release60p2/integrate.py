from pathlib import Path
import re
root=Path('release');p=root/'game.js';s=p.read_text()
assert '6.0.0-preview.2' in s
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
# Existing actor factory, world scene and collision collection, no second game engine.
sub('globalThis.__aysuRegionActive=region;',
"""globalThis.__aysuRegionActive=region;
    const places60=globalThis.__aysuPlaces60.create(T,scene,tex,solids,base_2.g,base_2.opt,(id,variant)=>(0,actor_1.actor)(tex.neighbors,id,variant),base_2.toast,base_2.save);
    globalThis.__aysuPlaces60Active=places60;""")
sub('        const inside = (0, district_1.room)();\n        const weather =','        const inside = (0, district_1.room)() || places60.roomAt(base_2.g.x,base_2.g.z);\n        const weather =')
sub('        region.update(base_2.g.x,base_2.g.z,day);','        region.update(base_2.g.x,base_2.g.z,day);\n        places60.update(dt,t);')
sub('if (drive && (0, district_1.room)({ x, z }))','if (drive && ((0, district_1.room)({ x, z }) || places60.driveBlocked(x,z)))')
sub("    (0, base_2.point)('car');\n    let p = selected || (0, rp_1.nearest)();","    if(!selected && globalThis.__aysuPlaces60Active?.interact())return;\n    (0, base_2.point)('car');\n    let p = selected || (0, rp_1.nearest)();")
sub("const site=globalThis.__aysuRegion.points.find(q=>q.id===p.id);","const site=[...globalThis.__aysuRegion.points,...globalThis.__aysuPlaces60.markers].find(q=>q.id===p.id);")
sub('            rescue.reset();','            places60.reset();\n            rescue.reset();')
sub('attach({g:()=>base_1.g,state:base_1.state,opt:base_1.opt,save:base_1.save});','attach({g:()=>base_1.g,state:base_1.state,opt:base_1.opt,save:base_1.save,toast:base_1.toast});')
p.write_text(s)
p=root/'index.html';s=p.read_text();m=re.search(r'<script src="game\.js[^"]*"></script>',s);assert m
s=s[:m.start()]+'<script src="assets/places60.js?v=6.0.0-preview.2"></script>'+s[m.start():];p.write_text(s)
(root/'assets/life50.js').write_bytes(Path('release60p2/life.js').read_bytes())
places=Path('release60p2/places.js').read_text()
places+='\nfor(const p of globalThis.__aysuPlaces60.markers)globalThis.__aysuRegion.publicRows.push([p.id,p.name,p.sym,p.x,p.z]);\n'
(root/'assets/places60.js').write_text(places)
print('Physical venue and event integration complete')
