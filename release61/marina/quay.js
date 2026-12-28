function quay11(T,put){
 // One ring, its four reflective straps, slack grab line and two hooks
 // are a single instanced part shared by all rescue stations.
 const {rod,patch,finish}=loft11(T),pi=Math.PI
 for(let s=0;s<4;s++){
   const start=pi*(.25+s*.5)
   for(const [a,b,color,r] of [[-.134,.134,0xfff0cf,.087],[.134,pi/2-.134,0xeb4815,.084]]){
     patch(a<0?3:8,8,color,(u,v)=>{
       const theta=start+a+u*(b-a),ring=pi*2*v,R=.315+r*Math.cos(ring)
       return [R*Math.cos(theta),R*Math.sin(theta),r*Math.sin(ring),.88+.12*Math.sin(theta)]
     })
   }
   patch(8,4,0xe0ceb0,(u,v)=>{
     const angle=start+u*pi*.5,R=.393+.061*Math.sin(pi*u)+.009*Math.cos(2*pi*v)
     return [R*Math.cos(angle),R*Math.sin(angle),.009*Math.sin(2*pi*v),.7+.25*u]
   })
 }
 for(const s of [-1,1]){
   rod([s*.19,.08,-.115],[s*.19,.43,-.115],.022,0x314341)
   rod([s*.19,.43,-.115],[s*.19,.43,-.208],.022,0xb79058)
   rod([s*.19,.25,-.115],[s*.19,.25,-.042],.019,0xc6974d)
 }
 const geo=finish('Aysu • lifering'),mat=enamel11(T,.64,.07)
 for(const x of [-93,-72,-51,-33,-15,-.915,15,33,51,72,93])
   put(geo,mat,x,.62,.617,1,1,1,0xffffff,0,0,true)
}
