const assert=require('node:assert/strict'),A=require('./avenue')
const v={fx:0,fz:1},d=A.dentTraffic(v,0,-1,10)
assert.equal(d.zones.nose.z,2.18)
assert.equal(d.damage,25)
assert.ok(d.zones.nose.power<.53)
A.dentTraffic(v,0,-1,14)
assert.equal(d.zones.nose.power,1)
const crush=(x,y,z,zones=Object.values(d.zones))=>{
 let offset
 A.crush({setXYZ:(_,i,j,k)=>offset=[i-x,j-y,k-z]},0,x,y,z,zones)
 return offset
}
assert.ok(crush(0,.6,2.18)[2]<-.28)
assert.deepEqual(crush(0,.6,-2.18),[0,0,0])
assert.deepEqual(crush(0,.6,2.18,[]),[0,0,0])
v.fx=-1;v.fz=0
A.dentTraffic(v,0,-1,18)
assert.ok(crush(.95,.64,0)[0]<-.1)
assert.deepEqual(crush(.95,1.45,0),[0,0,0])
console.log('impact normal, bounded accumulation, local distortion and restoration')
const part={mesh:{position:{x:0,y:.49,z:0},rotation:{x:0,y:0}},vx:1.3,vy:1.13,vz:-1,spin:8,life:12}
assert(A.lost([{z:2.18,x:.54,power:1}],1))
assert(!A.lost([{z:2.18,x:.54,power:1}],-1))
for(let i=0;i<120;i++)A.fall(part,1/60)
assert(part.asleep&&part.mesh.position.x>.5&&part.mesh.position.z<0)
console.log('Detached part reached rest')
