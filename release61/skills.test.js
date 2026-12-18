const assert=require('node:assert/strict')
const {training,officeClue}=require('./grid')
for(const [key,start] of Object.entries({agility:5,composure:3,resilience:2,luck:2,intelligence:7,endurance:4})){
 const g={life60:{skills:{}}}
 for(const rank of [start,undefined,NaN,Infinity,'27',-3]){
    g.life60.skills[key]=rank
    assert.equal(training(g,key),0)
 }
 let last=0
 for(let level=start+1;level<=49;level++){
   g.life60.skills[key]=level
   const value=training(g,key)
   assert(value>last&&value<=1)
   last=value
 }
 assert.equal(last,1)
}
for(let i=0;i<3;i++){
 const gate=8+4*i
 for(let intelligence=7;intelligence<=49;intelligence++){
   assert.equal(Boolean(officeClue({life60:{skills:{intelligence}}},i)),intelligence>=gate)
 }
}
assert.equal(training(null,'luck'),0)
console.log('Six progression curves and office skill gates passed')
