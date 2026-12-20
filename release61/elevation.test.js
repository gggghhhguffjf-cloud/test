const a=require('node:assert/strict'),grid=require('./grid'),world=require('./world')
let total=0,peak=0
for(const s of grid.layouts)for(const b of s.buildings){
 const parts=[]
 world.elevation(b,(style,c,...dims)=>{
  a.ok(dims.every(Number.isFinite)&&dims.slice(3,6).every(v=>v>0))
  parts.push(style)
 })
 a.ok(parts.includes(1)&&parts.some(n=>n===2||n===3))
 peak=Math.max(peak,parts.length)
 total++
}
console.log({total,peak})
