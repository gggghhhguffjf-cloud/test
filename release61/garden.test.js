const assert=require('node:assert/strict'),grid=require('./grid'),world=require('./world')
const {stops,garden}=world
assert.equal(stops.length,grid.districts.length+3)
const cells=new Set()
let objects=0
for(const site of stops){
 const {x,z,local}=site,collisions=[]
 if(!local){
   const s=grid.cell(x,z)
   assert.equal(s.i,site.i)
   assert.ok(!cells.has(s.district)&&!s.excluded)
   cells.add(s.district)
   for(const b of [...s.trees,...s.buildings,...s.fields,...s.venues,...s.features]){
     assert.ok(Math.abs(x-b.x)>=(b.w||6)/2+14||Math.abs(z-b.z)>=(b.d||6)/2+14)
   }
 }
 garden(site,(shape,...nums)=>{
   assert.ok(nums.every(Number.isFinite))
   assert.ok(['ring','box','cyl','crown'].includes(shape))
   objects++
 },(x,z,w,d,h)=>collisions.push({x,z,w,d,h}))
 const blocked=(a,b)=>collisions.some(o=>Math.abs(o.x-a)<o.w/2+.29&&Math.abs(o.z-b)<o.d/2+.29)
 assert.ok(blocked(x,z)&&!blocked(x,z+2))
 if(local)for(let i=-76;i<-20;i++)assert.ok(!blocked(i,193))
}
console.log(cells.size,'outer gardens + 3 old park stops,',objects,'instanced objects. Running lane clear.')
