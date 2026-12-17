const assert=require('node:assert/strict'),home=require('./household.js')
const p={day:1,money:3,bag:{water:2,apple:1,keys:1,buns:1,camera:1,parcel:1},fish:2,vehicles:{4:{color:1}}}
assert(!home.transfer(p,'__proto__',false))
assert(home.transfer(p,'water',false))
assert(home.transfer(p,'fish',false))
assert(!home.transfer(p,'bread',true))
const g=JSON.parse(JSON.stringify(p))
const receipt=home.arrest(g)
assert.deepEqual(receipt.forfeit,{water:1,apple:1,fish:1})
assert.deepEqual(receipt.returned,{keys:1,buns:1,camera:1,parcel:1})
assert.deepEqual(g.bag,{})
assert.equal(g.fish,0)
assert.deepEqual(g.vehicles,p.vehicles)
for(const id of ['parcel','keys','buns','water','fish','camera']){
 assert.equal(home.count(g,id,true),1)
 assert(home.transfer(g,id,true))
 assert(!home.transfer(g,id,true))
 assert.equal(home.count(g,id,false),1)
}
let called=false
home.vault(g,()=>called=true,()=>false)
assert(!called)
console.log('Storage, save roundtrip, seizure, protected jobs and duplicate transfer checks passed')
const order={quest:[1,0,0],target:'rus',bag:{buns:1}}
assert.equal(home.breadTarget(order),'rus')
home.arrest(order)
assert.equal(order.target,'home')
assert.equal(home.breadTarget(order),'home')
assert(home.transfer(order,'buns',true))
assert.equal(order.target,'rus')
order.target='fish'
assert(home.transfer(order,'buns',false))
assert.equal(order.target,'fish')
order.vault61={}
assert.equal(home.breadTarget(order),'lena')
console.log('Order recovery and unrelated waypoint retention passed')
const flat={day:1,money:540,mood:60,energy:42}
let xp=0
const use=(id)=>home.use(flat,id,()=>true,()=>{},n=>xp+=n)
assert(!use('shelf'))
assert(!home.furnish(flat,'lamp',()=>false))
assert(!home.furnish(flat,'__proto__',()=>true))
for(const id of ['espresso','shelf','lamp']){
 assert(home.furnish(flat,id,()=>true))
 assert(!home.furnish(flat,id,()=>true))
}
assert.equal(flat.money,0)
assert(use('lamp')&&!flat.fittings61.on)
for(const id of ['wash','espresso','shelf']){
 assert(use(id))
 assert(!use(id))
}
assert.equal(xp,12)
assert.equal(flat.mood,74)
assert.equal(flat.energy,64)
flat.day++
assert(use('shelf'))
assert.equal(xp,24)
assert(!home.furnish({money:5},'lamp',()=>true))
console.log('Fittings ownership, prices and daily actions passed')
const parcel={bag:{parcel:1},task:{i:5,pick:true},target:'market'}
assert(home.transfer(parcel,'parcel',false))
assert.equal(home.recoverPackage(parcel,'fish'),'home')
assert(parcel.task.pick)
assert(home.cancelPackage(parcel))
assert(!home.cancelPackage(parcel))
assert.equal(home.count(parcel,'parcel',true),0)
assert.equal(home.recoverPackage(parcel,'fish'),'fish')
assert(!parcel.task.pick)
console.log('Parcel storage, recovery and cancellation passed')
