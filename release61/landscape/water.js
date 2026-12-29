// Schlick's boundary reflectance for air -> freshwater, n=1.333.
// The sampled normals add short ripples to the analytic wave tangent frame.
const interface12=`
varying vec3 normal12;
uniform sampler2D ripples;
uniform float wind12;
float fresnel12(float cosine){
 float edge=1.-clamp(cosine,0.,1.);
 return .02037+.97963*edge*edge*edge*edge*edge;
}
vec3 waterNormal12(vec2 p){
 vec2 q=texture2D(ripples,p*vec2(.081,.167)+time*vec2(.022,.036)).rg-.5;
 if(quality>1.5)q+=.64*(texture2D(ripples,p.yx*vec2(.21,.084)-time*vec2(.031,.018)).gr-.5);
 float micro=(.22+.36*wind12)*(1.-.77*smoothstep(12.,86.,distance(cameraPosition,wp)));
 return normalize(normal12+vec3(q.x,0.,q.y)*micro);
}
vec3 light12(vec3 reflectedRay,float f){
 float spec=max(0.,dot(reflectedRay,solar12));
 float power=mix(800.,145.,wind12);
 return vec3(1.,.85,.62)*pow(spec,power)*(.42+2.58*f)*daylight*(1.-clouds);
}`
const surface12=interface12+`
uniform sampler2D lakeMirror;
uniform mat4 lakeVP;
uniform float lakeActive;
void main(){
 vec2 p=wp.xz;
 vec3 eye=normalize(cameraPosition-wp);
 vec3 N=waterNormal12(p);
 float f=fresnel12(dot(eye,N));
 vec3 R=reflect(-eye,N);
 vec3 reflected=sky(R);
 if(lakeActive>.5){
   vec4 proj=lakeVP*vec4(wp,1.);
   vec2 uv=proj.xy/max(.0001,proj.w)*.5+.5+N.xz*vec2(.025,.058);
   vec2 edge=min(uv,1.-uv);
   float valid=smoothstep(.002,.13,min(edge.x,edge.y))*step(.001,proj.w);
   reflected=mix(reflected,texture2D(lakeMirror,clamp(uv,.001,.999)).rgb,valid*.83);
 }
 float shallow=smoothstep(-13.,-.32,p.y);
 float current=texture2D(ripples,p*.031+vec2(.003*time,0.)).b;
 vec3 water=mix(vec3(.006,.069,.099),vec3(.015,.21,.195),shallow)*(.14+.86*daylight);
 water*=.79+.36*current;
 vec3 c=mix(water,reflected,f)+light12(R,f);
 float wash=.16*sin(.95*p.x+1.9*time)+.22*N.z;
 float foam=1.-smoothstep(.024,.25,abs(p.y+.34+wash));
 c+=vec3(.92,.94,.86)*foam*(.04+.25*daylight)*(.5+N.x);
 gl_FragColor=vec4(c,1.);
`
function reservoir12(T,shared,bank){
 // The same water as the central lake. Depth and waves taper to gravel
 // in local shore coordinates, so no water vertices leave the collider.
 const mat=new T.ShaderMaterial({
   side:T.DoubleSide,
   uniforms:{...shared.uniforms,gravel12:{value:bank}},
   vertexShader:gerstner12+`
     varying vec2 shore12;
     void main(){
       vec3 w=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
       shore12=abs(uv-.5)*2.;
       float distance12=1.-max(shore12.x,shore12.y);
       ocean12(w,.24*smoothstep(.04,.27,distance12));
     }`,
   fragmentShader:shared.sky+interface12+`
     varying vec2 shore12;
     uniform sampler2D gravel12;
     void main(){
       vec3 N=waterNormal12(wp.xz);
       vec3 eye=normalize(cameraPosition-wp);
       float f=fresnel12(dot(eye,N));
       vec3 r=reflect(-eye,N);
       float depth=1.-pow(pow(shore12.x,7.)+pow(shore12.y,7.),1./7.)-.047;
       depth+=.017*sin(wp.x*.68+wp.z*.39)+.017*N.z;
       vec3 water=mix(vec3(.044,.221,.178),vec3(.006,.075,.083),smoothstep(-.005,.19,depth));
       vec3 gravel=texture2D(gravel12,wp.xz*.37).rgb*vec3(1.03,.91,.71);
       float ambient=.08+.92*daylight;
       vec3 c=mix(water*ambient,sky(r),f)+light12(r,f);
       c+=vec3(.13,.14,.14)*(1.-smoothstep(.0,.011,abs(depth)))*ambient;
       gl_FragColor=vec4(mix(gravel*ambient,c,smoothstep(-.016,.008,depth)),1.);
       #include <colorspace_fragment>
     }`
 })
 mat.name='AySu / freshwater'
 return mat
}
