// Coordinates are in metres. Samples and GPU vertices share Three's
// lower-left / upper-right diagonal, including the last cell of each tile.
function lattice12(x,z,seed){
 let h=Math.imul(x,374761393)^Math.imul(z,668265263)^Math.imul(seed+113,1597334677)
 h=Math.imul(h^(h>>>13),1274126177)
 return ((h^(h>>>16))>>>0)/4294967296
}
const ease12=v=>v*v*(3-2*v)
const sat12=v=>Math.max(0,Math.min(1,v))
function noise12(x,z,seed){
 const i=Math.floor(x),j=Math.floor(z),u=ease12(x-i),v=ease12(z-j)
 return (1-v)*((1-u)*lattice12(i,j,seed)+u*lattice12(i+1,j,seed))+
           v*((1-u)*lattice12(i,j+1,seed)+u*lattice12(i+1,j+1,seed))
}
function relief12(seed,span=84,n=48,peak=19+12*lattice12(4,6,seed)){
 const heights=new Float32Array((n+1)**2)
 const angle=lattice12(12,9,seed)*6.283185,cs=Math.cos(angle),sn=Math.sin(angle)
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   const x=2*i/n-1,z=2*j/n-1
   const r=Math.hypot(x,z)
   if(r>=1)continue
   let u=x*cs-z*sn,v=z*cs+x*sn
   u+=.26*(noise12(x*2,z*2,seed+1)-.5)
   v+=.24*(noise12(z*2,x*2,seed+2)-.5)
   // The envelope uses metre-scale coordinates, before the octave loop
   // increases frequency. Evaluating it afterwards collapses the summit.
   const spine=Math.exp(-2.4*u*u-4.4*v*v)
   let ridges=0,fall=.46
   for(let k=0;k<4;k++){
     const q=noise12(1.44*u,2.29*v,seed+k*19)
     ridges+=fall*(1-Math.abs(2*q-1))
     const old=u
     u=1.72*u+1.23*v
     v=1.72*v-1.23*old
     fall*=.46
   }
   const foot=ease12(sat12((1-r)*1.82))
   heights[j*(n+1)+i]=peak*foot*(.035+(.17+.83*spine)*(.48+ridges*.83))
 }
 // Suppress one-vertex pinnacles while preserving the irregular crest.
 const raw=heights.slice()
 for(let j=1;j<n;j++)for(let i=1;i<n;i++){
   const k=j*(n+1)+i
   heights[k]=raw[k]*.46+.135*(raw[k-1]+raw[k+1]+raw[k-n-1]+raw[k+n+1])
 }
 function at(x,z){
   const a=(x/span+.5)*n,b=(z/span+.5)*n
   if(a<=0||a>=n||b<=0||b>=n)return 0
   const i=Math.floor(a),j=Math.floor(b),ix=j*(n+1)+i
   const u=a-i,v=b-j
   return u+v<=1
    ? heights[ix]*(1-u-v)+heights[ix+1]*u+heights[ix+n+1]*v
    : heights[ix+n+2]*(u+v-1)+heights[ix+1]*(1-v)+heights[ix+n+1]*(1-u)
 }
 return {heights,n,span,at}
}
function ridge12(T,field){
 const {n,span,heights}=field
 const geo=new T.PlaneGeometry(span,span,n,n)
 geo.rotateX(-Math.PI/2)
 const pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,heights[i]-.14)
 geo.computeVertexNormals()
 geo.computeBoundingSphere()
 geo.name='AySu / relief'
 return geo
}
