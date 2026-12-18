const assert=require('node:assert/strict'),{conditions61:f,rainField61,weatherNames61}=require('./weather')
const all=weatherNames61.map((_,i)=>f(i,413,.92,22,.78,.6,.92,0,0))
assert(all[3].storm&&all[7].storm&&!all[6].storm)
assert(all[8].veil>.9&&all[9].temperature<0&&all[9].snowfall>.9)
assert(all[5].rain<all[2].rain&&all[2].rain<all[6].rain)
assert(all[0].grip>all[6].grip&&all[6].grip>all[9].grip)
assert(all[10].wind>all[0].wind)
const a=new Float32Array(8700),step=rainField61(a)
for(const w of all)for(let i=0;i<60;i++){
 step(i/60,{x:100,z:-40},w,w.snowfall>w.rain)
 assert(a.every(Number.isFinite));assert(a[1]>a[4])
}
console.log('11 weather modes, 660 particle frames verified')
