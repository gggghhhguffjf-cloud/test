"""Prewarm on the actual production renderer path, including its real output target.
The prior offscreen-only warmup misses shader variants dependent on target/color space.
Keep all original geometry, materials, quality settings and save data.
"""
from pathlib import Path
p=Path('release/game.js');s=p.read_text()
a="    places60.update(.2,0);\n    progress(1, 'Город готов');"
assert s.count(a)==1
s=s.replace(a,"""    places60.update(.2,0);
    progress(.995, 'Проверка графических программ основного кадра');
    const originalCamPerf=cam.clone();
    const savedVisibilityPerf=[];
    let mainPassesPerf=0;
    try {
        renderer.setRenderTarget(null);
        for(const entry of places60.warmTargets()){
            savedVisibilityPerf.length=0;
            for(const [o,v] of children60)if(!o.isLight&&o!==sun.target){savedVisibilityPerf.push([o,o.visible]);o.visible=o===entry.root;}
            entry.root.traverse(o=>{savedVisibilityPerf.push([o,o.visible]);o.visible=true;});
            cam.position.set(entry.x+10,13,entry.z-17);
            cam.lookAt(entry.x,1.5,entry.z);cam.updateMatrixWorld(true);
            if(renderer.compileAsync)await renderer.compileAsync(scene,cam);
            renderer.render(scene,cam);
            mainPassesPerf++;
            for(let i=savedVisibilityPerf.length-1;i>=0;i--){const [o,v]=savedVisibilityPerf[i];o.visible=v;}
            savedVisibilityPerf.length=0;
            await new Promise(resolve=>requestAnimationFrame(resolve));
        }
    }finally{
        for(let i=savedVisibilityPerf.length-1;i>=0;i--){const [o,v]=savedVisibilityPerf[i];o.visible=v;}
        cam.copy(originalCamPerf);cam.updateMatrixWorld(true);
        renderer.setRenderTarget(restoreTarget60);
        renderer.shadowMap.needsUpdate=shadowUpdate60||renderer.shadowMap.enabled;
    }
    globalThis.__aysuWarm51.mainPasses=mainPassesPerf;
    progress(1, 'Город готов');""")
p.write_text(s)
print('Main-framebuffer warmup enabled for all ten existing venue targets')
