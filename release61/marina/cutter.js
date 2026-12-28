// A shallow-draft lake cutter. +X is forward, local waterline Y=0.
// Every coloured strake follows the same sheer as the hull and deck.
function cutter11(T,paint,rig,close){
 const {patch,surface,rod,finish}=loft11(T)
 const cream=0xfff4d9,brass=0xdaa96a,steel=0x90a7a8,slate=0x34516a
 const n=close?24:10
 function hull(u,v,s){
   const bow=u*u*u, lift=.155*bow+.08*(1-u)**4
   const beam=(.795+1.34*u-1.07*u*u)*(1-.99*bow)
   return [-3.74+u*7.52+(v-1)*(.53*u-.29),-.61+1.34*v+lift,
     s*beam*(1.1-.1*v-.91*(1-v)**2),.42+.58*v]
 }
 for(const s of [1,-1]){
   for(const [a,b,c] of [[0,.42,0x772e22],[.42,.51,cream],[.51,.895,paint],[.895,.92,brass],[.92,.97,paint],[.97,1,cream]]){
     patch(n,a===0?3:1,c,(u,v)=>hull(u,a+(b-a)*v,s))
   }
   // Brightwork framing the long smoked acrylic windows.
   const wheel=(u,y,w,t)=>[-2.04+3.8*u+y*(.37-1.15*u),.732+y+.07*Math.sin(Math.PI*u),
     s*(.72+.08*Math.sin(Math.PI*u)-.21*u)*w,t]
   surface([[0,1,.55],[.2,.96,1],[.245,.94,.9]],8,cream,wheel)
   surface([[.245,.94,.8],[.53,.8,1.75]],8,slate,wheel)
   surface([[.53,.8,.66],[.568,.86,.95],[.626,.8,1],[.64,0,1]],8,cream,wheel)
   if(close){
     for(const u of [.02,.29,.72,.978])rod(wheel(u,.24,.95),wheel(u,.54,.82),.031,cream)
     for(const u of [.15,.27,.72]){
       const [x,y,z]=hull(u,.77,s)
       for(const [r,c,d] of [[.109,brass,.003],[.079,slate,.012]])
        patch(12,1,c,(a,v)=>[x+r*v*Math.cos(a*6.283),y+r*v*Math.sin(a*6.283),z+d*s])
     }
     let last
     for(let j=0;j<=10;j++){
       const foot=hull(j/10,1,s),top=foot.slice()
       top[1]+=.46
       rod(foot,top,.015,steel)
       if(last)rod(last,top,.011,cream)
       last=top
     }
     for(const u of [.22,.57,.764]){
       const [x,y,z]=hull(u,1,s)
       rod([x,y+.45,z],[x,y+.04,z+.131*s],.009,cream)
       surface([[.11,.009],[.067,.081],[0,.104],[-.31,.104],[-.385,.076],[-.4,.008]],9,cream,
         (a,h,r)=>[x+r*Math.sin(a*Math.PI*2),y+h,z+s*(.135+r*Math.cos(a*Math.PI*2)),.81+h*.55])
     }
   }
 }
 for(const end of [0,1]){
   patch(1,7,paint,(u,v)=>hull(end,v,2*u-1))
   patch(1,2,slate,(u,v)=>[-2.04+3.8*end+.62*v*(.37-1.15*end),.732+v*.62,(2*u-1)*(.72-.21*end)*(1-.2*v),.42+1.18*v])
 }
 patch(n,2,0xbd8151,(u,v)=>hull(u,1,v*2-1))
 if(close)for(let i=-8;i<=8;i++){
   patch(n,1,0x63422a,(u,v)=>{const p=hull(u,1,i*.105+.008*v);p[1]+=.004;return p})
 }
 rod([0,.71,0],[0,8.99,0],.046,steel,9)
 rod([0,1.65,0],[-3.53,1.79,0],.053,steel)
 if(close){
   for(const p of [[3.73,.89,0],[-3.72,.8,0],[.06,.73,1],[.06,.73,-1]])rod([0,8.84,0],p,.011,steel,4)
   rod([0,5.22,-.87],[0,5.22,.87],.027,steel)
   rod([-3.59,.78,0],[-3.79,2.23,0],.022,brass)
   patch(7,2,0xda502d,(u,v)=>[-3.79-.76*u+.054*v,2.23-.435*v-.15*u,.085*Math.sin(8*u)])
 }
 if(rig){
   for(const s of [-1,1]){
     const fabric=(u,h)=>[s*(.079+(s<0?3.43:3.54)*u*(1-.988*h)),
       (s<0?1.82:1.36)+h*(s<0?6.97:7.36)+s*(s<0?-.17:-.35)*u*(1-h),
       (.74*Math.sin(u*Math.PI)+.43*u)*(1-h)*(s<0?1:.74),
       1-.18*u-.12*h]
     for(const [a,b,c] of [[0,.048,paint],[.048,.27,cream],[.27,.314,paint],[.314,.351,cream],[.351,.47,paint],[.47,.966,cream],[.966,1,paint]])
       patch(close?12:5,1,c,(u,v)=>fabric(u,a+(b-a)*v))
     if(close)for(const h of [.132,.224,.52,.62,.715,.82,.91]){
       patch(12,1,0xcabb9d,(u,v)=>{const p=fabric(u,h+.002*v);p[2]+=.004;return p})
     }
   }
 }else{
   // Canvas stays furled along the boom at the visitor berth.
   patch(24,9,paint,(u,v)=>[-.05-u*3.46,1.74+.12*u+Math.cos(v*6.283)*.15,Math.sin(v*6.283)*.145,.81+.17*Math.sin(44*u)])
   for(let i=0;i<5;i++)rod([-.21-i*.71,1.75+i*.024,0],[-.26-i*.71,1.75+i*.024,0],.158,cream,10)
 }
 return finish(close?(rig?'Aysu • Tuman':'Aysu • Bodom'):'Aysu • regatta')
}
