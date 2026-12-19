// Original equipment, priced in local game currency. Inert legacy purchases
// stay in their own collection and cannot grant equipment on migration.
const items61=[
 ['Без оружия',0,0,1.9,.48,19],
 ['Нож «Кромка»',145,0,2,.44,28],
 ['Бита «Лига»',190,0,2.45,.78,45],
 ['Дубинка «Пост»',215,0,2.24,.57,34],
 ['Пистолет «Порт»',410,9,31,.34,36],
 ['Револьвер «Ветер»',535,6,34,.59,53],
 ['Дробовик «Порог»',660,4,17,.85,72],
 ['Винтовка «Склон»',790,10,55,.52,47],
 ['Пистолет-пулемёт «Пульс»',840,18,24,.125,22]
].map(([name,price,capacity,reach,period,points],id)=>({id,name,price,capacity,reach,period,points}))
function kit61(g){
 const k=g.kit61??={selected:0,stock:{},rewards:{},practice:0}
 k.stock??={};k.rewards??={};k.practice??=0;k.selected??=0
 if(k.selected&&(!items61[k.selected]||!k.stock[k.selected]))k.selected=0
 // Preserve the collection but retire the active legacy effects.
 if(g.artifact)g.artifact=0
 return k
}
function needsReload61(g){
 const k=kit61(g),w=items61[k.selected],s=k.stock[k.selected]
 return !!(w.capacity&&s&&s.loaded<w.capacity&&s.reserve>0)
}
function issue61(g,id,source){
 const k=kit61(g),w=items61[id]
 if(!w?.price||k.stock[id])return false
 k.stock[id]={source,loaded:w.capacity,reserve:w.capacity*2}
 return true
}
function reward61(g,crew,step){
 if(![0,1].includes(crew)||![0,1].includes(step)||g.crews?.[crew]!==step+1)return null
 const k=kit61(g),key=crew+'-'+step
 if(k.rewards[key])return null
 k.rewards[key]=true
 const id=[[1,4],[2,5]][crew][step]
 return issue61(g,id,crew===0?'Прилив':'Красная дуга')?items61[id].name:null
}
function pay61(g,id,ammo,atCounter,pay){
 const k=kit61(g),w=items61[id],stock=k.stock[id]
 if(!w?.price||!atCounter())return false
 if(ammo){
   if(!stock||!w.capacity||stock.reserve>=w.capacity*10||!pay(-35,'Боезапас · '+w.name))return false
   stock.reserve+=w.capacity
   return true
 }
 if(stock||!pay(-w.price,w.name))return false
 return issue61(g,id,'Рубеж')
}
function draw61(g,id){
 const k=kit61(g)
 if(id!==0&&(!items61[id]||!k.stock[id]))return false
 k.selected=id
 return true
}
function spend61(g){
 const k=kit61(g),w=items61[k.selected],s=k.stock[k.selected]
 if(!w.capacity)return true
 if(!s||s.loaded<=0)return false
 s.loaded--
 return true
}
function refill61(g){
 const k=kit61(g),w=items61[k.selected],s=k.stock[k.selected]
 if(!s||!w.capacity)return 0
 const n=Math.min(s.reserve,w.capacity-s.loaded)
 if(n<=0)return 0
 s.reserve-=n;s.loaded+=n
 return n
}
if(typeof module!=='undefined'&&typeof window==='undefined')module.exports={items61,kit61,needsReload61,issue61,reward61,pay61,draw61,spend61,refill61}

// Combat timers live on the 60 Hz simulation clock. Saving never grants a
// weapon or carries a transient combo, dodge or block into another game.
function stance61(){
 let elapsed=0,last=-10,combo=0,side=0,evade=0,block=0,rest=0
 const spend=(g,v)=>{if(g.energy<v)return false;g.energy=Math.max(0,g.energy-v);return true}
 return {
   get block(){return block>0},
   get evade(){return evade>0?side:0},
   get combo(){return elapsed-last<1.12?combo:0},
   step(dt){elapsed+=dt;block=Math.max(0,block-dt);evade=Math.max(0,evade-dt);rest=Math.max(0,rest-dt)},
   defend(g,dodge,dir){
      if(rest||!spend(g,dodge?2:1))return false
      if(dodge){side=dir<0?-1:1;evade=.32;block=0;rest=.83}
      else{block=.78;rest=1.21}
      return true
   },
   strike(g,w,kick){
      if(evade||block||!spend(g,kick?1.65:w.id?1.1:.82))return 0
      combo=elapsed-last<1.12?combo%3+1:1
      last=elapsed
      const strength=Math.max(1,Math.min(49,g.life60?.skills?.strength||1))
      const energy=Math.min(1,.62+g.energy/100)
      const steady=Math.max(.72,1-(g.life60?.intox||0)*.006)
      return Math.round((kick?29:w.points)*(1+(strength-1)*.009)*(combo===3?1.34:1)*energy*steady)
   }
 }
}
function impact61(actor,points){
 actor.balance61=Math.max(0,(actor.balance61??100)-points)
 actor.reaction61=.42
 return !actor.balance61
}
if(typeof module!=='undefined'&&typeof window==='undefined')Object.assign(module.exports,{stance61,impact61})
