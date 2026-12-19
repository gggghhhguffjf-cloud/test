const assert=require('node:assert/strict'),A=require('./avenue')
for(const res of [60,65,85,100,125,150]){
 for(const [w,h,dpr] of [[390,844,3],[1920,1080,1],[3840,2160,2],[7680,4320,2]]){
   const v=A.pixelRatio(w,h,dpr,{res},1,4096)
   assert(v*w<=4096&&v*h<=4096&&w*h*v*v<=12000001)
   if(w===390&&res===100)assert.equal(v,2.25)
   if(w===1920&&res===100)assert.equal(v,1)
 }
}
let r=1
for(let i=0;i<23;i++)r=A.adjustScale(r,32,60)
assert.equal(r,.72)
assert.equal(A.adjustScale(r,10,90),r)
for(let i=0;i<17;i++)r=A.adjustScale(r,0,90)
assert.equal(r,1)
console.log('Display budgets, dynamic floor and recovery passed')
