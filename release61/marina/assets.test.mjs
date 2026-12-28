import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const lib='../../release/assets/vendor/three/'
const path=mkdtempSync(tmpdir()+'/coach-')
process.on('exit',()=>rmSync(path,{recursive:true}))
writeFileSync(path+'/package.json','{"type":"module"}')
for(const f of ['three.module.js','three.core.js'])writeFileSync(path+'/'+f,read(lib+'build/'+f))
const uri=pathToFileURL(path+'/three.module.js').href
const T=await import(uri)
const build=['loft','cutter','fleet','quay','garden','street'].map(n=>read(n+'.js')).join('\n')
assert.ok(read('../../release/assets/harbour.js').includes(build))
const {street11,fleet11,quay11}=Function(build+';return {street11,fleet11,quay11}')()
const scene=new T.Scene()
let calls=0,seed=123
const animate=fleet11(T,scene,()=>{calls++;return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296})
assert.equal(calls,45)
const matrix=new T.Matrix4(),p=new T.Vector3()
for(const t of [0,1,15,68,126]){
 animate(t)
 assert.equal(scene.children.length,5)
 const [a,b,c,moored,sailing]=scene.children
 for(const mesh of [a,b,c]){
   assert.equal(mesh.count,5)
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,matrix)
     p.setFromMatrixPosition(matrix)
     assert.ok(p.z<=-33&&p.z>=-78&&p.y<-.6&&p.y>-.78)
   }
 }
 assert.ok(moored.position.x+1.4<6.5)
 assert.ok(sailing.position.z<-7&&sailing.position.x<-2.5)
}
const rings=[]
quay11(T,(g,m,x)=>{if(!rings.length)scene.add(new T.Mesh(g,m));rings.push(x)})
assert.equal(new Set(rings).size,11)
assert.ok(rings.every(x=>x<6||x>12))
const obstacles=[{x:1,z:1,type:1},{x:52,z:5,type:1},{x:6,z:3,type:0}]
const g={x:2,z:1,day:1}
const refresh=street11(T,scene,obstacles)
const groups=scene.children.slice(-2)
function check(force,expected){
 refresh(g,p=>p.hit!==g.day,force)
 assert.deepEqual(groups.map(m=>m.count),expected)
 for(const m of groups)assert.equal(m.visible,m.count>0)
}
check(true,[1,1])
obstacles[0].hit=g.day
check(true,[0,1])
g.x=57
check(false,[1,0])
g.day++
check(true,[1,1])
g.x=110
check(false,[0,2])
let triangles=0
for(const {geometry:geo} of scene.children){
 const {position,normal,color}=geo.attributes
 for(const attr of [position,normal,color]){
   assert.equal(attr.count,position.count)
   assert.ok(attr.array.every(Number.isFinite),geo.name)
 }
 assert.ok(geo.index.array.every(i=>i<position.count))
 assert.ok(geo.boundingSphere.radius<11)
 triangles+=geo.index.count/3
 console.log(geo.name,geo.index.count/3)
}
assert.ok(triangles<24000)
console.log('Mesh library',triangles,'triangles. Debris, next day, LOD and RNG verified.')
