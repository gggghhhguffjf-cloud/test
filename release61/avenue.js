// Cycle 02. Uses metre coordinates in the world and seconds on the simulation clock.
;(function(A){
 function approaching(x,z,g,u,v,r){
   const dx=x-u,dz=z-v
   if(Math.abs(dx)>=r||Math.abs(dz)>=r)return false
   const n=dx*dx+dz*dz
   // Allow escape from an overlapping spawn. Tangential motion slides along the circle.
   return n<r*r&&n<(g.x-u)**2+(g.z-v)**2-1e-10
 }
 function body(g,x,z,r,state,city,places){
   const reach=r+.29
   for(const p of state.citizens||[])if(p.a.root.visible&&approaching(x,z,g,p.x,p.z,reach))return true
   for(const m of city.pool)if(m.id&&m.a.root.visible){
     const v=m.a.root.position
     if(approaching(x,z,g,v.x,v.z,reach))return true
   }
   for(const m of places.actors)if(m.v.group.visible&&m.a.root.visible&&
     approaching(x,z,g,m.v.x+m.a.root.position.x,m.v.z+m.a.root.position.z,reach))return true
   const pair=places.pairGroup
   if(pair?.visible)for(const a of places.pair)if(approaching(x,z,g,pair.position.x+a.root.position.x,pair.position.z+a.root.position.z,reach))return true
   return false
 }
 Object.assign(A,{approaching,body})
})(globalThis.Avenue61={})
if(typeof module!=='undefined')module.exports=globalThis.Avenue61

;(function(A){
 // Protected crossings share the controller used by AI, lenses and red light detection.
 A.phase=(j,t)=>((t+j.offset)%42+42)%42
 A.light=(j,h,v)=>{
   if(j.mid)return v<26?2:v<28.5?1:0
   const k=v-(h?0:16),green=h?12:10
   return k<0?0:k<green?2:k<green+2.5?1:0
 }
 A.walk=v=>v>=30&&v<40.5
 A.startWalk=v=>v>=30&&v<35.5
 A.extend=(j,v,dt,cars)=>{
   const h=v<16,end=h?12:26
   if(v<.35||v>=16&&v<16.35)j.extra=0
   if(v<end-.85||v>=end||j.extra>=3)return
   let own=0,other=0
   for(const car of cars)if(car.gate?.j===j&&car.line<21&&car.wait>.6){
     if(car.gate.h===h)own++
     else other++
   }
   if(own<2||other>own)return
   const hold=Math.min(dt,3-j.extra)
   j.offset-=hold;j.extra+=hold
 }
})(globalThis.Avenue61)

;(function(A){
 const mix=(a,b,t)=>a+(b-a)*t
 const ease=u=>(u=Math.min(1,Math.max(0,u)),u*u*(3-2*u))
 A.duration=(kick,id)=>kick?.64:id===2?.56:id===1?.39:.43
 A.beat=(phase,from,peak,end)=>ease((phase-from)/(peak-from))*(1-ease((phase-peak)/(end-peak)))
 A.pose=(a,phase,kick,armIndex,weapon=false,guard=0)=>{
   const {limbs,torso,head}=a
   const coil=A.beat(phase,0,.24,.5),drive=A.beat(phase,.2,.51,.96)
   const snap=A.beat(phase,.29,.51,.88),brace=Math.max(guard,A.beat(phase,0,.27,1))
   const sign=limbs[armIndex].s
   const turn=sign*(kick?.23*drive:.36*drive-.24*coil)
   torso.rotation.y+=turn
   torso.rotation.x+=kick?-.19*drive:.105*drive
   head.rotation.y-=turn*.68
   for(let i=0;i<2;i++){
     const {arm,fore,s}=limbs[i],j=i===armIndex&&!kick
     const grip=guard>0?.96:1
     arm.rotation.x=mix(arm.rotation.x,-.65*grip,brace)+(j?.27*coil-.86*drive:.16*drive)
     fore.rotation.x=mix(fore.rotation.x,-1.71,brace)+(j?1.52*snap:0)
     arm.rotation.z=mix(arm.rotation.z,s*.14,brace)+s*(j?(weapon?.42:.19)*coil-.13*snap:.08*drive)
     fore.rotation.z+=s*(-.21*brace+.18*(j?snap:0))
   }
   if(kick){
     const {leg,calf,foot}=limbs[1]
     leg.rotation.x=mix(leg.rotation.x,-1.45,Math.max(coil*.8,drive))
     calf.rotation.x=mix(calf.rotation.x,.13,drive)+1.08*coil
     foot.rotation.x+=.19*snap
     limbs[0].calf.rotation.x+=.23*drive
   }
 }
})(globalThis.Avenue61)
