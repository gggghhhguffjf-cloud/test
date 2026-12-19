const assert=require('node:assert/strict')
require('./grid')
const {stops,stopAt,playNote}=require('./world')
let g={x:0,z:0}
assert.equal(stopAt(g),undefined)
function visit(i){
 const v=stops[i]
 g.x=v.x;g.z=v.z+2.1
 for(const o of [{drive:true},{passenger61:0},{cruise:{}}])assert.equal(stopAt({...g,...o}),undefined)
 assert.equal(stopAt(g),v)
 const result=playNote(g,v)
 assert.ok(result.melody.length>=3)
 g=JSON.parse(JSON.stringify(g))
 return result.xp
}
for(const i of [2,1,0,2,0,1])assert.equal(visit(i),0)
assert.equal(visit(2),45)
for(const i of [0,1,2])assert.equal(visit(i),0)
for(let i=3;i<stops.length;i++){
 assert.equal(visit(i),10);assert.equal(visit(i),0)
}
console.log('Wrong and correct order, persisted progress, walking range and one-time rewards')
