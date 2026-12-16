const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const factory=vm.runInNewContext(fs.readFileSync(__dirname+'/career.js','utf8')+'\ncareerModule')
function setup(){
 let g={money:0,time:600,day:1},d={relations:{'Махмуд':{trust:0}},skills:{cunning:10,eloquence:5},workRep:0},room=null,menu={}
 const state={data:()=>d,game:()=>g,near:k=>room===k,opinion:()=>{},xp:n=>d.xp=(d.xp||0)+n,persist:()=>{},notify:()=>{},lines:['Сначала отчёт.'],menu:(title,text,actions)=>{menu={title,text,actions}}}
 const c=factory(state)
 return {c,g,d,place:k=>room=k,choose:i=>menu.actions[i][1](),reload:()=>{d=JSON.parse(JSON.stringify(d));return d}}
}
for(const [arrival,expected] of [[540,205],[570,205],[571,165],[601,155],[800,140]]){
 const {c,g,place,choose,reload}=setup()
 place('office-calendar');c.calendar();choose(1);assert.equal(c.record().schedule,0)
 g.day=2;g.time=500
 assert(!c.canStart())
 g.time=arrival
 assert(c.canStart())
 c.clockIn()
 const due=c.payroll(150,3)
 assert.equal(due,expected)
 assert.equal(c.payroll(150,3),0)
 for(const day of [3,4]){g.day=day;c.clockIn();c.payroll(135,1)}
 c.calendar();choose(3)
 reload();c.calendar();choose(3)
 assert.equal(g.money,120)
 g.day=5
 assert(!c.canStart());g.day=6
 assert(c.canStart())
}
let checked=0
for(const fair of [0,1])for(const proof of [0,1])for(const outcome of [0,1,2]){
 const {c,g,place,choose,reload}=setup()
 place('office-boss');c.boss();choose(0)
 place('office-client');c.client();choose(fair)
 c.printer();assert.equal(c.record().stage,2)
 place('office-printer');c.printer();choose(proof)
 const d=reload()
 place('office-boss');c.boss();choose(outcome)
 assert.equal(c.record().stage,4)
 const amount=outcome===0&&!fair&&!proof?110:outcome===1&&!fair?60:0
 assert.equal(g.money,amount)
 assert.equal(d.xp,amount?55:25)
 c.boss();choose(0)
 assert.equal(g.money,amount);checked++
}
console.log('Work schedules, overtime, leave, payouts, reload and',checked,'return resolutions passed')
