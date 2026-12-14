import zipfile,io,re
from pathlib import Path
root=Path('release')
raw=Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes()
with zipfile.ZipFile(io.BytesIO(raw)) as z:
    assert z.testzip() is None
    z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '4.8.1' in s
def sub(a,b):
    global s
    assert s.count(a)==1, (a[:150],s.count(a))
    s=s.replace(a,b)
sub("    ['car', 'Машина', 'CarFront', -3.46, 14.35],","    ...globalThis.__aysuRegion.publicRows,\n    ['car', 'Машина', 'CarFront', -3.46, 14.35],")
sub("    const { parked, solids, shadow: shadowMat, update: cityUpdate, } = (0, city_1.city)(scene, tex, fx.reflect, hidden);","    const { parked, solids, shadow: shadowMat, update: cityUpdate, } = (0, city_1.city)(scene, tex, fx.reflect, hidden);\n    const region=globalThis.__aysuRegion.create(T,scene,tex,solids,base_2.g,base_2.opt,base_2.toast,base_2.save); globalThis.__aysuRegionActive=region;")
sub("if (Math.abs(x) > 100 ||\n                z > 246 ||\n                (z < (drive ? 1 : 0.86) &&\n                    (drive || Math.abs(x - 9) > 2.04 || z < -17.66)))","if (!globalThis.__aysuRegion.inside(x,z) && (Math.abs(x) > 100 ||\n                z > 246 ||\n                (z < (drive ? 1 : 0.86) &&\n                    (drive || Math.abs(x - 9) > 2.04 || z < -17.66))))")
sub("        cityUpdate(t, day);","        region.update(base_2.g.x,base_2.g.z,day);\n        cityUpdate(t, day);")
# Ensure region state tracks immediately before movement after loading a saved position.
sub("        const origin = { x: base_2.g.x, z: base_2.g.z };","        const origin = { x: base_2.g.x, z: base_2.g.z };\n        region.update(origin.x,origin.z,.7);")
sub("    if (!p || (0, rp_1.newPlace)(p))\n        return;","    if(p?.id?.startsWith('region-')){const site=globalThis.__aysuRegion.points.find(q=>q.id===p.id); if(site){(0,base_2.panel)('region-info',site.name,'<p>'+site.description+'</p><p>Исследовано: '+Object.keys(base_2.g.regionSeen||{}).length+' / 6</p>');return;}}\n    if (!p || (0, rp_1.newPlace)(p))\n        return;")
# Regional overview toggles independently of the original local map.
sub("k = venue ? 300 / venue.w : mini ? 3.18 : Math.min(W / 236, H / 282);","k = venue ? 300 / venue.w : mini ? 3.18 : c.regionOverview ? Math.min(W / 550,H / 1180) : Math.min(W / 236, H / 282);")
sub("const a = venue ? venue.x : mini ? base_2.g.x : 0, b = venue ? venue.z : mini ? base_2.g.z : 113;","const a = venue ? venue.x : mini ? base_2.g.x : c.regionOverview ? 0 : base_2.g.z>246 ? base_2.g.x : 0, b = venue ? venue.z : mini ? base_2.g.z : c.regionOverview ? 550 : base_2.g.z>246 ? base_2.g.z : 113;\n    c.mapTransform={a,b,k};")
sub("        rect(-360, -360, 720, 360, '#225364');","        rect(-360, -360, 720, 360, '#225364');\n        globalThis.__aysuRegion.map(ctx,rect,px,pz,mini,k,base_2.g);")
sub("            if (!mini) {\n                // Keep symbols legible around the player and at dense storefronts.","            if (!mini && c.regionOverview && !p.id.startsWith('region-') && p.id!=='car' && p.id!==base_2.g.target) return;\n            if (!mini) {\n                // Keep symbols legible around the player and at dense storefronts.")
sub("circle(mx, mz, mini ? 8 : 16, p.id === base_2.g.target","circle(mx, mz, mini ? 8 : c.regionOverview ? 7 : 16, p.id === base_2.g.target")
sub("ctx.font = 'bold 21px Arial';","ctx.font = c.regionOverview ? 'bold 10px Arial' : 'bold 21px Arial';")
sub("ctx.fillText(i + 1, px(mx), pz(mz) + 7);","ctx.fillText(i + 1, px(mx), pz(mz) + (c.regionOverview?3:7));")
sub("    const c = (0, base_2.$)('#map');\n    draw(c, false);","    const c = (0, base_2.$)('#map');\n    c.regionOverview=base_2.g.z>246;\n    const toggle=document.createElement('button');toggle.type='button';toggle.className='spot';toggle.textContent='Весь регион / район';toggle.onclick=()=>{c.regionOverview=!c.regionOverview;draw(c,false);};c.parentNode.insertBefore(toggle,c);\n    draw(c, false);")
sub("let r = c.getBoundingClientRect(), k = Math.min(r.width / 236, r.height / 282);\n        let p = {\n            x: (e.clientX - r.left - r.width / 2) / k,\n            z: (e.clientY - r.top - r.height / 2) / k + 113,\n        };","let r=c.getBoundingClientRect(), {a,b,k}=c.mapTransform;\n        let p={x:((e.clientX-r.left)*c.width/r.width-c.width/2)/k+a,z:((e.clientY-r.top)*c.height/r.height-c.height/2)/k+b};")
sub("if ((0, base_2.dist)(p, nearest) < 10) {","if (nearest && (0, base_2.dist)(p, nearest) < (c.regionOverview?22:10)) {")
# Give direct routes to the new districts along the main road (not arbitrary straight lines through buildings).
sub("            ctx.lineTo(px(dest.x), pz(dest.z));","            if(dest.z>246||base_2.g.z>246){ctx.lineTo(px(0),pz(base_2.g.z));ctx.lineTo(px(0),pz(dest.z));}\n            ctx.lineTo(px(dest.x), pz(dest.z));")
sub("const surfaceRoad = c.z>149 ?", "const surfaceRoad = c.z>=246 ? ([-120,0,120].some(x=>Math.abs(c.x-x)<(x===0?8:5)) || Math.abs(((c.z-246)%144)-4)<5) : c.z>149 ?")
p.write_text(s.replace('4.8.1','4.9.1'))
p=root/'index.html';s=p.read_text();assert '4.8.1' in s
s=s.replace('4.8.1','4.9.1')
s,n=re.subn(r'<script src="game\.js[^"]*"></script>','<script src="assets/region49.js?v=4.9.1"></script><script src="game.js?v=4.9.1"></script>',s);assert n==1
p.write_text(s)
(root/'assets/region49.js').write_bytes(Path('release49/region.js').read_bytes())
print('Integrated northern region into existing city, map, movement and saves')
