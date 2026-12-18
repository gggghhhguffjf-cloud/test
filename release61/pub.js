// Installed into the original life module. The pub and the waterfront cafe
// share drink prices. The darts board and the regulars belong to Sever.
function bar(){
 const g=api.g(),d=data()
 const near=()=>!g.drive&&!g.cruise&&(Math.hypot(g.x+18,g.z-34.45)<=3.2||globalThis.__aysuPlaces60Active?.canUse('pub-bar'))
 const atPub=globalThis.__aysuPlaces60Active?.canUse('pub-bar')
 if(!near()){api.toast('Подойди к стойке в пабе «Север» или в кафе у озера');return}
 const service=(beer)=>{
   const price=beer?20:12
   if(!near()||g.money<price||api.state.sip61)return
   g.money-=price
   api.state.sip61={beer,t:0}
   if(beer){
     d.beers++;d.intox=clamp(d.intox+22,0,100)
     g.energy=clamp(g.energy+30,0,100);g.mood=clamp(g.mood+15,0,100);g.social=clamp(g.social+12,0,100)
     if(d.beers%3===0)g.food=g.energy=g.mood=g.social=100
   }else{
     g.food=clamp(g.food+25,0,100);g.energy=clamp(g.energy+12,0,100)
     d.intox=clamp(d.intox-8,0,100)
   }
   api.toast((beer?'Бокал пива':'Чай и закуска')+' · −'+price+' ₽')
 }
 if(api.state.sip61)return
 menu(atPub?'«Север» · Ильяс':'«У озера» · бар',g.money+' ₽   ·   Опьянение '+Math.round(d.intox)+'%',[
   ['Пиво · 20 ₽',()=>service(true),g.money<20],
   ['Чай и закуска · 12 ₽',()=>service(false),g.money<12],
   ['Отойти от стойки',()=>{}]])
}
// Only a new round after registration counts. A winning slip survives a
// second round and a save/reload until the prize is collected in person.
function cup61(g,day,action){
 const s=g.pub61
 if(!s||!s.settled)return false
 if(action==='enter'){
  if(s.chit||s.cupDay===day)return false
  s.chit={from:s.rounds,day,target:60+5*((day-1)%3)}
  return true
 }
 const ch=s.chit
 if(!ch)return false
 if(action==='score'){
  if(s.rounds<=ch.from||s.last<ch.target||ch.won)return false
  ch.won=s.last;return true
 }
 if(!ch.won||!['donate','collect'].includes(action))return false
 s.cupDay=day;s.cupWins=(s.cupWins||0)+1;s.chit=null;s.lastCup=action
 if(action==='donate')g.reputation=clamp(g.reputation+4,-50,100)
 else{
   g.money+=95
   if(g.paymentHistory)g.paymentHistory.unshift({at:'День '+day,n:95,reason:'Кубок «Севера»',balance:g.money})
   if(g.paymentHistory?.length>50)g.paymentHistory.length=50
 }
 return true
}
function regular61(name,id){
 const g=api.g(),d=data(),friendly=(d.relations[name]?.trust||0)>0
 const near=()=>!g.drive&&globalThis.__aysuPlaces60Active?.canUse(id)
 if(!near())return
 const state=g.pub61??={rounds:0,best:0}
 const dine=name==='Дина'
 const other=dine?'Эмиль':'Дина'
 const first=!d.relations[name]
 const line=first?(dine?'Я Дина. После смены прихожу сюда потренироваться. Эмиль считает, что я заступаю за линию.':
 'Я Эмиль. Дина сегодня выбила 60, только носок её кроссовка был за красной чертой.') :
   (friendly?'Отабек, привет! ':'Опять ты? ')+(state.settled?'Спор закрыт. Как сыграл?':dine?'У мишени есть красная линия. Видишь?':'Спросишь Дину, что она думает о правилах?')
 const respond=(changes,reason,text)=>{
    if(!near())return
    opinion(name,changes,reason)
    g.social=clamp(g.social+3,0,100)
    api.toast(text,3700)
 }
 const choices=[]
 if(first)choices.push(['Познакомиться',()=>respond({trust:2,liking:2},'встретились за столиком','Знакомство · '+name)])
 if(!state.settled&&d.relations[name]&&d.relations[other]){
   choices.push(['Предложить переиграть от линии',()=>{
     if(!near()||state.settled)return
     state.settled='replay'
     respond({trust:4,respect:4},'согласились на переигровку','Дина и Эмиль договорились переиграть партию')
     opinion(other,{trust:4,respect:4},'договорились о правилах')
     g.reputation=clamp((g.reputation||0)+2,-50,100);xp(15)
   }])
   choices.push(['Поддержать собеседника',()=>{
     if(!near()||state.settled)return
     state.settled=name
     respond({trust:3,liking:3},'Отабек поддержал в споре','Доверие · '+other+' −3')
     opinion(other,{trust:-3,irritation:4},'Отабек принял другую сторону')
   }])
 }
 const ticket=state.chit
 if(dine&&state.settled&&!ticket&&state.cupDay!==g.day)
   choices.push(['Записаться на Кубок «Севера»',()=>{
     if(near()&&cup61(g,g.day,'enter'))api.toast('Дина · Набери '+state.chit.target+' за три броска и подойди к Эмилю.',5400)
   }])
 if(ticket&&!ticket.won)choices.push(['Уточнить правила турнира',()=>{
   if(near())api.toast('Одна партия · от '+ticket.target+' очков. Попытки не ограничены.',4700)
 }])
 if(ticket?.won){
   if(dine)choices.push(['Показать турнирный счёт',()=>api.toast('За призом к Эмилю. Он за соседним столиком.')])
   else for(const [action,label] of [['collect','Забрать приз · 95 ₽'],['donate','Отдать приз на ремонт сцены · +4 репутации']]){
     choices.push([label,()=>{
       if(!near()||!cup61(g,g.day,action))return
       const gift=action==='donate'
       respond({respect:4,liking:gift?4:1},'выиграл Кубок «Севера»',gift?'Эмиль · Спасибо! Закажу доски утром.':'Кубок «Севера» · +95 ₽')
       opinion('Дина',{trust:gift?4:1},gift?'помог со сценой':'выиграл кубок')
       xp(25)
     }])
   }
 }
 if(state.rounds&&!state.claimed&&state.best>=60){
   choices.push(['Показать результат · '+state.best+' очк.',()=>{
     if(!near()||state.claimed)return
     state.claimed=true
     g.bag.coffee=(g.bag.coffee||0)+1
     respond({respect:6},'выиграл спор в дартс','За меткость · кофе в рюкзаке')
   }])
 }
 if(!first)choices.push([d.intox>46?'«Ну я-то, ик… точно попаду!»':'Спросить о дартсе',()=>{
    if(!near())return
    if(d.intox>46)respond({irritation:2},'пререкались в пабе','«Отабек, давай лучше чай?»')
    else api.toast('Три броска. Набери 60 очков и возвращайся за кофе.',4300)
 }])
 choices.push(['Попрощаться',()=>{}])
 menu(name+' · паб «Север»',line,choices)
}
