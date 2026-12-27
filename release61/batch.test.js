// Numerically compare original joint meshes with the render batch in world space.
// Use the same vendored Three core and merge utility as the shipped browser build.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const source=name=>fs.readFileSync('release/assets/vendor/three/'+name,'utf8')
const moduleText=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64')
const run=async()=>{
 const core=moduleText(source('build/three.core.js'))
 const T=await import(core)
 const {mergeGeometries}=await import(moduleText(source('examples/jsm/utils/BufferGeometryUtils.js').replace("from 'three'","from '"+core+"'")))
 const read=(name,fn)=>vm.runInThisContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8')+'\n'+fn)
 const batch=Function(fs.readFileSync(__dirname+'/pace/mesh.js','utf8')+fs.readFileSync(__dirname+'/batch.js','utf8')+';return batchPerson')()
 const body=new T.Group(),arm=new T.Group(),panel=new T.PlaneGeometry(1,1,30,10)
 panel.userData.grid08=[30,10,1]
 body.add(arm)
 arm.add(new T.Mesh(panel,new T.MeshStandardMaterial({map:new T.Texture()})))
 batch({root:body},T,mergeGeometries)
 const testSkin=body.children.find(m=>m.isSkinnedMesh)
 const depthCam=new T.OrthographicCamera(-30,30,30,-30,.5,145)
 const geo=testSkin.geometry
 for(const height of [1024,2048,4096,8192,1024]){
    testSkin.onBeforeShadow({getRenderTarget:()=>({height})},testSkin,null,depthCam,geo)
    assert.equal(geo.drawRange.count,height<4096?600:1800)
    testSkin.onAfterShadow()
    assert.deepEqual(geo.drawRange,{start:0,count:1800})
 }
 const rig=new T.Group(),bones=new T.Group()
 bones.scale.setScalar(.001365);rig.add(bones)
 const shirt=new T.MeshStandardMaterial({map:new T.Texture()})
 const coat=new T.MeshStandardMaterial()
 const originals=[],joints=[]
 for(let i=0;i<6;i++){
    const joint=new T.Group()
    joint.position.set(i*30,155+i*85,2*i)
    const part=new T.Mesh(new T.BoxGeometry(72,94,22),shirt)
    part.position.set(4,75,10);part.rotation.z=i*.1;joint.add(part)
    joints.push(joint);originals.push(part)
    bones.add(joint)
 }
 const removable=new T.Mesh(new T.BoxGeometry(),coat)
 joints[0].add(removable);removable.visible=false
 batch({root:rig},T,mergeGeometries)
 assert.equal(removable.parent,joints[0])
 const skin=rig.children.find(m=>m.isSkinnedMesh)
 assert(skin&&skin.material===shirt)
 let max=0,count=0
 const v=new T.Vector3(),b=new T.Vector3()
 for(let t=0;t<48;t++){
    rig.rotation.y=t*.32;rig.scale.set(.92,.96,1.04)
    rig.position.set(37*t,1.5,76*t)
    joints.forEach((o,i)=>o.rotation.set(Math.sin(t*.09+i),.23*Math.cos(t*.08-i),i*.06))
    rig.updateMatrixWorld(true);skin.skeleton.update()
    let j=0
    for(const m of originals){
       const matrix=new T.Matrix4().multiplyMatrices(skin.skeleton.bones[originals.indexOf(m)].matrixWorld,m.matrix)
       const pos=m.geometry.attributes.position
       for(let i=0;i<pos.count;i++){
           v.fromBufferAttribute(pos,i).applyMatrix4(matrix)
           skin.getVertexPosition(j++,b).applyMatrix4(skin.matrixWorld)
           max=Math.max(max,v.distanceTo(b));count++
       }
    }
    assert.equal(j,skin.geometry.attributes.position.count)
 }
 assert(max<1e-5,'Vertex drift '+max)
 const display=read('equipment-view','displayItem61')
 const sizes=[]
 for(let id=1;id<=8;id++){
    const m=display({id},T,mergeGeometries)
    assert(m.children.length>0&&m.children.length<=4)
    for(const child of m.children){
       const g=child.geometry
       for(const a of ['normal','position','uv'])assert(g.attributes[a].array.every(Number.isFinite))
       assert(child.castShadow&&child.receiveShadow)
    }
    sizes.push(m.children.length)
 }
 console.log(JSON.stringify({vertices:count,maxDriftMeters:max,equipmentDrawGroups:sizes}))
}
run().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1})
