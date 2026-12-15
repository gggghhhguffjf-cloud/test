from pathlib import Path
import re
p=Path('release/game.js');s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
# Exact matrix equality: skip redundant deformation only when the pose has not changed.
sub('            j.b.updateMatrix();\n            if (j.reverse)',"""            j.b.updateMatrix();
            const e=j.b.matrix.elements;
            if(j.lastMatrix&&e.every((v,i)=>v===j.lastMatrix[i]))continue;
            if(!j.lastMatrix)j.lastMatrix=new Float64Array(16);
            j.lastMatrix.set(e);
            if (j.reverse)""")
# Use the same simulation functions with bounded fixed movement steps.
sub('    function tick(dt) {\n        renderer.info.autoReset=false;renderer.info.reset();',"""    let movementDebtPerf=0;
    function tick(dt) {
        const perf=globalThis.__aysuPerf;
        perf.startStages();
        renderer.info.autoReset=false;renderer.info.reset();""")
sub('        people(dt, t);\n        cars.progress(dt);\n        drivers.update(dt, t);',"""        perf.mark('physics');
        people(dt,t);
        perf.mark('npc');
        cars.progress(dt);
        drivers.update(dt,t);
        perf.mark('traffic');""")
sub('        if (!base_2.g.cruise && !base_2.state.scope && !base_2.state.swapping)\n            move(dt);\n        else\n            walk = 0;',"""        if (!base_2.g.cruise && !base_2.state.scope && !base_2.state.swapping){
            const step=1/60;
            movementDebtPerf=Math.min(movementDebtPerf+dt,step*6);
            for(let n=0;movementDebtPerf>=step-1e-8&&n<6;n++){move(step);movementDebtPerf=Math.max(0,movementDebtPerf-step);}
        }else{movementDebtPerf=0;walk=0;}
        perf.mark('movement');""")
sub('        parcel.visible = !!base_2.g.orders?.ready;','        parcel.visible = !!base_2.g.orders?.ready;\n        perf.mark("services");')
sub('        places60.update(dt,t);','        places60.update(dt,t);\n        perf.mark("streaming");')
sub('        renderer.setRenderTarget(post ? res : null);','        perf.mark("presentation");\n        perf.renderStart(renderer);\n        renderer.setRenderTarget(post ? res : null);')
sub('            renderer.render(screen, ortho);\n        }\n    }\n    function leave()', '            renderer.render(screen, ortho);\n        }\n        perf.renderEnd(renderer);perf.mark("render");\n    }\n    function leave()')
sub('    gamepadInput();\n    if (base_1.state.mode','    gamepadInput();\n    globalThis.__aysuPerf.begin(t);\n    if (base_1.state.mode')
sub('    base_1.state.world.tick(dt);','    try{base_1.state.world.tick(dt);}finally{globalThis.__aysuPerf.end();}')
sub('brand();\nmenu();\nrequestAnimationFrame(frame);','globalThis.__aysuPerf.attach({g:base_1.g,state:base_1.state,opt:base_1.opt});\nbrand();\nmenu();\nrequestAnimationFrame(frame);')
p.write_text(s)
# The regional groups are immutable after construction; retain exact matrices and geometry.
r=Path('release/assets/region49.js');s=r.read_text()
needle='scene.add(group);active.set(i,'
assert s.count(needle)==1,s.count(needle)
s=s.replace(needle,'scene.add(group);group.updateMatrixWorld(true);group.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false;});active.set(i,')
r.write_text(s)
p=Path('release/index.html');s=p.read_text()
s,n=re.subn(r'(<script src="game\.js[^"]*"></script>)',r'<script src="assets/perf-diagnostics.js"></script>\1',s);assert n==1
p.write_text(s)
Path('release/assets/perf-diagnostics.js').write_bytes(Path('performance/diagnostics.js').read_bytes())
print('Exact-pose deformation cache, static regional matrices, bounded fixed movement, F3 instrumentation')


# Existing free Render test server only: deploy a reviewed world-expansion commit.
# CI and ordinary performance builds remain unchanged unless explicitly pinned.
import os,subprocess,json,hashlib
world_release=os.getenv('AYSU_WORLD61_RELEASE_SHA','')
if world_release:
    assert re.fullmatch(r'[0-9a-f]{40}',world_release), 'Expected full reviewed commit SHA'
    manifest=json.loads(Path('release61/deploy-manifest.json').read_text())
    assert manifest['source']==world_release, 'Source commit mismatch'
    for name,expected in manifest['files'].items():
        data=Path(name).read_bytes()
        assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\x00'+data).hexdigest()==expected, 'Source blob mismatch: '+name
    subprocess.run(['python3','release61/integrate.py'],check=True)
    subprocess.run(['python3','release61/character-integrate.py'],check=True)
    subprocess.run(['python3','release61/vendor_character.py'],check=True)
    print('World preview source commit:',world_release)
