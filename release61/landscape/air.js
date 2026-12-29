// Single-scattering approximation in linear colour. A finite airmass at
// the horizon avoids singularities in horizontal and reflected rays.
const air12=`
uniform vec3 solar12;
uniform float haze12;
vec3 scatter12(vec3 base,vec3 d,float day,float cloud){
 float mu=clamp(dot(d,solar12),-1.,1.);
 float altitude=clamp(d.y,0.,1.);
 float air=inversesqrt(.014+.986*altitude*altitude);
 vec3 ray=vec3(.0058,.0135,.0331);
 float aerosol=.009+.046*cloud+.23*haze12;
 vec3 beta=ray+vec3(aerosol);
 vec3 transmit=exp(-beta*air*mix(.57,1.,haze12));
 vec3 solarFlux=exp(-beta*1.38/max(.085,solar12.y));
 float rayPhase=.75*(1.+mu*mu);
 float g=.76-.15*cloud;
 float hg=max(.037,1.+g*g-2.*g*mu);
 float miePhase=(1.-g*g)/(hg*sqrt(hg));
 vec3 direct=solarFlux*(1.-.86*cloud);
 vec3 incident=(ray*rayPhase*vec3(.38,.58,.98)+
   vec3(aerosol)*(.24+.23*miePhase)*direct)/beta;
 vec3 skyLight=incident*day+vec3(.008,.016,.036)*(1.-day);
 vec3 haze=mix(skyLight,mix(vec3(.012,.019,.036),vec3(.48,.56,.64),day),haze12);
 return base*transmit+haze*(1.-transmit);
}`
function solar12(vector,minute,w){
 const arc=Math.PI*sat12((minute-w.sunrise)/(w.sunset-w.sunrise))
 return vector.set(58*Math.cos(arc),9+48*Math.sin(arc),-36).normalize()
}
