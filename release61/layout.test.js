const assert=require('node:assert/strict'),w=require('./grid.js'),fs=require('node:fs');
let buildings=0,trees=0,npcs=0;const byDistrict=w.districts.map(d=>({name:d.name,buildings:0,trees:0,residents:0,day:0,night:0}));
for(const c of w.layouts){const d=byDistrict[c.district];if(c.excluded){assert.equal(c.buildings.length,0);continue}
 buildings+=c.buildings.length;trees+=c.trees.length;npcs+=c.people.length;d.buildings+=c.buildings.length;d.trees+=c.trees.length;d.residents+=c.people.length;d.day+=w.population(c,720);d.night+=w.population(c,60);
 for(const b of c.buildings){assert(b.x-b.w/2>c.x+14&&b.x+b.w/2<c.x+286&&b.z-b.d/2>c.z+14&&b.z+b.d/2<c.z+286,[c.i,b]);for(const a of c.buildings)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.z-b.z)>=(a.d+b.d)/2,[c.i,a,b]);}
 for(const t of c.trees){assert(!w.road(t.x,t.z));assert(c.buildings.every(b=>Math.abs(t.x-b.x)>=b.w/2+5||Math.abs(t.z-b.z)>=b.d/2+5),[c.i,t]);}
 for(const p of c.people){const q=w.position(c,p,720,1);assert(w.inside(q.x,q.z)&&!w.road(q.x,q.z),[c.i,p,q]);}
}
assert(npcs>=1000&&npcs<=2000,npcs);
for(let z=1102;z<=1118;z+=.1)assert(w.inside(0,z),['north connector',z]);
assert(!w.northConnector(20,1109));
const starts=[{x:-600,z:w.MINZ+2},{x:w.MINX+2,z:1710},{x:-600,z:1710}],ends=[{x:-600,z:w.MAXZ-2},{x:w.MAXX-2,z:1710},{x:600,z:1710}];
const routes=starts.map((a,i)=>{const r=w.route(a,ends[i]);assert(r);for(let j=1;j<r.points.length;j++){const p=r.points[j-1],q=r.points[j];assert(Math.abs(p.x-q.x)<.01||Math.abs(p.z-q.z)<.01);assert(!w.coreInterior((p.x+q.x)/2,(p.z+q.z)/2))}return {length:r.length,points:r.points.length,idealSecondsAt108:r.length/30}});
assert(Math.abs(routes[0].length-8996)<.01);assert(Math.abs(routes[1].length-5996)<.01);
const report={width:w.MAXX-w.MINX,length:w.MAXZ-w.MINZ,areaKm2:(w.MAXX-w.MINX)*(w.MAXZ-w.MINZ)/1e6,districts:w.districts.length,cells:w.layouts.length,excluded:w.layouts.filter(c=>c.excluded).length,roadCentrelineKm:w.edges.reduce((a,b)=>a+b.length,0)/1000,buildings,trees,npcs,routes,byDistrict};
console.log('GRID61:',JSON.stringify(report));fs.mkdirSync('world61-results',{recursive:true});fs.writeFileSync('world61-results/layout.json',JSON.stringify(report,null,2));
