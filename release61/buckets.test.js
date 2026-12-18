const assert=require('node:assert/strict'),{nearbyBuckets}=require('./grid')
const local=new Map(),world=new Map()
const index=nearbyBuckets(local,world)
let revision=0,checks=0
for(let i=-11;i<=11;i++)for(let j=-7;j<=7;j++){
 const k=i+','+j,o={i,j}
 local.set(k,[o]);world.set(k,[o,{i,j,world:true}])
}
for(let x=-155;x<=155;x+=2)for(let z=-90;z<=90;z+=4)for(const r of [.31,1.2,8,17]){
 const expected=new Set()
 for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++)
 for(const layer of [local,world])for(const obj of layer.get(i+','+j)||[])expected.add(obj)
 const found=index.query(x,z,r,revision)
 assert.deepEqual(found,[...expected])
 assert.equal(index.query(x,z,r,revision),found);checks++
}
const old=index.query(1,1,.1,0)
world.clear()
assert.equal(index.query(1,1,.1,++revision).length,1)
local.clear();index.reset()
assert.equal(index.query(1,1,.1,revision).length,0)
assert.equal(old.length,2)
console.log(checks,'collision queries, deduplication and both invalidations passed')
