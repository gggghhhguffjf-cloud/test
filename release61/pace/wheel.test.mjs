import assert from 'node:assert/strict'
import fs from 'node:fs'
const T=await import('data:text/javascript;base64,'+fs.readFileSync('release/assets/vendor/three/build/three.core.js').toString('base64'))
const game=fs.readFileSync('release/game.js','utf8')
const start=game.indexOf('function carriages08(')
assert(start>=0,'wheel cabins must be batched')
// Use only constructors exposed by the browser bundle, not the test library.
const alias=game.split('__aysuVendor={three:{')[1].split('}')[0]
const subset=Object.fromEntries(alias.split(',').map(s=>s.split(':')[0]).map(k=>[k,T[k]]))
const install=Function('T',game.slice(start,game.indexOf('// end carriages08',start))+';return carriages08')(subset)
const pier=new T.Group(),cabin=new T.Group()
pier.add(cabin)
for(let i=0;i<2;i++)cabin.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()))
const run=install(pier,cabin)
assert.equal(pier.children.length,2)
for(let tick=0;tick<360;tick++){
 const t=tick*Math.PI/180
 run(t)
 for(const batch of pier.children){
  assert(batch.isInstancedMesh&&batch.count===18)
  for(let i=0;i<18;i++){
   const m=new T.Matrix4()
   batch.getMatrixAt(i,m)
   const [x,y,z]=m.elements.slice(12,15),a=i*Math.PI/9+t
   assert(Math.hypot(x-Math.sin(a)*10.7,y-12.7-Math.cos(a)*10.7,z)<.00001)
   assert(y-1.47>.30)
   assert.equal(m.elements[5],1)
  }
 }
}
console.log('18 upright cabins, 360 angles, 2 draw calls, motion centred on hub')
