const assert=require('node:assert/strict')
const {dartScore61,orderDarts61}=require('./darts')
for(let i=0;i<20;i++){
  const angle=i*Math.PI/10
  for(const [r,m] of [[.11,1],[.554,1],[.59,3],[.921,1],[.93,2],[1.01,0]]){
    assert.equal(dartScore61(r*Math.sin(angle),r*Math.cos(angle)),m*orderDarts61[i])
  }
}
assert.equal(dartScore61(0,0),50);assert.equal(dartScore61(0,.065),25)
assert.equal(dartScore61(NaN,0),0);assert.equal(dartScore61(.59,0),18)
assert.equal(dartScore61(0,-.98),6);assert.equal(dartScore61(0,.96),40)
console.log('126 board positions, directions, misses and multiplier boundaries passed')
