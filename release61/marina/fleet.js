function fleet11(T,scene,random){
 const hulls=[],far=[],matrix=new T.Object3D()
 const finish=enamel11(T,.44,.12)
 // Keep the city's random stream identical. A rotation and two coordinates
 // per old sailboat were consumed before the rest of the city was placed.
 for(let i=0;i<15;i++)far.push([random()*265-128,-33-random()*45,random()*6])
 const colors=[0x194f65,0xb1442a,0x2b7972]
 const shared=colors.map(c=>cutter11(T,c,true,false))
 function batch(geometry,count,kind){
   const m=new T.InstancedMesh(geometry,finish,count)
   m.name='Marina / '+kind
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   scene.add(m)
   return m
 }
 // Sort spatially once. No material switch or separate draw per sail.
 far.sort((a,b)=>a[0]-b[0])
 const fleet=shared.map((geo,i)=>{
   const mesh=batch(geo,5,'fleet')
   mesh.castShadow=false
   return mesh
 })
 // The excursion follows the western cove. Keep out of its navigation
 // channel, the foot of the wheel, and the line of the fishing pier.
 const pi=Math.PI
 for(const [x,z,yaw,paint,rig] of [[4.8,-9.5,pi/2,0x165055,false],[-5.2,-14.8,.22,0xb23925,true]]){
   const m=new T.Mesh(cutter11(T,paint,rig,true),finish)
   m.name=m.geometry.name
   m.castShadow=m.receiveShadow=true
   scene.add(m)
   hulls.push({m,x,z,yaw})
 }
 function update(t,weather,quality){
   for(let i=0;i<15;i++){
     let [x,z,yaw]=far[i]
     if(x>-75&&x<12&&z>-65)z=-65-(i%3)*.81
     if(x>12&&x<46)z=Math.min(z,-40)
     const m=fleet[Math.floor(i/5)]
     matrix.position.set(x,-.69+.066*Math.sin(t*2+i),z)
     matrix.rotation.set(.04*Math.cos(t+i),yaw,.032*Math.sin(t+i))
     matrix.scale.setScalar(.7+.06*(i%4))
     matrix.updateMatrix()
     m.setMatrixAt(i%5,matrix.matrix)
   }
   for(const m of fleet){
     m.instanceMatrix.needsUpdate=true
     if(!m.boundingSphere){m.computeBoundingSphere();m.boundingSphere.radius+=.86}
   }
   for(let i=0;i<hulls.length;i++){
     const {m,x,z,yaw}=hulls[i],phase=1.41*t+i*2
     m.position.set(x,-.69+.038*Math.sin(phase),z)
     // The second boat sails a slow oval west of the fishing pier.
     // Use the trajectory tangent for its heading, including both turns.
     const course=t*.049-.57
     if(i===1){
       m.position.x=-19+16.4*Math.cos(course)
       m.position.z=-12+4.85*Math.sin(course)
     }
     const heading=i===1?Math.atan2(-4.85*Math.cos(course),-16.4*Math.sin(course)):yaw
     m.rotation.set(.033*Math.cos(phase),heading+.025*Math.sin(.52*phase),.019*Math.sin(phase+.24))
     if(weather)Landscape12.float12(m,t,weather,quality)
   }
 }
 update(0)
 return update
}
