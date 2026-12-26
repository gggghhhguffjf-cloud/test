import assert from 'node:assert/strict'
import fs from 'node:fs'
import '../grid.js'
import '../world.js'
import '../avenue.js'
import './surface.js'
const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
globalThis.document={createElement(){return {getContext(){return {fillRect(){},fillText(){}}}}}}
const empty=()=>new T.Group()
const g={x:0,z:0}
const scene=new T.Scene()
scene.userData.facades08=[]
const tex=new Proxy({}, {get:()=>new T.Texture()})
// All model placements succeed; the colliders must leave a pedestrian path.
globalThis.Harbour61={place:()=>true}
const world=__aysuWorld61.create(T,scene,tex,[],g,{crowd:1},()=>({root:empty()}),empty)
const kinds=new Set(),examined=new Set()
let visits=0,hazards=0
for(const site of __aysuWorld61.layouts){
 if(site.excluded)continue
 g.x=site.x+80;g.z=site.z+80
 world.stream()
 const cell=world.active.get(site.i)
 assert(cell,'Missing sector '+site.i)
 kinds.add(site.theme[0]);examined.add(site.i)
 for(const m of cell.group.children)if(m.instanceMatrix)assert(m.instanceMatrix.array.every(Number.isFinite))
 for(const v of site.venues){
   visits++
   for(let dz=-10;dz<2.2;dz+=.25)for(const o of cell.colliders){
    if(Math.abs(o.x-v.x)<o.a+.29&&Math.abs(o.z-v.z-dz)<o.b+.29)hazards++
   }
 }
 assert.equal(scene.userData.facades08.length,[...world.active.values()].reduce((sum,v)=>sum+v.s.buildings.length,0))
}
assert.equal(kinds.size,12);assert.equal(visits,24);assert.equal(hazards,0)
console.log(examined.size,'streamed cells,',kinds.size,'district styles,',visits,'clear doors and service approaches')
