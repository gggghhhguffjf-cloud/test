const assert=require('node:assert/strict')
const L=require('./lights05')
const fresh=()=>({quest:[0,0,0],met:[],done:{},crews:[0,0],km:0,startKm:0})
const g=fresh()
function verify(g,n){
 const p=L.progress(g)
 assert.equal(p.total,25)
 assert.equal(p.count,n)
 assert.equal(p.percent,n*4)
 assert.deepEqual(p,L.progress(JSON.parse(JSON.stringify(g))))
 if(n<25)assert(L.clue(g,p.next)[1].length>10)
}
verify(g,0)
g.met[0]=true;verify(g,1)
g.quest[0]=1;g.delivered=true;assert.equal(L.next(g,0),'lena')
for(let i=0;i<3;i++){g.quest[i]=2;verify(g,i+2)}
g.festival=true;verify(g,5)
for(let i=0;i<6;i++){g.done[i]=i+1;verify(g,6+i);g.done[i]++;verify(g,6+i)}
for(let i=0;i<4;i++){g.crews[i>>1]++;verify(g,12+i)}
for(const choice of ['public','family']){g.archiveEnd=choice;verify(g,16)}
g.northWalks=2;verify(g,17)
g.pub61={cupWins:1};verify(g,18)
g.life60={work:{index:1}};verify(g,19)
g.life60.work.index++;verify(g,20)
g.life60={shifts:1};verify(g,21)
g.life60.career61={stage:4};verify(g,22)
L.get(g).picture=true;verify(g,23)
L.get(g).song=true;verify(g,24)
L.get(g).ending='friends';verify(g,25)
for(let i=0;i<25;i++)assert(L.clue(g,i)[0])
console.log('25 objectives, legacy state, alternative outcomes and repeat jobs')
const person={resident:true,index:4},door={id:'home'}
assert.equal(L.primary(g,[person,door]),door)
assert.equal(L.primary(g,[person]),undefined)
g.follow=4
assert.equal(L.primary(g,[person,door]),person)
assert(!L.calls(g))
L.get(g).calls=true
assert(L.calls(JSON.parse(JSON.stringify(g))))
const art=fresh()
assert(!L.rotate(art,0))
const restored=JSON.parse(JSON.stringify(art))
for(const i of [0,0,1,2])assert(!L.rotate(restored,i))
assert(L.rotate(restored,2))
assert(!L.rotate(restored,2))
assert.deepEqual(L.panels(restored),[0,0,0])
L.rotate(restored,-1)
assert.deepEqual(L.panels(restored),[3,2,1])
const song=fresh()
for(let i=0;i<3;i++){
 assert(!L.ring(song,1))
 L.get(song).note=0
 const notes=L.tune(song)
 assert.equal(notes.length,i+4)
 for(let n=0;n<notes.length;n++)assert.equal(L.ring(song,notes[n]),n===notes.length-1)
}
assert.equal(L.get(song).encores,3)
for(const choice of ['friends','city']){
 const save=structuredClone(g)
 delete save.lights05.ending
 Object.assign(save,{day:11,rel:[36,90,4],reputation:49,social:40,mood:41,log:[]})
 for(let k=0;k<6;k++){
    const locked=structuredClone(save)
    delete locked.done[k]
    assert(!L.opening(locked,choice))
 }
 assert(!L.opening(save,'other'))
 assert(L.opening(save,choice))
 assert(!L.opening(save,choice))
 verify(save,25)
 assert.equal(save.log.length,1)
 assert.equal(save.rel[0],choice==='friends'?48:41)
 assert(L.epilogue(save).includes('Айсу'))
}
