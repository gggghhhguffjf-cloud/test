// Glazed trough and flowering ground cover. Stable seed independent of the
// city and traffic RNG. The two levels share the base, soil line and rim.
function trough11(T,near){
 const {surface,patch,finish}=loft11(T),tau=2*Math.PI
 let seed=451
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const jade=0x286367,clay=0x9d5234,cream=0xffdba6
 function edge(u,h,w,d,a=1){
   const c=Math.cos(tau*u),s=Math.sin(tau*u)
   return [w*Math.sign(c)*Math.pow(Math.abs(c),.32),h,d*Math.sign(s)*Math.pow(Math.abs(s),.32),a]
 }
 const steps=near?32:16
 surface([[.024,.515,.176,.43],[.128,.521,.19,.45],[.17,.586,.21,.96],[.58,.668,.252,.8]],steps,clay,edge)
 surface([[.58,.668,.252,.68],[.622,.681,.257,1],[.775,.693,.262,.92],[.805,.69,.26,.47]],steps,jade,edge)
 surface([[.805,.69,.26,.6],[.82,.717,.283,.86],[.9,.717,.283,1],[.92,.696,.267,.91],[.92,.616,.214,.75],[.85,.616,.214,.52]],steps,cream,edge)
 surface([[.85,.616,.214,.46],[.841,0,0,.27]],steps,0x523627,edge)
 if(near){
   surface([[.542,.662,.252,.72],[.56,.666,.255,1]],steps,cream,edge)
   // Double pointed motifs in the blue slip, conformed to the curved profile.
   for(const s of [-1,1])for(let j=-5;j<=5;j++){
     patch(2,1,j%2?0x60caca:cream,(u,v)=>{
       const x=.105*j+.046*(u*2-1),height=.697+(.004+.06*(1-Math.abs(2*u-1)))*(2*v-1)
       const t=(height-.622)/.153
       const z=(.261+.005*t)*Math.pow(1-Math.abs(x/(.681+.012*t))**6.25,.16)
       return [x,height,s*z]
     })
   }
 }
 const palette=[0x53782c,0x3d672d,0x7b913b,0x30582b,0x739843]
 for(let i=0;i<(near?91:28);i++){
   const x=(rand()-.5)*1.11,z=(rand()-.5)*.32,angle=i*2.399
   const h=.204+rand()*.27,len=.081+rand()*.164,w=.042+rand()*.049
   const dx=Math.cos(angle),dz=Math.sin(angle)
   patch(near?2:1,near?3:2,palette[i%5],(u,v)=>{
     const cut=w*(2*u-1)*(.08+Math.sin(v*2.9)),curl=len*v*v
     return [x+dx*curl+dz*cut,.828+h*(v*1.63-.83*v*v)-Math.abs(cut)*.47,z+dz*curl-dx*cut,
       .17+v*.82+.15*u]
   })
 }
 for(let i=0;i<(near?23:10);i++){
   const x=(rand()-.5)*1.095,z=(rand()-.5)*.36,y=1.083+.203*rand()
   const color=[0xb81438,0xdf4b26,0xffd499,0xe33056,0xff8a47][i%5]
   const r=.042+.035*rand(),a=i*1.571+.37
   if(near)patch(1,1,0x476832,(u,v)=>[x+.012*u,.863+v*(y-.872),z+.009*u])
   patch(near?10:6,near?2:1,color,(u,v)=>{
     const b=tau*u,rad=r*v*(.84+.16*Math.cos(5*b)),d=rad*Math.cos(b),e=rad*Math.sin(b)
     return [x+d,y+.029*v+(.51*e*Math.sin(a)+.55*d*Math.cos(a)),z+e,.33+.92*v]
   })
   if(near)patch(5,1,0xffba25,(u,v)=>[x+.015*v*Math.cos(u*tau),y+.018,z+.015*v*Math.sin(u*tau)])
 }
 return finish(near?'Aysu • garden':'Aysu • garden far')
}
