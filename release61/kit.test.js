const assert=require('node:assert/strict')
const {items61,kit61,reward61,pay61,draw61,spend61,refill61}=require('./kit')
const g={money:0,artifact:2,ownedRelics:[1,2],crews:[0,0]}
const k=kit61(g)
assert.equal(g.artifact,0)
assert.deepEqual(g.ownedRelics,[1,2])
assert.deepEqual(k.stock,{})
const pay=n=>g.money+n>=0&&(g.money+=n,true)
for(const w of items61.slice(1)){
 const id=w.id
 assert(!draw61(g,id))
 g.money=0
 assert(!pay61(g,id,false,()=>true,pay))
 g.money=w.price
 assert(!pay61(g,id,false,()=>false,pay))
 assert(pay61(g,id,false,()=>true,pay))
 assert(!pay61(g,id,false,()=>true,pay))
 assert.equal(g.money,0)
 assert(draw61(g,id))
 if(!w.capacity){
   assert(!pay61(g,id,true,()=>true,pay))
   assert(spend61(g))
   continue
 }
 for(let i=0;i<w.capacity;i++)assert(spend61(g))
 assert(!spend61(g))
 assert.equal(refill61(g),w.capacity)
 assert.equal(refill61(g),0)
 assert.equal(k.stock[id].reserve,w.capacity)
 g.money=35
 assert(pay61(g,id,true,()=>true,pay))
 assert.equal(g.money,0)
 assert.equal(k.stock[id].reserve,2*w.capacity)
 assert.equal(kit61(JSON.parse(JSON.stringify(g))).selected,id)
}
for(const i of [0,1]){
 const a={crews:[0,0]}
 for(const j of [0,1]){
   assert(!reward61(a,i,j))
   a.crews[i]++
   assert(reward61(a,i,j))
   assert(!reward61(a,i,j))
 }
}
console.log('8 types, acquisition, debit, depletion, reload, old inventory and four one-time rewards passed')
