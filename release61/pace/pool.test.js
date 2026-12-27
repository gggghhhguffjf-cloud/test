const fs=require('node:fs'),assert=require('node:assert/strict')
const create=Function(fs.readFileSync('release61/visibility.js','utf8')+';return cityVisibility')()
async function verify(){
 const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.01,100),r={shadowMap:{enabled:false}}
 cam.updateMatrixWorld()
 const stats=create(T,scene,cam),geo=new T.BoxGeometry(),mat=new T.MeshStandardMaterial()
 const sources=[]
 for(let i=0;i<20;i++){
   const m=new T.InstancedMesh(geo,mat,12)
   m.userData.pool08=true
   for(let k=0;k<12;k++){
     m.setColorAt(k,new T.Color(i/20,k/12,.5))
     m.setMatrixAt(k,new T.Matrix4().makeTranslation(i-10,0,k%2?22:-22))
   }
   scene.add(m);stats.attach(m);sources.push(m)
 }
 const render=(c=cam)=>{
  scene.onBeforeRender(r,scene,c)
  const visible=scene.children.filter(e=>e.visible&&e.count)
  const result=visible.map(m=>m.count)
  if(c===cam&&!r.shadowMap.enabled){
   const actual=visible[0]
   for(let i=0;i<result[0];i++)assert.equal(actual.instanceMatrix.array[i*16+14],-22)
  }
  scene.onAfterRender(r,scene,c)
  return result
 }
 assert.deepEqual(render(),[120])
 assert.deepEqual(render(),[120])
 const batch=scene.children.find(m=>m.name==='street batch')
 const version=batch.instanceMatrix.version
 cam.position.x=.01;cam.updateMatrixWorld()
 assert.deepEqual(render(),[120])
 assert.equal(batch.instanceMatrix.version,version,'camera jitter must not reupload identical batches')
 cam.position.x=6;cam.updateMatrixWorld()
 assert(render()[0]<120)
 assert(batch.instanceMatrix.version>version)
 cam.position.x=0;cam.updateMatrixWorld();assert.deepEqual(render(),[120])
 cam.rotation.y=Math.PI/2;cam.updateMatrixWorld()
 scene.onBeforeRender(r,scene,cam)
 assert(sources.every(m=>!m.visible),'no empty submissions')
 scene.onAfterRender(r,scene,cam)
 assert(sources.every(m=>m.visible),'restore sources for secondary cameras')
 cam.rotation.y=0;cam.updateMatrixWorld()
 assert.deepEqual(render(),[120])
 sources[5].visible=false
 assert.deepEqual(render(),[114])
 stats.detach(sources[7]);scene.remove(sources[7])
 assert.deepEqual(render(),[108])
 assert.deepEqual(render(new T.Camera()),Array(18).fill(12))
 r.shadowMap.enabled=r.shadowMap.needsUpdate=true
 assert.deepEqual(render(),Array(18).fill(12))
 assert(sources[0].visible&&!sources[5].visible)
 console.log('Merged batches and streaming with clean shadow and secondary passes')
}
verify().catch(e=>{console.error(e.message.slice(0,360));process.exitCode=1})
