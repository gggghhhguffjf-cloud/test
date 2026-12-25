const fs=require('node:fs'), assert=require('node:assert/strict')
const uv=Function(fs.readFileSync(__dirname+'/landmarks.js','utf8')+';return uv07')()
for(const [x,y,u,v] of [[505,562,467,604],[786,562,781,598],[639,700,618,792],[638,827,621,918],[671,932,654,1040],[639,1091,604,1191]]){
 const q=uv(x,y)
 assert(Math.hypot(q[0]*1254-u,q[1]*1254-v)<2)
}
for(let y=50;y<=1090;y++)for(const x of [480,620,770])assert(uv(x,y+1)[1]>uv(x,y)[1])
assert(fs.readFileSync(__dirname+'/otabek.webp').equals(fs.readFileSync('release/assets/face.webp')))
console.log('Two eyes, nose, mouth, mole and jaw landmarks, non-folding UV, packaged portrait passed')
