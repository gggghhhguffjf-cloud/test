// Two public halls off the north street. Coordinates are local to each hall.
Lights05.build=function(ctx){
 const {T,g,tex,save,toast,construct,prop,solid,mesh,character,sign,cyl,materials}=ctx
 const update=[],state=()=>this.get(g)
 const halls=this.halls.map(h=>construct(h.id,h.name,h.x,h.z,18,14))
 const [gallery,studio]=halls
 const location=(v,...args)=>{const m=sign(v.group,...args);m.rotation.y=Math.PI;return m}
 const award=(key,bonus,msg)=>{
    const s=state()
    if(s[key])return false
    s[key]=true
    g.money+=bonus
    g.reputation=Math.min(100,(g.reputation||0)+2)
    __aysuLife50.xp(35)
    save()
    toast(msg+' · +'+bonus+' ₽ · +35 опыта',4000)
    return true
 }
 materials.copper=new T.MeshStandardMaterial({color:0xd49957,metalness:.7,roughness:.34,envMap:tex.env})
 materials.velvet=new T.MeshStandardMaterial({color:0x812d39,roughness:.88})
 materials.canopy=new T.MeshStandardMaterial({color:0x255359,roughness:.55})
 materials.civic05=new T.MeshStandardMaterial({color:0xaaa49a,roughness:.88,map:tex.concrete_pavers_02})
 halls.forEach((v,i)=>{
    const add=v.put,shade=i?'velvet':'canopy'
    add('civic05',0,.025,-9.95,20,.055,5.9)
    add(shade,0,3.36,-7.95,18.66,.22,2.65)
    add('copper',0,3.34,-9.31,18.68,.082,.09)
    add('light',0,3.2,-9.05,17.95,.033,.058)
    for(let k=-8;k<=8;k++)add('wood',k,3.21,-8.1,.058,.13,2.11)
    for(const side of [-1,1]){
       add('trim',8.69*side,1.65,-8.85,.28,3.3,.28)
       solid(v,8.69*side,-8.85,.28,.28)
       for(let k=0;k<6;k++){
          add('wood',side*8.68,1.68,-4.8+k*1.74,.22,3.25,.095)
          add('light',side*8.55,2.9,-4.8+k*1.74,.11,.4,.12)
       }
       for(let k=0;k<4;k++)add('trim',side*(2.38+1.64*k),1.66,-7.02,.043,1.69,.08)
       for(let k=0;k<7;k++)add(shade,side*(8.95-k*.16),1.6,-7.14,.084,3.2,.21)
       add('wood',side*4,3.07,.2,.12,.14,12.32)
       for(let k=0;k<5;k++)add('light',side*4,3.01,-4.6+k*2.3,.25,.15,.25,cyl)
       for(let k=0;k<3;k++){
          const x=side*(4.4+k*1.43)
          add('trim',x,.24,-9.65,.12,.48,.54)
          add('wood',x,.49,-9.65,1.45,.09,.62)
       }
       solid(v,side*5.83,-9.65,4.35,.62,.55)
       add(shade,side*6.85,.064,0,2.4,.026,10)
       add('copper',side*5.61,.069,0,.034,.016,10)
    }
    add(shade,0,.069,-6.5,2.25,.022,1.72)
    add('dark',0,1.61,6.61,16.8,3.16,.18)
    for(let n=-38;n<=38;n++)add(i?'wood':'trim',n*.214,1.62,6.48,.09,3.14,.14)
    location(v,i?'02   /   Э Х О':'01   /   П Р И Ч А Л',0,2.86,6.27,3.05,.48)
    // A visitor moves between the displays and the window, independent of the player.
    const visitor=character(v,i?'Лев':'Амина',-6.9,0,i?2:1,5+i,0,'chat')
    update.push((dt,t)=>{
       const a=visitor.a,root=a.root
       if(!root.visible)return
       const phase=(t+6*i)%31,dir=phase<15?1:-1
       const walk=phase%15<8 && phase<30
       const goal=dir*3.75
       const dz=walk?Math.sign(goal-root.position.z)*Math.min(.94*dt,Math.abs(goal-root.position.z)):0
       if(Math.hypot(v.x-6.9-g.x,v.z+root.position.z+dz-g.z)>.95)root.position.z+=dz
       root.rotation.y+=Math.atan2(Math.sin((walk?(dir>0?0:Math.PI):1.56)-root.rotation.y),Math.cos((walk?(dir>0?0:Math.PI):1.56)-root.rotation.y))*Math.min(1,dt*4)
       visitor.role=walk?'walk':'chat'
       visitor.gait05=Math.abs(dz)>.0001?1:0
    })
 })
 const env={...ctx,update,state,location,award,gallery,studio}
 this.exhibit?.(env)
 this.music?.(env)
 this.finale?.(env)
 halls.forEach(v=>v.flush())
 return (dt,t)=>{if(gallery.group.visible||studio.group.visible)for(const fn of update)fn(dt,t)}
}
