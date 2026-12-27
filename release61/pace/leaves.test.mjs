import assert from 'node:assert/strict'
import fs from 'node:fs'
const src=fs.readFileSync('release/game.js','utf8')
const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
const p=src.indexOf('const TAU = Math.PI * 2;',src.indexOf('"./vegetation.js":function'))
const {prototype:model,prepareLeafShadow10}=Function(src.slice(p,src.indexOf('function createVegetation',p))+';return {prototype,prepareLeafShadow10}')()
for(const type of [0,1,2]){
 const tree=model(T,type,0)
 for(const [i,geo] of tree.levels.entries()){
   const n=[420,1350,3600][i]
   assert(geo.index)
   const {shadow,shadowStride}=prepareLeafShadow10(T,geo)
   assert.equal(shadow.count,n*shadowStride)
   assert.equal(shadowStride,[6,12,18][i])
   for(let j=0;j<shadow.count;j++){
      assert.equal(Math.floor(shadow.array[j]/9),Math.floor(j/shadowStride))
      assert.notEqual(shadow.array[j]%9,0)
   }
   assert.equal(geo.attributes.position.count,n*9)
   assert.equal(geo.index.count,n*[12,18,24][i])
   for(let j=0;j<geo.index.count;j++)assert.equal(Math.floor(geo.index.array[j]/9),Math.floor(j/[12,18,24][i]))
   for(const key of ['position','normal','uv','color'])assert(geo.attributes[key].array.every(Number.isFinite))
 }
}
console.log('All tree variants retain 420, 1350 and 3600 leaves and complete seasonal ranges')

const veg=Function(src.slice(p,src.indexOf('module.exports = { leafGeometry',p))+';return createVegetation')()
const focus={x:0,z:0},opts={trees:1,far:120}
const scene=new T.Scene()
const foliage=veg(T,scene,[[{x:2,z:3,h:5,rot:0,type:1}]],opts,focus)
const climate={rain:0,leaf:0,dormant:0,wind:0,snow:0}
for(const x of [0,1300,1,1500,0]){
 focus.x=x
 foliage.update(1,climate)
 assert.equal(foliage.trees[0].root.visible,x<50)
}
console.log('Trees at arrival refreshed even when world time is unchanged')
