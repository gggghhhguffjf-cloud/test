import io,zipfile,re
from pathlib import Path
root=Path('release')
raw=Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes()
with zipfile.ZipFile(io.BytesIO(raw)) as z:
    assert z.testzip() is None
    z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '4.8.0' in s and '__aysuCar48' in s
def sub(a,b):
    global s
    assert s.count(a)==1,(a[:120],s.count(a))
    s=s.replace(a,b)
def section(a,b,repl):
    global s
    assert s.count(a)==1 and s.count(b)==1,(a,b)
    i=s.index(a);j=s.index(b,i)
    s=s[:i]+repl+'\n'+s[j:]
# Do not deform a merged traffic mesh: it contains unrelated body, tires and interior.
section('    function dentTraffic(other, nx, nz, shock) {','    function crash(speed, blocked, police) {',"""    function dentTraffic(other, nx, nz, shock) {
        if (!other.model || shock < 3) return;
        other.crashDamage = Math.min(1,(other.crashDamage||0)+shock*.025);
        // Baked traffic geometry mixes several materials. Never warp it.
        // Recoil, speed loss and collision response remain active.
    }""")
section('    function dent(car, d) {','    function hitPerson(speed, p) {',"""    function dent(car, d) {
        d=d||{};
        const damage=Math.max(0,Math.min(100,Number(d.damage)||0));
        const hit=d.hit||{n:1,side:0};
        const clamp481=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
        const zones=damage?Object.values(d.zones||{}).filter(h=>h&&Number.isFinite(h.x)&&Number.isFinite(h.z)&&Number.isFinite(h.power)).map(h=>({x:clamp481(h.x,-.95,.95),z:clamp481(h.z,-2.3,2.3),power:clamp481(h.power,0,1)})):[];
        if(damage&&!zones.length)zones.push({x:clamp481(hit.side,-.95,.95),z:(Math.sign(hit.n)||1)*2.15,power:damage*.01});
        const key=JSON.stringify(zones);
        for(const panel of car.children) {
            if(!panel.isMesh||!panel.geometry?.attributes.position)continue;
            const imported=car.userData.importedCar;
            // Imported body panels are explicitly tagged. Legacy hulls must use the paint material and have baked vertices.
            if(imported ? panel.userData.damageable!==true : panel.material!==car.userData.paint || panel.position.lengthSq()>.0001 || Math.abs(panel.scale.x-1)+Math.abs(panel.scale.y-1)+Math.abs(panel.scale.z-1)>.001)continue;
            if(!geometry.has(panel)){
                if(!zones.length)continue;
                panel.geometry=panel.geometry.clone();
                const p=panel.geometry.attributes.position,base=new Float32Array(p.count*3);
                for(let i=0;i<p.count;i++){base[3*i]=p.getX(i);base[3*i+1]=p.getY(i);base[3*i+2]=p.getZ(i);}
                geometry.set(panel,{base,key:null});
            }
            const record=geometry.get(panel);if(record.key===key)continue;record.key=key;
            const p=panel.geometry.attributes.position,orig=record.base;
            for(let i=0;i<p.count;i++){
                const x=orig[3*i],y=orig[3*i+1],z=orig[3*i+2];let dx=0,dy=0,dz=0;
                for(const h of zones){
                    const side=Math.abs(h.z)<1.7,dist2=(x-h.x)**2*(side?6:3.8)+(z-h.z)**2*(side?3.1:5.4);
                    if(dist2>9||y>1.12||y<.12)continue;
                    const taper=Math.min(1,(1.12-y)*8,(y-.12)*8);
                    const f=Math.exp(-dist2)*h.power*taper;
                    dx+=side?-Math.sign(h.x)*f*.095:-x*f*.027;
                    dy-=f*.018;
                    dz+=side?0:-Math.sign(h.z)*f*.14;
                }
                p.setXYZ(i,x+clamp481(dx,-.095,.095),y+clamp481(dy,-.025,.025),z+clamp481(dz,-.14,.14));
            }
            p.needsUpdate=true;
            // Preserve authored smooth normals on unindexed imported geometry.
            if(!imported&&panel.geometry.index)panel.geometry.computeVertexNormals();
            panel.geometry.computeBoundingSphere();
        }
        car.userData.damageZones=zones;
    }""")
# Old scenery had a full building occupying the northbound avenue. Remove the actual conflicting mesh, not just its collider.
sub('        building(i * 35, 168, 28, 14, 3 + Math.floor(rand() * 5));','        if(i!==0)building(i * 35, 168, 28, 14, 3 + Math.floor(rand() * 5)); else rand();')
sub('        tree(x, 154, 7 + rand() * 5, 1, 1);','        if(Math.abs(x)>=9)tree(x, 154, 7 + rand() * 5, 1, 1); else rand();')
# Lower curb clearance without removing walls, fences or indoor boundaries.
sub('                !(o.step && feet >= o.h - 0.0001) &&','                !(drive && !checkCamera && o.step && o.h <= .22) &&\n                !(o.step && feet >= o.h - 0.0001) &&')
# Exact road contact; no imaginary offset into buildings. Existing wall solids still block.
sub('if (drive && (0, district_1.room)({ x, z: z + r }))','if (drive && (0, district_1.room)({ x, z }))')
# Remove an invisible wide NPC buffer; physical rescue / collision handler remains.
pattern=r'            if \(drive &&\s*base_2\.state\.byRoad\?\.some\(\(p\) => Math\.hypot\(p\.x - x, p\.z - z\) < r \+ 0\.265 &&\s*Math\.hypot\(p\.x - x, p\.z - z\) < \(0, base_2\.dist\)\(base_2\.g, p\) - 0\.001\)\)\s*return true;'
s,n=re.subn(pattern,'            // Actual pedestrian contact is handled by rescue.hit and vehicleContact.',s);assert n==1,n
# Keep normal driving physics and surface dependent traction; smaller sample radius for tight alleys.
sub('[-1.32, 0, 1.32].some((b) => blocked(c.x + dx + s * b, c.z + dz - co * b, 0.98, true))','[-1.39, -.695, 0, .695, 1.39].some((b) => blocked(c.x + dx + s * b, c.z + dz - co * b, .91, true))')
sub('const model = (0, economy_1.spec)(), grip = (0, climate_1.climate)(base_2.g.day, base_2.g.time, base_2.opt.rain).grip;',"""const surfaceRoad = c.z>149 ? (Math.abs(c.x)<5 || (Math.abs(c.z-198)<4 && c.x>=-5 && c.x<=85) || (Math.abs(c.x-81)<4 && c.z<202)) : Math.abs(c.z-18-42*Math.round((c.z-18)/42))<5 || (c.z>=13 && Math.abs(c.x-48*Math.round(c.x/48))<5);
            const grass = c.z>170&&c.z<214&&c.x<-14&&Math.abs(c.z-193)>2&&Math.abs(c.x+49)>2;
            const model = (0, economy_1.spec)(), grip = (0, climate_1.climate)(base_2.g.day, base_2.g.time, base_2.opt.rain).grip*(surfaceRoad?1:grass?.68:.87);""")
# Do not teleport to lower speed on a curb: progressively bleed excessive speed.
sub('            speed = dynamics.speed;\n            steering = dynamics.steer / .59;',"""            if(!surfaceRoad&&Math.abs(dynamics.speed)>(grass?9:16))dynamics.speed-=Math.sign(dynamics.speed)*Math.min(Math.abs(dynamics.speed)-(grass?9:16),dt*(grass?3.5:1.7));
            speed = dynamics.speed;
            steering = dynamics.steer / .59;""")
# Spin imported wheels about the axle, retain the imported wheel pivot height.
sub('wheel.rotation.x += (speed * dt) / 0.346;','wheel.rotation.x = 0; wheel.rotation.z = 0; wheel.userData.spin = ((wheel.userData.spin||0)+(speed*dt)/.346)%(Math.PI*2); if(wheel.userData.importedWheel){ const axle=wheel.children[0]; if(axle)axle.rotation.x=wheel.userData.spin; } else wheel.rotation.x=wheel.userData.spin;')
sub('wheel.position.y = .344 +','wheel.position.y = (wheel.userData.restY ?? .344) +')
# Expose a minimal test hook only through the world API (no personal data).
sub('        walkTest: move,','        walkTest: move,\n        collisionTest: blocked,')
p.write_text(s.replace('4.8.0','4.8.1'))
p=root/'index.html';s=p.read_text();assert '4.8.0' in s
p.write_text(s.replace('4.8.0','4.8.1'))
# Adapt imported model without modifying the source GLB.
p=Path('release48/vehicle.js');s=p.read_text()
def edit(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
edit('if(owner){const p=pivots.get(owner);geo.translate(-p.x,-p.y,-p.z);}',"if(owner){const p=pivots.get(owner);geo.translate(-p.x,-p.y,-p.z);if(owner.startsWith('WheelFront'))geo.rotateY(Math.PI/6);}")
edit("const group=new T.Group();group.name='wheel';group.position.copy(p);\n    groups.set(name,group);root.add(group);","const group=new T.Group();group.name='wheel';group.position.copy(p);group.userData={restY:p.y,importedWheel:true};\n    const axle=new T.Group();group.add(axle);groups.set(name,axle);root.add(group);")
edit("if(/^Paint 1/i.test(name)){mat.color.set(color);paint=mat;}","if(/^Paint 1/i.test(name)){mat.color.set(color);mat.roughness=Math.max(.25,mat.roughness);mat.metalness=Math.min(.65,mat.metalness);paint=mat;}")
edit("if(env&&mat.isMeshStandardMaterial){mat.envMap=env;mat.envMapIntensity=.62;}","if(env&&mat.isMeshStandardMaterial){mat.envMap=env;mat.envMapIntensity=.48;}\n      if(/^Glass$/i.test(name)){mat.transmission=0;mat.transparent=true;mat.opacity=.38;mat.depthWrite=false;mat.roughness=.18;mat.metalness=.04;mat.envMapIntensity=.22;mat.color.setHex(0x91a8b7);}")
edit("mesh.castShadow=!mat.transparent;mesh.receiveShadow=true;","mesh.userData.damageable=!item.owner&&/^Paint [12]/i.test(mat.name||'');\n    mesh.castShadow=!mat.transparent;mesh.receiveShadow=true;")
Path('release48/vehicle481.js').write_text(s)
print('4.8.1: bounded body-only dents, original normals, corrected wheel pivots, curb clearance and surface traction.')
