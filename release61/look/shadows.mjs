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

let calls=0,injectError=false
const sunPass=(lights,world,camera)=>{
 calls++
 assert(!mesh.castShadow)
 const active=[]
 world.traverseVisible(m=>{if(m.castShadow&&m.isInstancedMesh)active.push(m)})
 assert.equal(active.length,1)
 const slice=active[0],z=Array.from({length:slice.count},(_,i)=>slice.instanceMatrix.array[16*i+14])
 const expected=[]
 for(let i=0;i<96;i++){
   const b=new T.Sphere(new T.Vector3(0,0,i-30),Math.fround(mesh.geometry.boundingSphere.radius+.15))
   if(lights.length>1||sun.shadow.getFrustum().intersectsSphere(b))expected.push(i-30)
 }
 assert.deepEqual(z,expected)
 if(injectError)throw Error("interrupted pass")
}
r.shadowMap.render=sunPass
r.shadowMap.needsUpdate=true
for(const [dx,more,fail] of [[0,0,0],[0,0,0],[2,0,0],[3,1,0],[4,0,1],[5,0,0]]){
 sun.target.position.z=11+dx
 scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)
 scene.onBeforeRender(r,scene,cam)
 const z=Array.from({length:mesh.count},(_,i)=>mesh.instanceMatrix.array[16*i+14])
 assert(!z.includes(11)&&z.includes(-5))
 injectError=fail
 const render=()=>r.shadowMap.render(more?[sun,new T.PointLight()]:[sun],scene,cam)
 if(fail)assert.throws(render,/interrupted pass/)
 else render()
 assert(mesh.castShadow)
 assert(!scene.getObjectByName('sun batches').visible)
 scene.onAfterRender(r,scene,cam)
}
assert.equal(calls,6)
stats.detach(mesh)
assert.equal(scene.getObjectByName('sun batches').children.length,0)
console.log('Independent camera and sun lists, multiple lights, recovery and eviction')

scene.remove(mesh)
const parts=[]
let expected=0
r.shadowMap.render=(lights,world)=>{
 const seen=[]
 world.traverseVisible(m=>{if(m.castShadow&&m.isInstancedMesh)seen.push(m)})
 assert.equal(seen.length,1)
 assert.equal(seen[0].count,expected)
 const arr=seen[0].instanceMatrix.array
 assert.deepEqual(Array.from({length:expected},(_,i)=>arr[16*i+12]),parts.map(m=>m.base))
}
// Fresh map for pooled batches. Grow past the original capacity, then
// evict from the middle and verify the same source index in another cell.
r.shadowMap={...r.shadowMap}
const pass=()=>{
 expected=parts.length
 scene.updateMatrixWorld(true)
 scene.onBeforeRender(r,scene,cam)
 r.shadowMap.render([sun,new T.PointLight()],scene,cam)
 scene.onAfterRender(r,scene,cam)
}
for(let i=0;i<9;i++){
 const m=new T.InstancedMesh(mesh.geometry,mesh.material,1)
 m.castShadow=true;m.userData.pool08=true;m.base=i
 m.setMatrixAt(0,new T.Matrix4().makeTranslation(i,0,-6))
 m.setColorAt(0,new T.Color())
 parts.push(m);scene.add(m);stats.attach(m)
 pass()
}
for(const m of parts.splice(3,2)){stats.detach(m);scene.remove(m)}
pass()
for(const m of parts){stats.detach(m);scene.remove(m)}
assert.equal(scene.getObjectByName('sun batches').children.length,0)
console.log('Single caster batch, stable matrix order after growth and removals')
