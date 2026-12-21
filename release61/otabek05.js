// Sculpt the existing portrait in its own 1254-square landmark space.
// Dimensions below are expressed in the local units of the head rig.
function relief05(x,y){
 const u=x-639,side=Math.abs(u)
 const profile=(cx,cy,wx,wy)=>Math.exp(-(((side-cx)/wx)**2+((y-cy)/wy)**2))
 return 1.7*profile(143,496,90,34)      // brow
    -1.27*profile(143,558,80,41)       // orbital recess
    +2.04*profile(173,648,94,83)       // cheek prominence
    +1.13*profile(0,611,38,101)
    +1.32*profile(0,697,48,35)         // nose
    +.79*profile(65,710,33,21)
    +.83*profile(0,811,89,14)
    -.54*profile(0,827,81,6)
    +1.08*profile(0,844,77,16)
    -.65*profile(0,882,87,19)
    +1.92*profile(0,960,115,68)
}
function portraitFinish05(material,eyes=false){
 material.customProgramCacheKey=()=>eyes?'otabek-sclera-05':'otabek-complexion-05'
 material.onBeforeCompile=shader=>{
   // Retain the photographic pores, catchlights and small mark below the lip.
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 st05=vec2(vMapUv.x,1.-vMapUv.y);
     vec3 pigment05=diffuseColor.rgb;
     float skin05=smoothstep(.025,.13,pigment05.r)*smoothstep(.02,.10,pigment05.r-pigment05.b);
     vec2 cheek05=vec2(abs(st05.x-.51)-.142,st05.y-.533)*vec2(11.,14.);
     float warm05=exp(-dot(cheek05,cheek05));
     diffuseColor.rgb*=mix(vec3(.99),vec3(1.105,1.065,1.05)+warm05*vec3(.052,.015,.015),skin05);
     ${eyes?`
      vec2 lens05=vec2(abs(st05.x-.514)-.112,st05.y-.447);
      float iris05=1.-smoothstep(.012,.016,length(lens05));
      diffuseColor.rgb+=iris05*vec3(.017,.009,.003);
      diffuseColor.rgb+=vec3(.34,.325,.28)*(1.-smoothstep(.0005,.0027,length(lens05-vec2(.003,-.004))));
     `:``}
   `)
 }
}
