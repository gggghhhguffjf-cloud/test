const assert=require('node:assert/strict')
require('./street')
const {street,predict,exchange}=Street06
const person=(index,x,z)=>({index,x,z,profile:{fear:.7},route:[],role:'chat',a:{root:{visible:true}}})
const car={x:0,z:8,s:10,fx:0,fz:-1}
const p=person(1,1,0),g={drive:false,x:4,z:13,car:{yaw:0}}
assert(!predict(p,car,-10,0,-1))
assert(!predict(p,car,2,0,-1))
assert(!predict(person(0,2,0),car,10,0,-1))
const check=(t,allow,people=[p],traffic=[car])=>street(p,g,{traffic},1/30,t,people,()=>allow)
assert.equal(check(0,false).activity,'still')
assert.equal(p.x,1)
assert.equal(check(.1,true,[p,person(2,1.45,0)]).walk,0)
assert.equal(check(.2,true).activity,'walk')
assert(p.x>1&&p.x<1.12)
assert.equal(check(.5,true,[p],[]).activity,'still')
assert.equal(check(2,true,[p],[]),null)
p.crossing=true
assert.equal(check(3,true),null)
const a=person(2,0,0),b=person(3,1,0)
const pair=[a,b]
const talk=(actor,t)=>exchange(actor,pair,t,()=>true)?.activity
assert.equal(talk(a,12),'chat')
assert.equal(talk(b,12),'still')
assert.equal(talk(b,15),'chat')
assert.equal(talk(a,15),'still')
assert(!talk(a,20))
b.calling=2
assert(!talk(a,12))
console.log('NPC prediction, clearance, blocked escape, crossing, recovery, turns and interruption passed')
