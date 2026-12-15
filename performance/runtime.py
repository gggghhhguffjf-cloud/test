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
            const elapsed=globalThis.__aysuMovementFrameSeconds??dt;
            movementDebtPerf+=elapsed;
            const maxSteps=120;
            let steps=0;
            for(;movementDebtPerf>=step-1e-8&&steps<maxSteps;steps++){move(step);movementDebtPerf=Math.max(0,movementDebtPerf-step);}
            globalThis.__aysuMovementStats={elapsed,steps,simulated:steps*step,debt:movementDebtPerf,dropped:globalThis.__aysuMovementDropped??0,speed};
        }else{movementDebtPerf=0;walk=0;globalThis.__aysuMovementStats={elapsed:0,steps:0,simulated:0,debt:0,dropped:0,speed};}
        perf.mark('movement');""")
sub('        parcel.visible = !!base_2.g.orders?.ready;','        parcel.visible = !!base_2.g.orders?.ready;\n        perf.mark("services");')
sub('        places60.update(dt,t);','        places60.update(dt,t);\n        perf.mark("streaming");')
sub('        renderer.setRenderTarget(post ? res : null);','        perf.mark("presentation");\n        perf.renderStart(renderer);\n        renderer.setRenderTarget(post ? res : null);')
sub('            renderer.render(screen, ortho);\n        }\n    }\n    function leave()', '            renderer.render(screen, ortho);\n        }\n        perf.renderEnd(renderer);perf.mark("render");\n    }\n    function leave()')
sub('    gamepadInput();\n    if (base_1.state.mode','    gamepadInput();\n    const movementActive=base_1.state.mode===\'play\'&&!base_1.state.panel&&!document.hidden;\n    const movementElapsed=movementActive&&globalThis.__aysuLastMovementFrame!=null?Math.max(0,(t-globalThis.__aysuLastMovementFrame)/1000):0;\n    globalThis.__aysuMovementFrameSeconds=Math.min(2,movementElapsed);\n    globalThis.__aysuMovementDropped=Math.max(0,movementElapsed-2);\n    globalThis.__aysuLastMovementFrame=movementActive?t:null;\n    globalThis.__aysuPerf.begin(t);\n    if (base_1.state.mode')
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

# Render's fixed build command ends here. Keep pure Performance builds available.
import os, subprocess, sys
if os.environ.get("AYSU_WORLD61_RELEASE_SHA"):
    subprocess.run([sys.executable,"release61/build.py","--finish"],check=True)
