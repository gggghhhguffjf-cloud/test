// direction in x/z, wavelength, amplitude, steepness, phase
const spectrum12=[
 [.83,-.56,16.7,.106,.53,.7],
 [-.34,.94,9.35,.062,.46,1.9],
 [.91,.41,5.35,.033,.38,3.4],
 [-.78,-.63,3.82,.017,.27,.14]
].map(([x,z,length,a,q,phi])=>{
 const d=Math.hypot(x,z),k=2*Math.PI/length
 return {x:x/d,z:z/d,k,a,q,phi,omega:Math.sqrt(9.81*k)}
})
function sample12(x,z,t,wind,quality=2){
 let h=0,sx=0,sz=0
 const scale=(.53+1.28*wind)*ease12(sat12((-z-.5)/6.5))
 for(let i=0;i<(quality===0?2:4);i++){
   const f=spectrum12[i],p=f.k*(x*f.x+z*f.z)-f.omega*t+f.phi
   h+=Math.sin(p)*f.a*scale
   const d=Math.cos(p)*f.k*f.a*scale
   sx+=d*f.x;sz+=d*f.z
 }
 return {h,sx,sz}
}
// The boat follows the elevation and both slopes, with a little damping
// for its hull length. Work in the boat's two local axes.
function float12(obj,t,weather,quality){
 const p=obj.position,a=obj.rotation.y,c=Math.cos(a),s=Math.sin(a)
 const wave=sample12(p.x,p.z,t,weather.wind,quality)
 p.y=-.69+.86*wave.h
 obj.rotation.set(-(.74*wave.sx*s+.74*wave.sz*c),a,.74*(wave.sx*c-wave.sz*s),'YXZ')
}
const gerstner12=`
uniform float time,quality,wind12;
varying vec3 wp;
varying vec3 normal12;
void swell12(vec2 dir,float k,float amplitude,float steepness,float phase,vec2 x,
             inout vec3 displacement,inout vec3 dx,inout vec3 dz){
 float p=k*dot(x,dir)-sqrt(9.81*k)*time+phase;
 float s=sin(p),c=cos(p);
 displacement+=amplitude*vec3(dir.x*c*steepness,s,dir.y*c*steepness);
 vec3 deriv=k*amplitude*vec3(-steepness*s*dir.x,c,-steepness*s*dir.y);
 dx+=deriv*dir.x;
 dz+=deriv*dir.y;
}
void ocean12(vec3 world,float factor){
 vec3 dis=vec3(0.),dx=vec3(1.,0.,0.),dz=vec3(0.,0.,1.);
 float strength=factor*(.53+1.28*wind12);
 ${spectrum12.map(({x,z,k,a,q,phi},i)=>
   (i===2?'if(quality>.5){':'')+'swell12(vec2('+x+','+z+'),'+k+','+a+'*strength,'+q+','+phi+',world.xz,dis,dx,dz);'
 ).join('\n')}}
 wp=world+dis;
 normal12=normalize(cross(dz,dx));
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const wavesVS12=gerstner12+`
void main(){
 vec3 w=(modelMatrix*vec4(position,1.)).xyz;
 float beach=smoothstep(.5,7.,-w.z);
 float openWater=1.-smoothstep(85.,130.,-w.z);
 ocean12(w,beach*openWater);
}`
// Concentrate tessellation in the visible bay. The low-detail skirt
// reaches the original limits without spending vertices on hidden land.
function bay12(T,compact){
 const nx=compact?100:172,nz=compact?54:91
 const geo=new T.PlaneGeometry(1,1,nx+2,nz+1)
 const pos=geo.attributes.position
 for(let j=0;j<=nz+1;j++)for(let i=0;i<=nx+2;i++){
   const x=i===0?-575:i===nx+2?575:((i-1)/nx-.5)*228
   const z=j===0?-609:1-136*((nz+1-j)/nz)**1.48
   pos.setXYZ(j*(nx+3)+i,x,-z-304,0)
 }
 geo.computeBoundingSphere()
 geo.name='AySu / Gerstner bay'
 return geo
}
