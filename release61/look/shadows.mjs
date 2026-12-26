import fs from 'node:fs'
import assert from 'node:assert/strict'
const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
const make=Function(fs.readFileSync('release61/visibility.js','utf8')+';return cityVisibility')()
const scene=new T.Scene(),sun=new T.DirectionalLight(),cam=new T.PerspectiveCamera(64,1,.1,64)
const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),96)
sun.castShadow=mesh.castShadow=true
scene.add(sun,sun.target,mesh)
sun.position.set(0,18,7);sun.target.position.set(0,0,11)
for(let i=0;i<96;i++){
 mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(0,0,i-30))
 mesh.setColorAt(i,new T.Color(.3,.7,.1))
}
const stats=make(T,scene,cam,sun)
stats.attach(mesh)
const r={shadowMap:{enabled:true,needsUpdate:true}}
for(const flag of [true,false,true,false]){
 scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)
 r.shadowMap.needsUpdate=flag
 scene.onBeforeRender(r,scene,cam)
 const z=Array.from({length:mesh.count},(_,i)=>mesh.instanceMatrix.array[16*i+14])
 assert.equal(z.includes(11),flag)
 assert(z.includes(-5)&&!z.includes(61))
 scene.onAfterRender(r,scene,cam)
}
console.log('Camera plus sun frustum retains offscreen casters, discards far blocks')
