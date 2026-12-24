  // Per-room batches keep a row of chairs at one draw per material.
  const inventory=Object.create(null)
  function furnishings(parent){
    const groups=new Map(),up=new T.Vector3(0,1,0)
    function add(name,x,y,z,w,h,d,yaw=0){
      const model=library.get(name)
      if(!model)return false
      inventory[name]=(inventory[name]||0)+1
      const [sx,sy,sz]=model.size
      const scale=h/sy
      const m=new T.Matrix4().compose(new T.Vector3(x,y,z),
        new T.Quaternion().setFromAxisAngle(up,yaw),new T.Vector3(w?w/sx:scale,scale,d?d/sz:scale))
      for(const part of model.parts){
        if(!groups.has(part))groups.set(part,[])
        groups.get(part).push(m)
      }
      return true
    }
    add.flush=()=>{
      for(const [{geo,mat},items] of groups){
        const obj=new T.InstancedMesh(geo,mat,items.length)
        obj.name='crafted/'+geo.name
        items.forEach((m,i)=>obj.setMatrixAt(i,m))
        obj.computeBoundingSphere()
        obj.receiveShadow=true
        obj.castShadow=false
        parent.add(obj)
      }
      groups.clear()
    }
    return add
  }
