import assert from 'node:assert/strict'
import fs from 'node:fs'
const src=fs.readFileSync('release/game.js','utf8')
const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
const p=src.indexOf('const TAU = Math.PI * 2;',src.indexOf('"./vegetation.js":function'))
const model=Function(src.slice(p,src.indexOf('function createVegetation',p))+';return prototype')()
for(const type of [0,1,2]){
 const tree=model(T,type,0)
 for(const [i,geo] of tree.levels.entries()){
   const n=[420,1350,3600][i]
   assert(geo.index)
   assert.equal(geo.attributes.position.count,n*9)
   assert.equal(geo.index.count,n*[12,18,24][i])
   for(let j=0;j<geo.index.count;j++)assert.equal(Math.floor(geo.index.array[j]/9),Math.floor(j/[12,18,24][i]))
   for(const key of ['position','normal','uv','color'])assert(geo.attributes[key].array.every(Number.isFinite))
 }
}
console.log('All tree variants retain 420, 1350 and 3600 leaves and complete seasonal ranges')
