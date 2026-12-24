// Pedestrian anticipation in world metres. Short-lived memories belong to the actor, never to the save.
;globalThis.Street06=(()=>{
  function predict(p,c,speed,fx,fz,best){
    if(Math.abs(speed)<3.6)return best
    const dx=p.x-c.x,dz=p.z-c.z
    if(Math.abs(dx)>19||Math.abs(dz)>19)return best
    const sign=Math.sign(speed)
    fx*=sign;fz*=sign
    const along=dx*fx+dz*fz,offset=dx*fz-dz*fx
    const time=(along-2.05)/Math.abs(speed)
    if(along<.3||Math.abs(offset)>1.63||time>1.23||best&&best.time<=time)return best
    return {vehicle:c,time,offset,fx,fz,x:c.x,z:c.z}
  }
  function street(p,g,state,dt,t,people,free){
    const fear=p.profile?.fear??.46
    let threat=null
    if(g.drive)threat=predict(p,g,state.playerSpeed||0,Math.sin(g.car.yaw),-Math.cos(g.car.yaw),null)
    for(const c of state.traffic||[]){
      if(c.s>3.6)threat=predict(p,c,c.s,c.fx,c.fz,threat)
    }
    if(threat){
      p.scare06={until:t+.55+fear*1.5,x:threat.x+threat.fx*3,z:threat.z+threat.fz*3}
      p.stress=Math.max(p.stress||0,.38+fear*.48)
      // Cross traffic keeps its crossing reservation. Only the sidewalk is available for sidestepping.
      if(!p.crossing && dt>0 && dt<.17){
        const dir=Math.sign(threat.offset)||(p.index%2?1:-1)
        const step=Math.min(1.78-Math.abs(threat.offset),dt*(2.06+fear*1.25))
        const sx=threat.fz*dir,sz=-threat.fx*dir
        const x=p.x+step*sx,z=p.z+step*sz
        if(free(x,z)&&free(x+sx*.21,z+sz*.21)&&
           !people.some(q=>q!==p&&q.a.root.visible&&(q.x-x)**2+(q.z-z)**2<.43)&&
           !(state.traffic||[]).some(q=>q!==threat.vehicle&&(q.x-x)**2+(q.z-z)**2<2.1)&&
           (g.drive||(g.x-x)**2+(g.z-z)**2>1)){
          p.x=x;p.z=z;p.nav=null
          return {yaw:Math.atan2(sx,sz),walk:step/dt,activity:'walk',label:'Отскакивает в сторону'}
        }
      }
    }
    if(p.scare06?.until>t&&!p.crossing){
      const m=p.scare06
      return {yaw:Math.atan2(m.x-p.x,m.z-p.z),walk:0,activity:'still',label:fear>.54?'Приходит в себя':'Смотрит вслед машине'}
    }
    p.scare06=null
    return null
  }
  function exchange(p,people,t,free){
    if(p.route.length||p.crossing||p.street61||!['chat','still','walk'].includes(p.role))return
    for(const q of people){
      if(q===p||q.street61||!q.a.root.visible||q.calling||q.enchanted||q.duel61||q.crossing||
        q.scare06?.until>t||q.route?.length||!['chat','still','walk'].includes(q.role))continue
      const dx=q.x-p.x,dz=q.z-p.z,r2=dx*dx+dz*dz
      if(r2<.53||r2>4.41||!free(p.x+dx*.5,p.z+dz*.5))continue
      const phase=(t+(p.index+q.index)*1.37)%18
      if(phase>=8)return
      const speaking=(phase<2.64||phase>5.8)===(p.index<q.index)
      return {yaw:Math.atan2(dx,dz),activity:speaking?'chat':'still',label:speaking?'Рассказывает историю':'Слушает собеседника'}
    }
  }
  return {street,predict,exchange}
})()
