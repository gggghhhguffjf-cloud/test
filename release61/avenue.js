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
