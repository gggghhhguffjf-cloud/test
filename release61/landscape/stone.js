// Per-axis, metre-scaled PBR projections. All slopes and the crest share
// a single material and the game's local high-resolution texture set.
function stone12(T,map,weather){
 const mat=new T.MeshStandardMaterial({roughness:.9})
 const maps={stone12:map('rock_face_03'),meadow12:map('leafy_grass'),
    rockN12:map('rock_face_03-n'),grassN12:map('leafy_grass-n')}
 mat.name='AySu / triplanar'
 mat.customProgramCacheKey=()=>'triplanar12'
 mat.onBeforeCompile=s=>{
   for(const [k,t] of Object.entries(maps))s.uniforms[k]={value:t}
   s.uniforms.climate12=weather
   const io='varying vec3 pos12; varying vec3 face12;\n'
   s.vertexShader=io+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     pos12=(modelMatrix*vec4(transformed,1.)).xyz;
     face12=normal;`)
   s.fragmentShader=io+`
   uniform sampler2D stone12,meadow12,rockN12,grassN12;
   uniform vec2 climate12;
   `+s.fragmentShader.replace('#include <map_fragment>',`
     vec3 n12=normalize(face12);
     vec3 w12=abs(n12);w12*=w12;w12*=w12;
     w12/=max(.001,dot(w12,vec3(1.)));
     vec2 px12=pos12.zy*vec2(.298,.298);
     vec2 py12=pos12.xz*.298;
     vec2 pz12=pos12.xy*vec2(.298,.298);
     vec3 macro12=texture2D(stone12,(pos12.xz+pos12.y*vec2(.45,.75))*.028).rgb;
     float large12=clamp(macro12.g*3.85,0.,1.);
     float grass12=smoothstep(.65,.95,n12.y+.33*(large12-.5)-.018*max(pos12.y-5.,0.));
     vec3 rock12=w12.x*texture2D(stone12,px12).rgb+
       w12.y*texture2D(stone12,py12).rgb+w12.z*texture2D(stone12,pz12).rgb;
     // Mineral colours change over tens of metres, fracture detail over
     // centimetres. Keep broad variation independent of the UV repeats.
     rock12=mix(rock12,macro12,.28)*vec3(.87,.98,1.09);
     vec3 field12=texture2D(meadow12,py12).rgb*vec3(.76,.895,.71);
     vec3 albedo12=mix(rock12,field12,grass12)*(.71+.52*large12);
     float frost12=smoothstep(.56,.93,n12.y)*climate12.y;
     diffuseColor.rgb=mix(albedo12*(1.-.24*climate12.x),vec3(.75,.82,.91),frost12);
   `).replace('#include <normal_fragment_maps>',`
     vec2 nx12=texture2D(rockN12,px12).rg*2.-1.;
     vec2 ny12=mix(texture2D(rockN12,py12),texture2D(grassN12,py12),grass12).rg*2.-1.;
     vec2 nz12=texture2D(rockN12,pz12).rg*2.-1.;
     vec3 delta12=vec3(0.,nx12.y,nx12.x)*w12.x+vec3(ny12.x,0.,ny12.y)*w12.y+vec3(nz12,0.)*w12.z;
     vec3 bump12=delta12-n12*dot(n12,delta12);
     normal=normalize(mat3(viewMatrix)*(n12+.97*bump12));
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=mix(.91,.48,climate12.x);`)
 }
 return mat
}
