import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const lib='../release/assets/vendor/three/'
const path=mkdtempSync(tmpdir()+'/coach-')
process.on('exit',()=>rmSync(path,{recursive:true}))
writeFileSync(path+'/package.json','{"type":"module"}')
for(const f of ['three.module.js','three.core.js'])writeFileSync(path+'/'+f,read(lib+'build/'+f))
const uri=pathToFileURL(path+'/three.module.js').href
const T=await import(uri)
const utils=read(lib+'examples/jsm/utils/BufferGeometryUtils.js')
  .replaceAll("'three'", "'"+uri+"'")
const {mergeGeometries}=await import('data:text/javascript;base64,'+Buffer.from(utils).toString('base64'))
const factory=Function("T","mergeGeometries","coachwork","document",read('cars.js')+";return coach61")(
  T,mergeGeometries,JSON.parse(read('uz/fleet.json')),
  {createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})})})
const kinds='taxi hatch van suv tracker pickup rally classic coupe luxe gt wagon touring roadster sedan patrol'.split(' ')
for(const kind of kinds)for(const live of [true,false]){
  const car=factory(0x074558,null,kind,live)
  assert.equal(car.name,JSON.parse(read('uz/fleet.json'))[kind][1])
  assert.equal(car.children.filter(w=>w.name==='wheel').length,4)
  assert.ok(car.userData.cabin61.seats>=2)
  if(live)assert.equal(car.userData.paint.clearcoat,.79)
  let glass=0
  car.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    assert.ok(p.count>0&&p.array.every(Number.isFinite),kind)
    if(o.material.transparent&&!o.material.depthWrite&&o.material.opacity<.27)glass+=p.count
  })
  assert.ok(glass>8,kind)
}
console.log('16 Chevrolet variants x 2 detail modes, finite vertices, windows, seating, paint, wheels')
