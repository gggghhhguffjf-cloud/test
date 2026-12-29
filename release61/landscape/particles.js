// A permanent seed pair per streak. Both endpoints wrap together in
// world space, so camera motion doesn't drag the rain along the street.
function precipitation12(T){
 const count=1450,geo=new T.BufferGeometry()
 const seeds=new Float32Array(count*6)
 for(let i=0;i<count;i++){
   const a=lattice12(i,1,73),b=lattice12(i,2,73),c=lattice12(i,3,73)
   seeds.set([a,b,c,a,b,c],i*6)
 }
 geo.setAttribute('position',new T.BufferAttribute(seeds,3))
 const uniforms={time12:{value:0},wind12:{value:0},snow12:{value:0},alpha12:{value:0},base12:{value:0}}
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms,
  vertexShader:`
    uniform float time12,wind12,snow12,base12;
    varying float fade12;
    void main(){
      float tip=mod(float(gl_VertexID),2.);
      float age=fract(position.z+time12*mix(.92,.135,snow12)*(.87+.24*position.y));
      float gust=wind12*(.82+.18*sin(time12*1.7));
      vec2 drift=vec2(gust*age*4.+snow12*.46*sin(time12+position.x*31.),age*.47);
      vec2 off=mod(position.xy*22.+drift-cameraPosition.xz+11.,22.)-11.;
      float h=12.-age*13.;
      vec3 point=vec3(off.x+cameraPosition.x,base12+h,off.y+cameraPosition.z);
      point+=tip*vec3((.021+.135*gust)*mix(1.,.29,snow12),-mix(.36,.058,snow12),.017);
      fade12=(1.-smoothstep(7.5,11.,length(off)))*smoothstep(.32,2.1,distance(cameraPosition,point));
      fade12*=smoothstep(-.38,.12,h)*mix(.55,1.,max(snow12,tip));
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }`,
  fragmentShader:`
    uniform float alpha12,snow12;
    varying float fade12;
    void main(){
     gl_FragColor=vec4(mix(vec3(.49,.71,1.),vec3(.93,.96,1.),snow12),alpha12*fade12);
     #include <colorspace_fragment>
    }`
 })
 const drops=new T.LineSegments(geo,mat)
 drops.name='AySu / GPU precipitation'
 drops.frustumCulled=false
 function update(t,w,snow,offset){
   uniforms.time12.value=t
   uniforms.wind12.value=w.wind
   uniforms.base12.value=offset
   uniforms.snow12.value=+snow
   uniforms.alpha12.value=(snow?.81:.39)*Math.max(w.rain,w.snowfall)
   geo.setDrawRange(0,2*Math.round(count*(.32+.68*Math.max(w.rain,w.snowfall))))
 }
 return {drops,update}
}
// The fountain material still uses Three's lighting and environment map.
// A shared ballistic arc replaces 456 CPU world matrix writes per frame.
function fountain12(material){
 const clock={value:0},boost={value:.19}
 material.customProgramCacheKey=()=>'jets12'
 material.onBeforeCompile=s=>{
   s.uniforms.jetTime12=clock;s.uniforms.jetLift12=boost
   s.vertexShader='uniform float jetTime12,jetLift12;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`
     float ring12=floor(float(gl_InstanceID)/19.);
     float angle12=ring12*.523598776;
     float u12=fract(jetTime12*1.28+ring12*.247+mod(float(gl_InstanceID),19.)/19.);
     vec3 dir12=vec3(sin(angle12),0.,cos(angle12));
     float spread12=ring12<12.?.32:.47;
     float lift12=jetLift12;
     vec3 tangent12=normalize(spread12*dir12+vec3(0.,lift12-2.*(lift12+.8)*u12,0.));
     vec3 normalToJet12=vec3(dir12.z,0.,-dir12.x);
     mat3 rotation12=mat3(normalToJet12,tangent12,cross(normalToJet12,tangent12));
     vec3 objectNormal=rotation12*normal;
   `).replace('#include <begin_vertex>',`
     float radius12=(ring12<12.?.45:.86)+spread12*u12;
     vec3 transformed=rotation12*(position*vec3(.017,.026+.029*u12,.017))+dir12*radius12;
     transformed.y+=(ring12<12.?2.04:1.28)+lift12*u12-(lift12+.8)*u12*u12;
   `)
 }
 return (t,lift)=>{clock.value=t;boost.value=lift}
}
