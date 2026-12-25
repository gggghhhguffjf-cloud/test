import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const lib=readFileSync('release/assets/vendor/three/build/three.core.js')
const T=await import('data:text/javascript;base64,'+lib.toString('base64'))
const game=readFileSync('release/game.js','utf8')
const cut=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)))
const junctions=[]
for(const x of [-96,-48,0,48,96])for(const z of [18,60,102,144])junctions.push({x,z})
junctions.push({x:-18,z:18,mid:true})
const routes=Function('T','base_1','signals_1',
 cut('function route(x, z, w, h, rev','function bake(template')+
 cut('function prepare(p) {','function limits(v)')+
 cut('    const corridors07=', '    const list = [];')+
 'return paths.flat()')(T,{dist:(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)},{junctions})
assert.equal(routes.length,12)
let n=0
const poses=new Set()
for(const p of routes){
 assert(p.gates.length>=4)
 const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 assert(d(p.pos(.01),p.pos(p.length-.01))<.021)
 for(let t=0;t<p.length;t+=.11){
   const q=p.pos(t),next=p.pos(t+.1)
   const x=q.x-48*Math.round(q.x/48),z=q.z-18-42*Math.round((q.z-18)/42)
   assert(Math.min(Math.abs(x),Math.abs(z))<5.61)
   assert(d(q,next)<.109)
   if(Math.abs(z)<5&&Math.abs(x)>13){
    assert(q.fx*z>0)
    poses.add(z.toFixed(1))
   }
   if(Math.abs(x)<5&&Math.abs(z)>13)assert(q.fz*x<0)
   n++
 }
}
assert.equal(poses.size,4)
console.log(n,'samples on 12 loops, right-hand traffic, stop gates, corner clearance and continuity')
