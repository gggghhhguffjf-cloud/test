const assert=require('node:assert/strict'),A=require('./avenue')
for(const street61 of [1,2])for(const day of [1,2,5])for(const cmd of ['coin61','snack61','no61']){
 const g={day,x:0,z:1,bag:{apple:1},money:15},p={x:0,z:0,street61},m={days:{},trust:0}
 const r=A.request(p,m,g,cmd)
 assert(r)
 assert(!A.request(p,m,g,cmd))
 assert.equal(g.money,cmd==='coin61'?0:15)
 assert.equal(g.bag.apple,cmd==='snack61'?0:1)
 assert.equal(!!p.duel61,cmd==='no61'&&street61===1&&day!==2)
}
assert(!A.request({street61:1,x:0,z:0},{days:{}},{day:1,x:10,z:10,money:20},'coin61'))
console.log('Two neighbours, 18 encounter branches, distance and daily limit passed')
