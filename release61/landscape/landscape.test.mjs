import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const lib='../../release/assets/vendor/three/'
const path=mkdtempSync(tmpdir()+'/landscape-')
process.on('exit',()=>rmSync(path,{recursive:true}))
writeFileSync(path+'/package.json','{"type":"module"}')
for(const f of ['three.module.js','three.core.js'])writeFileSync(path+'/'+f,read(lib+'build/'+f))
const uri=pathToFileURL(path+'/three.module.js').href
const T=await import(uri)
const grid=(await import('../grid.js')).default
const code=['terrain','stone','waves','air','water','particles'].map(n=>read(n+'.js')).join('\n')
assert.ok(read('../../release/assets/world61.js').includes(code))
const {relief12,ridge12,sample12,precipitation12,solar12,bay12,spectrum12,gerstner12}=Function(code+
 ';return {relief12,ridge12,sample12,precipitation12,solar12,bay12,spectrum12,gerstner12}')()
const hills=grid.layouts.filter(s=>s.features[0]?.kind==='hills')
const unique=new Set()
let count=0
for(const site of hills){
 const f=relief12(site.i),geo=ridge12(T,f)
 unique.add(f.at(0,0))
 assert.deepEqual(f.heights,relief12(site.i).heights)
 assert.ok(f.heights.every(h=>Number.isFinite(h)&&h>=0))
 // A correct interpolator can still describe an implausible mountain.
 const peak=Math.max(...f.heights)
 assert.ok(f.heights.filter(h=>h>.6*peak).length>150)
 for(let j=1;j<f.n;j++)for(let i=1;i<f.n;i++){
   const k=j*(f.n+1)+i,h=f.heights
   assert.ok(h[k]-Math.max(h[k-1],h[k+1],h[k-f.n-1],h[k+f.n+1])<1)
 }
 const pos=geo.attributes.position
 for(let i=0;i<=f.n;i++){
   assert.equal(f.heights[i],0)
   assert.equal(f.heights[i*(f.n+1)],0)
   assert.equal(f.heights[(f.n+1)*i+f.n],0)
   assert.equal(f.heights[f.n*(f.n+1)+i],0)
 }
 for(let i=0;i<geo.index.count;i+=3){
   const tri=Array.from(geo.index.array.subarray(i,i+3))
   const coord=key=>tri.reduce((s,k)=>s+pos[key](k)/3,0)
   assert.ok(Math.abs(f.at(coord('getX'),coord('getZ'))-.14-coord('getY'))<.00002)
   count++
 }
}
assert.equal(unique.size,50)
assert.equal(spectrum12.length,4)
assert.ok(gerstner12.includes('cross(dz,dx)'))
assert.ok(spectrum12.reduce((n,f)=>n+f.k*f.a*f.q*1.81,0)<1)
for(const compact of [true,false]){
 const g=bay12(T,compact)
 g.rotateX(-Math.PI/2)
 g.translate(0,-.69,-304)
 g.computeBoundingBox()
 assert.equal(g.boundingBox.min.z,-609)
 assert.equal(g.boundingBox.max.z,1)
}
for(let t=0;t<50;t++){
 assert.equal(sample12(0,0,t,1).h,0)
 const a=sample12(11,-14,t,.8)
 assert.ok(Math.abs(a.h)<.4)
 const dx=(sample12(11.0001,-14,t,.8).h-sample12(10.9999,-14,t,.8).h)/.0002
 assert.ok(Math.abs(dx-a.sx)<1e-7)
 assert.ok(Math.abs(solar12(new T.Vector3(),t*30,{sunrise:360,sunset:1170}).length()-1)<1e-6)
}
const {drops,update}=precipitation12(T)
const seed=drops.geometry.attributes.position
assert.equal(seed.count,2900)
for(let k=0;k<500;k++){
 update(k*.017,{wind:.7,rain:1,snowfall:0},k%2===1,17)
 assert.equal(seed.version,0)
 assert.equal(drops.geometry.drawRange.count,2900)
}
console.log({tiles:hills.length,triangles:count,particles:seed.count/2,frames:500})
