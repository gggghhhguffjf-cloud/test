import fs from 'node:fs'
import assert from 'node:assert/strict'
const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
const js=fs.readFileSync('release/game.js','utf8'),fleet=JSON.parse(fs.readFileSync('release61/uz/fleet.json'))
const make=Function('T','coachwork',fs.readFileSync('release61/cars.js','utf8')+';return coach61')(T,fleet)
const bake=Function('T',js.slice(js.indexOf('function bake(template'),js.indexOf('// Oriented boxes mirror'))+';return bake')(T)
let count=0,previous=0
for(const kind in fleet){
 const body=make(0xad7878,null,kind,false),model=bake(body,null)
 assert.equal(model.children.length,4)
 assert.equal(model.name,fleet[kind][1])
 let input=0,output=0,far=0
 body.traverse(o=>{if(o.isMesh)input+=o.geometry.index?.count??o.geometry.attributes.position.count})
 for(const m of model.children){
    const g=m.geometry
    assert(g.index,'missing index '+kind)
    output+=g.index.count;far+=g.userData.reach08||g.index.count
    const p=g.attributes.position
    assert(Math.max(...g.index.array)<p.count)
    count+=p.count;previous+=g.index.count
 }
 assert.equal(input,output);assert(far<.93*output,kind)
}
assert(count<.65*previous)
console.log('16 traffic bodies, all triangles retained, vertex records',previous,'to',count)
