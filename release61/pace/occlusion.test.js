const assert=require('node:assert/strict'),fs=require('fs')
const make=Function(fs.readFileSync('release61/visibility.js','utf8')+';return cityVisibility')()
async function test(){
 const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
 const cam=new T.PerspectiveCamera(90,1,.02,800),scene=new T.Scene()
 cam.position.set(0,2,0);cam.updateMatrixWorld()
 scene.userData.facades08=[{x:0,z:-12,w:10,d:4,h:7}]
 const m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),9)
 const poses=[[0,2,-26],[0,2,-8],[0,2,-10],[0,10,-11],[10,2,-13],[0,2,-16],[6,2,-14],[1,4,-45],[-12,2,-14]]
 poses.forEach((a,i)=>{m.setMatrixAt(i,new T.Matrix4().makeTranslation(...a));m.setColorAt(i,new T.Color())})
 scene.add(m)
 const c=make(T,scene,cam),r={shadowMap:{enabled:false},domElement:{height:1080}}
 c.attach(m)
 scene.onBeforeRender(r,scene,cam)
 assert.equal(m.count,6)
 const matrix=new T.Matrix4()
 for(let i=0;i<m.count;i++){
  m.getMatrixAt(i,matrix);assert(matrix.elements[14]>=-14)
 }
 scene.onAfterRender(r,scene,cam)
 r.shadowMap.enabled=r.shadowMap.autoUpdate=true
 scene.onBeforeRender(r,scene,cam)
 assert.equal(m.count,9)
 console.log('Hidden instances culled, foreground, edges and shadows retained')
}
test().catch(e=>{console.error(e.message.slice(0,260));process.exitCode=1})
