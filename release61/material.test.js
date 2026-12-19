const assert=require('node:assert/strict'),A=require('./avenue')
const keys=new Set
for(const brick of [false,true]){
 const m=A.masonry({onBeforeCompile(s){s.chained=true}},brick)
 const s={vertexShader:'#include <uv_vertex>',fragmentShader:'#include <map_fragment>'}
 m.onBeforeCompile(s)
 assert(s.chained&&s.vertexShader.includes(brick?'2.25':'3.05'))
 assert(s.vertexShader.includes('vMapUv=detail61')&&s.vertexShader.includes('vNormalMapUv=detail61'))
 assert(s.fragmentShader.includes('smoothstep(.05,1.5,vSoil61)'))
 keys.add(m.customProgramCacheKey())
}
assert.equal(keys.size,2)
