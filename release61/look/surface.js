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
