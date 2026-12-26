// Shared road finish for the permanent city, streamed highways and pedestrian courts.
;(function(A){
 const coordinate='varying vec3 street09;\n'
 function inject(m,key,body){
  const old=m.onBeforeCompile
  const prior=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>prior+'-street09-'+key
  m.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer)
   shader.vertexShader=coordinate+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    #ifdef USE_INSTANCING
      street09=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #else
      street09=(modelMatrix*vec4(transformed,1.)).xyz;
    #endif`)
   shader.fragmentShader=coordinate+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+body)
  }
  return m
 }
 A.surface=function(m,key,region=false){
  if(!m.map)return m
  if(key==='asphalt_02'){
   const axis=region?`
    vec2 axes09=abs(mod(p09+vec2(150.,240.),300.)-150.);
    float pitch09=3.5;
    float ix09=round(p09.x/300.)+10.,iz09=round((p09.y+1890.)/300.);
    float nx09=(mod(ix09,5.)==0.||ix09==8.)?4.:(mod(ix09,2.)==0.||ix09==13.)?3.:2.;
    float nz09=iz09==11.||iz09==13.?3.:mod(iz09,5.)==0.||iz09==12.?4.:mod(iz09,2.)==0.||iz09==9.?3.:2.;
    vec2 margins09=vec2(nx09,nz09)*pitch09+1.;
   `:`
    vec2 axes09=abs(mod(p09+vec2(24.,3.),vec2(48.,42.))-vec2(24.,21.));
    float pitch09=2.8;
    vec2 margins09=vec2(5.83);
    if(p09.y>150.){
      axes09=vec2(min(abs(p09.x),abs(p09.x-81.)),abs(p09.y-198.));
      pitch09=abs(p09.x)<7.?3.28:2.86;
      margins09=vec2(abs(p09.x)<7.?6.8:6.,6.);
    }
   `
   return inject(m,region?'highway':'town',`
    vec2 p09=street09.xz;
    ${axis}
    float cross09=min(axes09.x,axes09.y);
    vec2 gutter09=margins09-axes09;
    float verge09=max(gutter09.x,gutter09.y);
    float fade09=1.-smoothstep(.045,.35,max(fwidth(cross09),.00001));
    float line09=abs(abs(mod(cross09,pitch09)-pitch09*.5)-.78);
    float groove09=(1.-smoothstep(.035,.32,line09))*fade09;
    float grit09=texture2D(map,p09*.027+vec2(.28,.53)).r;
    float road09=smoothstep(-.1,.32,verge09);
    float seam09=1.-smoothstep(.03,.085,abs(mod(cross09+.04,pitch09)-.055));
    float wear09=1.-.133*groove09-.092*seam09*fade09-.29*(1.-smoothstep(.03,.7,abs(verge09)));
    diffuseColor.rgb*=mix(vec3(.77,.795,.838),vec3(1.08,1.09,1.115),smoothstep(.06,.34,grit09));
    diffuseColor.rgb*=mix(1.,wear09,road09);
   `)
  }
  if(key==='leafy_grass'||key==='concrete_pavers_02'){
   const grass=key==='leafy_grass'
   return inject(m,key,`
     vec2 p09=street09.xz;
     vec3 fleck09=texture2D(map,mat2(.047,.029,-.029,.047)*p09).rgb;
     diffuseColor.rgb*=${grass?
      'mix(vec3(.52,.76,.66),vec3(1.22,1.38,1.1),smoothstep(.038,.26,fleck09.g))':
      'mix(vec3(.72,.79,.84),vec3(1.13,1.11,1.06),smoothstep(.12,.51,fleck09.r))'};
   `)
  }
  return m
 }
})(globalThis.Coast09={})

;(function(A){
 const daylight={value:1}
 A.light=value=>{daylight.value=value}
 // View-dependent glazing. All panes share a material, occupancy is a stable
 // hash of each window's location. No separate lights or scene copies.
 A.glazing=function(T,tex){
  const pane=new T.MeshBasicMaterial({color:0xffffff})
  pane.customProgramCacheKey=()=>'recessed-windows-09'
  const attr='varying vec4 bay09; varying vec3 view09;\n'
  pane.onBeforeCompile=shader=>{
    shader.uniforms.sky09={value:tex.lake}
    shader.uniforms.sun09=daylight
    shader.vertexShader=attr+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    #ifdef USE_INSTANCING
      vec3 a09=instanceMatrix[3].xyz;
      vec3 w09=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      vec3 v09=cameraPosition-w09;
      vec3 n09=normalize(mat3(instanceMatrix)*normal);
      vec3 rand09=fract(a09*vec3(.1031,.11369,.13787));
      rand09+=dot(rand09,rand09.yzx+19.19);
      float id09=fract((rand09.x+rand09.y)*rand09.z);
      view09=vec3(dot(v09,vec3(n09.z,0.,-n09.x)),v09.y,abs(dot(v09,n09)));
      bay09=vec4(uv,id09,a09.y);
    #else
      bay09=vec4(uv,0.,1.);view09=vec3(0.,0.,1.);
    #endif`)
    shader.fragmentShader=attr+'uniform float sun09; uniform sampler2D sky09;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uv09=bay09.xy;
      float seed09=bay09.z;
      vec3 look09=normalize(view09);
      vec2 behind09=uv09-.20*look09.xy/max(.2,look09.z);
      vec2 border09=min(uv09,1.-uv09);
      float borderWidth09=min(border09.x,border09.y);
      float aa09=clamp(fwidth(uv09.x)+fwidth(uv09.y),.003,.08);
      float near09=1.-smoothstep(.016,.064,aa09);
      float frame09=min(borderWidth09,min(abs(uv09.x-.5)+.018,abs(uv09.y-.78)+.023));
      vec2 room09=min(behind09,1.-behind09);
      float reveal09=smoothstep(-.03,.035,min(room09.x,room09.y));
      float blind09=step(.33+seed09*.85,uv09.y);
      float slat09=.72+.24*cos(uv09.y*136.)*near09;
      vec3 skyColor09=texture2D(sky09,vec2(.52+look09.x*.33,clamp(.48-look09.y*.51,.23,.81))).rgb;
      vec3 shade09=mix(vec3(.026,.044,.049),vec3(.103,.123,.124),seed09);
      shade09*=mix(.34,1.,reveal09)*(.74+.26*uv09.y);
      shade09=mix(shade09,vec3(.18,.175,.14)*slat09,blind09*.7);
      float fresnel09=.13+.49*pow(1.-look09.z,3.);
      vec3 pane09=mix(shade09,skyColor09*vec3(.71,.84,.98),fresnel09);
      pane09*=.1+.9*sun09;
      float lamp09=smoothstep(.43,.61,seed09)*(1.-smoothstep(.16,.62,sun09));
      pane09+=vec3(1.,.55,.22)*lamp09*(.19+.7*reveal09)*(.95-.51*blind09);
      float rim09=smoothstep(.031-aa09*.38,.034+aa09*.38,frame09);
      vec3 trim09=vec3(.045,.054,.059)*(.24+.76*sun09);
      trim09+=vec3(.12)*sun09*near09*(1.-smoothstep(.001,.009,abs(frame09-.024)));
      outgoingLight=mix(trim09,pane09,rim09)*(.90+.1*diffuseColor.rgb);
      #include <opaque_fragment>`)
  }
  return pane
 }
})(globalThis.Coast09)
