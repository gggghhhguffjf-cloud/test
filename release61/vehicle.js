// Per-owner engine condition, timed in simulation seconds. Only the starter vehicle has this quirk.
(()=>{
function tracker(g,dt,speed,toast,rand=Math.random){
 const data=g.vehicles?.[4]
 if(!g.drive||g.car.stolen||g.activeModel!==4||!data)return Infinity
 if(!data.check&&Math.abs(speed)>.5){
   data.untilCheck=(data.untilCheck??(100+rand()*240))-dt
   if(data.untilCheck<=0){
     data.check=true;delete data.untilCheck
     toast('Check Engine · 10 км/ч. Остановись и нажми Y для перезапуска',6500)
   }
 }
 return (data.check?10:50)/3.6
}
function restart(g,speed,toast){
 const data=g.vehicles?.[4]
 if(!g.drive||g.car.stolen||g.activeModel!==4||!data)return false
 if(Math.abs(speed)>.2){toast('Сначала полностью остановись');return false}
 if(!data.check){toast('Двигатель работает штатно');return false}
 delete data.check;delete data.untilCheck;toast('Двигатель перезапущен · лимит 50 км/ч');return true
}
// Tyres track the four local contact patches. The spring state drives the chassis,
// while each hub compensates for pitch and roll on the surface beneath it.
const suspension=new WeakMap()
function ground(x,z){
 const grid=globalThis.__aysuGrid61
 if(!grid?.inside(x,z))return .01
 const offset=(q,min)=>Math.abs(q-min-Math.round((q-min)/grid.STEP)*grid.STEP)
 const dx=offset(x,grid.MINX),dz=offset(z,grid.MINZ)
 const wx=grid.roadWidth(grid.MINX+Math.round((x-grid.MINX)/grid.STEP)*grid.STEP,true)/2
 const wz=grid.roadWidth(grid.MINZ+Math.round((z-grid.MINZ)/grid.STEP)*grid.STEP,false)/2
 if(dz<=wz)return .019
 if(dx<=wx)return .015
 return dx<=wx+2.8||dz<=wz+2.8?.025:-.13
}
function contact(car,dt,accel,turn,wear){
 let axles=suspension.get(car)
 if(!axles){
   axles=car.children.filter(o=>o.name==='wheel').map(o=>{
    // Radial distance about local axle, including nested wheel meshes.
    o.updateWorldMatrix(true,true)
    const inv=o.matrixWorld.clone().invert(),p=o.position.clone()
    let radius=0
    o.traverse(m=>{
     if(!m.geometry)return
     const matrix=inv.clone().multiply(m.matrixWorld),a=m.geometry.attributes.position
     for(let i=0;i<a.count;i++){
      p.fromBufferAttribute(a,i).applyMatrix4(matrix);radius=Math.max(radius,Math.hypot(p.y,p.z))
     }
    })
    return {o,r:radius||.345,offset:0,v:0}
   })
   suspension.set(car,axles)
 }
 if(axles.length!==4)return
 const angle=car.rotation.y,s=Math.sin(angle),c=Math.cos(angle)
 let heave=0,pitch=0,roll=0
 for(const a of axles){
  const x=a.o.position.x,z=a.o.position.z*car.scale.z
  const level=ground(car.position.x+x*c+z*s,car.position.z+z*c-x*s)
  a.touch=level+a.r
  const target=level+Math.max(-.065,Math.min(.065,(-accel*Math.sign(z)+turn*Math.sign(x))*.003))
  for(let left=Math.min(dt,.25);left>1e-8;left-=1/120){
    const h=Math.min(1/120,left)
    a.v+=((target-a.offset)*150-a.v*(19-wear*.055))*h;a.offset+=a.v*h
  }
  heave+=a.offset/4;pitch-=a.offset/(4*z);roll+=a.offset/(4*x)
 }
 car.position.y=heave
 car.rotation.order='YXZ';car.rotation.x+=pitch;car.rotation.z+=roll
 car.updateMatrix()
 const e=car.matrix.elements
 for(const {o,touch,r} of axles){
   o.position.y=(touch-e[13]-e[1]*o.position.x-e[9]*o.position.z)/e[5]
   o.userData.radius=r
 }
}
const api={contact,ground,tracker,restart}
globalThis.__aysuVehicle61=api
if(typeof module!=='undefined')module.exports=api
})();
