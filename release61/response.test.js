const A=require('./avenue'),assert=require('node:assert/strict')
const npc=()=>({x:0,z:1,name:'Тимур',profile:{temper:.97,fear:.1},index:1})
for(const mode of ['block','dodge','hit','wall','depart','armed','sorry']){
 const g={x:0,z:0,energy:80,mood:72,memory:{},reputation:0},p=npc(),s={block61:mode==='block',dodge61:mode==='dodge'}
 assert.equal(A.react(p,g,'blow'),'fight')
 A.offend(p,g);assert.equal(g.memory[1].trust,-18)
 if(mode==='armed')g.kit61={selected:4}
 if(mode==='depart')g.z=-11
 if(mode==='sorry')p.duel61=null
 for(let i=0;i<300;i++)A.duel(p,g,s,1/30,()=>mode!=='wall',()=>{})
 assert.equal(g.energy,mode==='hit'?66:mode==='block'?78:80)
 assert(!p.duel61)
}
const p=npc()
p.profile={temper:.2,fear:.89}
assert.equal(A.react(p,{},'blow'),'flee')
p.profile.fear=.2
assert.equal(A.react(p,{},'insult'),'warn')
console.log('Counterattack, guards, dodge, obstruction, distance, surrender and retreat passed')
