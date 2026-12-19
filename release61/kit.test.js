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

const {stance61,impact61}=require('./kit')
const b={energy:95,life60:{skills:{strength:1}}},s=stance61()
const punch=()=>s.strike(b,items61[0],false)
assert.equal(punch(),19)
s.step(.55);assert.equal(punch(),19)
s.step(.55);assert(punch()>19)
s.step(2);assert.equal(s.combo,0)
assert(s.defend(b,false,1));assert(!s.defend(b,true,1));assert.equal(punch(),0)
s.step(1.3);assert(s.defend(b,true,-1));assert.equal(s.evade,-1)
s.step(.34);assert.equal(s.evade,0)
b.life60.skills.strength=49
assert(punch()>19)
s.step(2);b.energy=3;assert(punch()<19)
b.energy=0;assert.equal(punch(),0)
assert(!s.defend(b,true,-1))
const officer={}
assert(!impact61(officer,70));assert.equal(officer.balance61,30)
assert(impact61(officer,30));assert.equal(officer.balance61,0)
console.log("Combo window, stamina, strength, guard, recovery and balance passed")
{
 const {needsReload61}=require('./kit')
 const old={kit61:{selected:4}}
 assert.equal(needsReload61(old),false)
 for(const item of items61.slice(1)){
    const g={}
    assert.equal(needsReload61(g),false)
    assert(pay61(g,item.id,false,()=>true,()=>true))
    assert(draw61(g,item.id))
    assert.equal(needsReload61(g),false)
    spend61(g)
    assert.equal(needsReload61(g),!!item.capacity)
    g.kit61.stock[item.id].reserve=0
    assert.equal(needsReload61(g),false)
 }
 console.log('R opens equipment except when the equipped gun can reload')
}
