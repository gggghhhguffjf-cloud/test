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
