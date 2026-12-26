const assert=require('node:assert/strict'),fs=require('fs')
const {lattice08,filaments08}=Function(fs.readFileSync(__dirname+'/mesh.js','utf8')+';return {lattice08,filaments08}')()
for(const [w,h,layers] of [[40,61,2],[40,5,2],[30,42,1],[60,111,1],[121,131,1],[18,12,2]]) {
 const ids=lattice08(w,h,layers,3,2)
 const plane=(w+1)*(h+1)
 assert.equal(ids.length,Math.ceil(w/3)*Math.ceil(h/2)*6*layers)
 assert(Math.min(...ids)>=0&&Math.max(...ids)===plane*layers-1)
 for(let i=0;i<ids.length;i+=3){
  const [a,b,c]=ids.slice(i,i+3)
  const x=v=>v%(w+1),y=v=>Math.floor(v/(w+1))
  assert.equal(Math.floor(a/plane),Math.floor(c/plane))
  const turn=(x(b)-x(a))*(y(c)-y(a))-(x(c)-x(a))*(y(b)-y(a))
  assert(a>=plane?turn>0:turn<0)
 }
}
for (const n of [1,24,1111]){
 const idx=filaments08(n)
 assert.equal(idx.length,n*36)
 assert(Math.max(...idx)<n*20)
 for(let i=0;i<idx.length;i++) assert.equal(Math.floor(idx[i]/20),Math.floor(i/36))
}
console.log('Ring seams, triangle winding, ear, face and hair topology passed')

const reduced=Function(fs.readFileSync(__dirname+'/mesh.js','utf8')+';return tailoring09')( )
for(const count of [1,2,17]){
 const a=reduced(count)
 assert.equal(a.length,36*3*count)
 for(let i=0;i<a.length;i++)assert.equal(Math.floor(a[i]/117),Math.floor(i/108))
}
console.log('Tailoring: 168 to 36 triangles per sphere without joining neighbouring fingers')
