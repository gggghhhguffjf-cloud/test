from pathlib import Path
import re
p=Path('release/game.js');s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
# The inherited icon table does not include every lucide icon name. Protect all markers.
s,n=re.subn(r'icons\[name\](\s*\.map\()',r'(icons[name] || icons.MapPin)\1',s);assert n==1,('icon lookup',n)
# Retain previous world, UI and all save keys.
sub('globalThis.__aysuPlaces60Active=places60;','''globalThis.__aysuPlaces60Active=places60;
    const world61=globalThis.__aysuWorld61.create(T,scene,tex,solids,base_2.g,base_2.opt,(id,variant)=>(0,actor_1.actor)(tex.neighbors,id,variant),(color,kind)=>(0,car_1.sedan)(color,env,kind,false),base_2.toast,base_2.save);
    globalThis.__aysuWorld61Active=world61;''')
sub('    function blocked(x, z, r, drive = false, checkCamera = false, feet = 0) {','    function blocked(x, z, r, drive = false, checkCamera = false, feet = 0) {\n        if(!checkCamera&&world61.trafficBlocked(x,z,r))return true;')
sub('const regionKey=region.stats.revision||0;','const regionKey=(region.stats.revision||0)+":"+world61.stats.revision;')
sub('        places60.update(dt,t);','        places60.update(dt,t);\n        world61.update(dt,t);')
sub('        region.update(origin.x,origin.z,.7);','        region.update(origin.x,origin.z,.7);\n        world61.update(.2,0);')
sub('const surfaceRoad = c.z>=246 ?', 'const surfaceRoad = globalThis.__aysuGrid61.inside(c.x,c.z) ? globalThis.__aysuGrid61.road(c.x,c.z) : c.z>=246 ?')
sub('Math.min(W / 550,H / 1180)','Math.min(W / 6200,H / 9200)')
sub('c.regionOverview ? 550 :','c.regionOverview ? 2610 :')
sub('const site=[...globalThis.__aysuRegion.points,...globalThis.__aysuPlaces60.markers].find(q=>q.id===p.id);','const site=[...globalThis.__aysuRegion.points,...globalThis.__aysuPlaces60.markers].find(q=>q.id===p.id);')
sub("    if(!selected && globalThis.__aysuPlaces60Active?.interact())return;", "    if(!selected && (globalThis.__aysuWorld61Active?.interact()||globalThis.__aysuPlaces60Active?.interact()))return;")
sub("const inside = (0, district_1.room)() || places60.roomAt(base_2.g.x,base_2.g.z);","const inside = (0, district_1.room)() || places60.roomAt(base_2.g.x,base_2.g.z) || (world61.roomAt(base_2.g.x,base_2.g.z)?'world61':'');")
# GPS draws shortest graph path in the new area; retain old map route as fallback.
sub("            if(dest.z>246||base_2.g.z>246){ctx.lineTo(px(0),pz(base_2.g.z));ctx.lineTo(px(0),pz(dest.z));}", """            const graph61=globalThis.__aysuGrid61.cachedRoute(base_2.g,dest);
            if(graph61){for(const q of graph61.points)ctx.lineTo(px(q.x),pz(q.z));c.route61=graph61;}
            else if(dest.z>246||base_2.g.z>246){ctx.lineTo(px(0),pz(base_2.g.z));ctx.lineTo(px(0),pz(dest.z));c.route61=null;}""")
# Update exploration denominator from actual marker count.
s=s.replace("+' / 6</p>'","+' / '+globalThis.__aysuRegion.points.length+'</p>'")
sub("    progress(1, 'Город готов');", """    progress(.997,'Подготовка расширенных районов');\n    globalThis.__aysuWarm51.world61Passes=await world61.warm(renderer,cam);\n    world61.update(.2,0);\n    progress(1, 'Город готов');""")
# Separate candidate identity, unchanged localStorage save key.
s=s.replace('6.0.0-preview.2','6.1.0-world-preview.2')
p.write_text(s)
p=Path('release/index.html');s=p.read_text().replace('6.0.0-preview.2','6.1.0-world-preview.2')
s,n=re.subn(r'(<script src="game\.js[^"]*"></script>)',r'<script src="assets/grid61.js?v=6.1.0-world-preview.2"></script><script src="assets/world61.js?v=6.1.0-world-preview.2"></script>\1',s);assert n==1
p.write_text(s)
Path('release/assets/grid61.js').write_bytes(Path('release61/grid.js').read_bytes())
Path('release/assets/world61.js').write_bytes(Path('release61/world.js').read_bytes())
print('Integrated expansion into existing map, driving road classification, collision revision and runtime')

# Report extension metrics in the existing F3 export without replacing diagnostics.
f=Path('release/assets/perf-diagnostics.js');d=f.read_text();needle='frame.sectors=globalThis.__aysuRegionActive?.stats.loaded??null;';assert d.count(needle)==1;d=d.replace(needle,needle+'frame.world61=globalThis.__aysuWorld61Active?{...globalThis.__aysuWorld61Active.stats}:null;');f.write_text(d)

import runpy
runpy.run_path("release61/runtime61.py")
