const assert=require('node:assert/strict');
const w=require('./world.js'),roads=[-240,-120,0,120,240];
let buildings=0,trees=0,npcs=0,roadLength=0;
for(const [i,s] of w.layouts.entries()){
 assert.equal(s.z,w.START+i*w.STEP);
 assert(s.len>0&&s.people.length>0);
 buildings+=s.buildings.length;trees+=s.trees.length;npcs+=s.people.length;
 roadLength+=5*s.len+w.WIDTH;
 for(const b of s.buildings){
  assert(Math.abs(b.x)+b.w/2<w.WIDTH/2,[i,b]);
  assert(roads.every(x=>Math.abs(b.x-x)>b.w/2+(x===0?8:5)),[i,b,'road']);
  assert(b.z-b.d/2>s.z+17&&b.z+b.d/2<s.z+s.len,[i,b,'crossroad']);
  for(const a of s.buildings)if(a!==b)assert(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.z-b.z)>=(a.d+b.d)/2,[i,a,b,'overlap']);
 }
 for(const t of s.trees){assert(roads.every(x=>Math.abs(t.x-x)>(x===0?8:5)+2.8),[i,t]);assert(s.buildings.every(b=>Math.abs(t.x-b.x)>=b.w/2+5||Math.abs(t.z-b.z)>=b.d/2+5),[i,t]);}
 for(const p of s.people){const a=w.position(s,p,720,1);assert(a.z>=s.z&&a.z<s.z+s.len);assert(roads.every(x=>Math.abs(a.x-x)>(x===0?8:5)));}
}
const report={extensionMetres:w.END-w.START,width:w.WIDTH,areaM2:(w.END-w.START)*w.WIDTH,mainRoadEnd:w.END,districts:w.COUNT,buildingFootprints:buildings,trees,logicalResidents:npcs,dayPopulation:w.layouts.reduce((a,s)=>a+w.population(s,720,0),0),nightPopulation:w.layouts.reduce((a,s)=>a+w.population(s,60,0),0),rainPopulation:w.layouts.reduce((a,s)=>a+w.population(s,720,2),0),extensionRoadCentrelineMetres:roadLength,districtsDetail:w.layouts.map(s=>({name:s.point.name,buildings:s.buildings.length,trees:s.trees.length,logicalResidents:s.people.length,day:w.population(s,720),night:w.population(s,60)}))};
console.log('LAYOUT61:',JSON.stringify(report));
require('node:fs').mkdirSync('world61-results',{recursive:true});require('node:fs').writeFileSync('world61-results/layout.json',JSON.stringify(report,null,2));
