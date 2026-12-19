const assert=require('node:assert/strict'),A=require('./avenue')
for(const side of [-1,1]){
 for(let y=40;y<228;y++)for(let j=0;j<31;j++){
   const u=j/30,d=A.relief(u,y,1,7)
   assert.equal(d,A.relief(-u,y,1,7))
   assert(Number.isFinite(d)&&Math.abs(d)<9)
 }
 const [x,y]=A.curl(0,-292,0,side)
 assert(x*side< -33&&y> -257)
 assert.deepEqual(A.curl(0,-221,3,side),[0,-221,3])
}
assert.equal(A.turn(0,1,0,0,0),0)
assert(Math.abs(A.turn(1,-1,0,0,0))<=.59)
console.log('Head profile, hand articulation and gaze limits passed')
