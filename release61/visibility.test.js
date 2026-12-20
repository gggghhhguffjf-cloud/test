const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const make=vm.runInThisContext(fs.readFileSync(__dirname+'/visibility.js','utf8')+'\ncityVisibility')
async function test(){
 const source=fs.readFileSync('release/assets/vendor/three/build/three.core.js')
 const T=await import('data:text/javascript;base64,'+source.toString('base64'))
 const n=1024,scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1.5,.2,100)
 const geometry=new T.BoxGeometry(),m=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(),n)
 scene.add(m);m.userData.static61=true
 const bounds=[]
 geometry.computeBoundingSphere()
 for(let i=0;i<n;i++){
  const transform=new T.Matrix4().makeTranslation((i%32-16)*3.5,i%5,Math.floor(i/32)*4-50)
  m.setMatrixAt(i,transform);m.setColorAt(i,new T.Color(i/n,1,0))
  const sphere=geometry.boundingSphere.clone().applyMatrix4(transform)
  sphere.radius=Math.fround(sphere.radius+.15);bounds.push(sphere)
 }
 const stats=make(T,scene,cam),r={shadowMap:{enabled:false}}
 let clipped=0
 for(let k=0;k<145;k++){
  cam.rotation.y=k*.05;cam.updateMatrixWorld()
  const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const other=k%13===4
  r.shadowMap.enabled=r.shadowMap.needsUpdate=k%7===0
  scene.onBeforeRender(r,scene,other?new T.Camera():cam)
  const mask=bounds.map((b,i)=>other||r.shadowMap.enabled||f.intersectsSphere(b)?i:-1).filter(i=>i>=0)
  assert.equal(mask.length,m.count)
  assert.equal(stats.submitted,m.count)
  clipped+=stats.skippedGroups
  for(let d=0;d<m.count;d++){
    assert.equal(m.instanceColor.array[3*d],mask[d]/n)
    assert.equal(m.instanceMatrix.array[16*d+12],bounds[mask[d]].center.x)
    assert.equal(m.instanceMatrix.array[16*d+14],bounds[mask[d]].center.z)
  }
  if(k%5===0)for(const attr of [m.instanceColor,m.instanceMatrix])attr.clearUpdateRanges()
  assert(m.instanceMatrix.updateRanges.length<=1)
 }
 assert(clipped>0)
 const version=m.instanceMatrix.version
 cam.position.x+=.000001;cam.updateMatrixWorld()
 scene.onBeforeRender(r,scene,cam)
 assert.equal(version,m.instanceMatrix.version)
 const sector=new T.InstancedMesh(geometry,new T.MeshBasicMaterial(),128)
 for(let i=0;i<128;i++){
   sector.setMatrixAt(i,new T.Matrix4().makeTranslation(0,0,i-64))
   sector.setColorAt(i,new T.Color(i/128,0,0))
 }
 stats.attach(sector);stats.attach(sector)
 scene.onBeforeRender(r,scene,cam)
 assert.equal(stats.batches,2);assert.equal(stats.total,n+128)
 assert(sector.count>0&&sector.count<128)
 const keep=sector.count
 stats.detach(sector);stats.detach(sector)
 scene.onBeforeRender(r,scene,cam)
 assert.equal(stats.batches,1);assert.equal(stats.total,n)
 assert.equal(sector.count,keep)
 stats.attach(sector)
 scene.onBeforeRender(r,scene,new T.Camera())
 assert.equal(sector.count,128)
 for(let i=0;i<128;i++)assert.equal(sector.instanceColor.array[i*3],i/128)
 scene.onBeforeRender(r,scene,cam)
 assert.equal(sector.count,keep)
 const full=new T.InstancedMesh(geometry,m.material,512)
 for(let i=0;i<512;i++){
   full.setMatrixAt(i,new T.Matrix4().makeTranslation(i%8-4,0,-30))
   full.setColorAt(i,new T.Color(0,1,0))
 }
 cam.rotation.y=0;cam.updateMatrixWorld()
 stats.attach(full);scene.onBeforeRender(r,scene,cam)
 assert.equal(full.count,512)
 assert(stats.acceptedGroups>=8&&stats.sphereTests<=n+128)
 const street=new T.Scene()
 const pane=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({transparent:true}),4)
 pane.material.name='harbour/street_lamp_01_glass'
 pane.userData.static61=true
 street.add(pane)
 for(let i=0;i<4;i++){
   pane.setMatrixAt(i,new T.Matrix4().makeTranslation(0,0,i*10-15))
   pane.setColorAt(i,new T.Color(i/4,0,0))
 }
 make(T,street,cam)
 street.onBeforeRender(r,street,cam)
 assert.equal(pane.count,2)
 street.onBeforeRender(r,street,new T.Camera())
 assert.equal(pane.count,4)
 console.log('Whole group fast path:',stats.acceptedGroups,'groups accepted')
 console.log('145 visibility passes matched brute force including shadows, secondary cameras and stable buffer reuse')
}
test().catch(e=>{console.error(e.message);process.exitCode=1})
