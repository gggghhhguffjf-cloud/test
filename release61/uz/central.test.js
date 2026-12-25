const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const grid=require('../grid'),game=fs.readFileSync('release/game.js','utf8')
const onRoad=vm.runInNewContext('('+game.slice(game.indexOf('function onRoad(x, z) {'),game.indexOf('function permitted(x, z) {'))+')')
for(const z of [18,60,102,144]){
 for(const x of [-96,-48,0,48,96])for(const offset of [-4.2,-1.4,1.4,4.2]){
   assert(onRoad(x+12, z+offset))
   if(z<144)assert(onRoad(x+offset,z+19))
 }
 if(z<144)assert(!onRoad(22,z+6))
}
const core=grid.edges.filter(e=>e.legacy&&e.w===11.6)
assert.equal(core.length,35)
const lines=[]
vm.runInNewContext(fs.readFileSync(__dirname+'/avenues.js','utf8'),{put:(a,b,x,y,z,w,d)=>lines.push({x,z,w,d}),box(){},base:0,mark:0,plane:0})
for(const l of lines){
 const delta=l.w>l.d?(l.z-18)/42:l.x/48
 assert(Math.abs(delta-Math.round(delta))<.134)
}
console.log('35 map edges, four lanes and',lines.length,'road markings checked')
