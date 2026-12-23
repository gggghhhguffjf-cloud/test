// The permanent record is derived from gameplay. Repeatable jobs count once.
globalThis.Lights05=(()=>{
 const halls=[
   {id:'gallery05',name:'Галерея «Причал»',sym:'Camera',x:23,z:215,door:206},
   {id:'studio05',name:'Музыкальный зал «Эхо»',sym:'Music2',x:55,z:215,door:206}
 ]
 const get=g=>g.lights05??={}
 const labels=['Первый шаг','Лепёшки для Руслана','Уха на пирсе','Тест-драйв','Праздник у озера',
 'Почтальон','Обед на берегу','Фрукты для кафе','Пикник в сквере','Открытка из Айсу','Свежая рыба',
 'Ночные метки','Огни на воде','Чистый круг','Долг за старт','Последний паром','Северный парк','Кубок «Севера»',
 'Заказ клиента','Накладная','Совещание','Чужая накладная','Разобранный закат','Звон над водой','Открытие выставки']
 const sections={0:'Свой берег',5:'Шесть доставок',11:'Две команды',15:'Истории горожан',18:'Мой Склад',22:'Огни Айсу'}
 const people=['lena','tim','rus']
 function checks(g){
   const s=get(g),d=g.life60||{},work=d.shifts>0?3:Math.max(s.work||0,d.work?.index||0)
   return [g.met?.[0],...[0,1,2].map(i=>g.quest?.[i]===2),g.festival,
     ...Array.from({length:6},(_,i)=>Number(g.done?.[i])>0),
     ...[0,1].flatMap(i=>[g.crews?.[i]>=1,g.crews?.[i]>=2]),
     ['public','family'].includes(g.archiveEnd),g.northWalks>0,g.pub61?.cupWins>0,
     work>=1,work>=2,work>=3,d.career61?.stage===4,
     s.picture,s.song,s.ending].map(Boolean)
 }
 function progress(g){
   const done=checks(g),count=done.filter(Boolean).length
   return {done,count,total:labels.length,percent:Math.floor(count*100/labels.length),next:done.indexOf(false)}
 }
 function ready(g,i){
   return [g.delivered,g.fish>0,g.km-g.startKm>=.25][i]===true
 }
 function next(g,i){
   if(g.quest?.[i]!==1||ready(g,i))return people[i]
   return i===0?__aysuHome61.breadTarget(g):i===1?'fish':'car'
 }
 function clue(g,n){
   const d=g.life60||{},s=get(g)
   if(n===0)return ['lena','Зайди к Лейле в кафе и представься.']
   if(n<4){
     const i=n-1
     return [next(g,i),g.quest[i]===1?(ready(g,i)?'Вернись за наградой.':['Доставь лепёшки. Потерянный заказ можно восстановить у Лейлы.','На пирсе дождись поклёвки и подсеки в зелёной зоне.','За рулём осталось '+Math.ceil(250-1000*(g.km-g.startKm))+' м.'][i]):'Поговори лично и прими просьбу.']
   }
   if(n===4)return ['lena','После трёх просьб встреться с Лейлой и проведи вечер вместе.']
   if(n<11)return ['jobs',g.task?'Заверши активную доставку или верни её на доску.':'Возьми заказ на доске поручений. Сначала заработай камеру у почтальона.']
   if(n<15)return [n<13?'tide':'arc','Обе развязки засчитываются. Доведи текущую встречу до выдачи награды.']
   if(n===15)return ['clues','Найди три свидетельства, затем реши судьбу альбома.']
   if(n===16)return ['northPark','Начни прогулку в парке. Пройди пешком через пять отметок.']
   if(n===17)return ['region-pub60',g.pub61?.chit?.won?'Забери приз у Эмиля или отдай его на ремонт сцены.':'В пабе познакомься с Диной и Эмилем. Запишись у Дины и выиграй партию в дартс.']
   if(n<21)return ['region-office60','В офисе пройди смену за один день. По порядку нужны компьютер, стеллаж и переговорный стол.']
   if(n===21)return ['region-office60',['Обсуди возврат с Махмудом.','Расспроси Зарину.','Сверь документы у принтера.','Доложи Махмуду о расхождениях.'][d.career61?.stage||0]]
   if(n===22)return ['gallery05','В галерее восстанови панораму, поворачивая три фрагмента у стены.']
   if(n===23)return ['studio05','В зале «Эхо» сыграй мелодию на напольных колоколах.']
   return ['gallery05',s.ending?'Выставка открыта. В залах можно играть снова.':'Собери все истории и включи проектор у входа в галерею.']
 }
 return {get,halls,labels,sections,checks,progress,clue,ready,next}
})()
if(typeof module!=='undefined')module.exports=Lights05
Lights05.book=function(g,button,full){
  const {count,total,done,percent,next}=this.progress(g)
  const intro='<div class="lightBook"><strong>Огни Айсу</strong><b>'+percent+'%</b><div class="lightTrack"><i style="width:'+percent+'%"></i></div><small>'+count+' из '+total+' · '+(next<0?'Выставка открыта':'Дальше — '+this.labels[next])+'</small></div>'
  if(!full)return intro+button('book05','Открыть журнал заданий','BookOpen')
  const summary=next<0?'Первое лето Отабека осталось на стенах галереи «Причал». '+(this.get(g).ending==='city'?'На открытие пришёл весь город.':'Первый показ прошёл в кругу друзей.'):
    'В галерее «Причал» у Северного парка собирают выставку о первом лете Отабека в Айсу. Любая развязка засчитывается. Случайные встречи и повторные заказы — по желанию.'
  let s=intro+'<p>'+summary+'</p>'
  for(let i=0;i<this.labels.length;i++){
    if(this.sections[i])s+='<h3>'+this.sections[i]+'</h3>'
    const name=this.labels[i]
    if(done[i])s+='<div class="line" style="color:#97d5ad">✓ '+name+'</div>'
    else {
      const [key,hint]=this.clue(g,i)
      const action=key==='jobs'?'rp:jobs':key==='clues'?'local:clues':'target:'+key
      s+=button(action,name+'<small>'+hint+'</small>',key==='jobs'?'ClipboardList':'MapPin')
    }
  }
  return s+button('journal','Вернуться в дневник','BookOpen')
}
// Only an explicitly tracked resident can take precedence over a door or a vehicle.
Lights05.primary=function(g,options){
  return options.find(p=>!p.resident||g.follow===p.index||p.who!==undefined)
}
Lights05.calls=g=>g.lights05?.calls===true
Lights05.panels=function(g){
 const s=this.get(g)
 if(!Array.isArray(s.turns)||s.turns.length!==3||s.turns.some(k=>!Number.isInteger(k)||k<0||k>3))
    s.turns=s.picture?[0,0,0]:[1,3,2]
 return s.turns
}
Lights05.rotate=function(g,i){
 const a=this.panels(g)
 if(i===-1){
   if(!a.some(Boolean))a.splice(0,3,3,2,1)
   return false
 }
 if(!Number.isInteger(i)||i<0||i>2||!a.some(Boolean))return false
 a[i]=(a[i]+1)%4
 return !a.some(Boolean)
}
Lights05.scores=[[0,2,1,3],[3,2,0,1,2],[1,0,2,1,3,0]]
Lights05.tune=function(g){
 const s=this.get(g)
 return this.scores[(s.encores||0)%this.scores.length]
}
Lights05.ring=function(g,i){
 const s=this.get(g),notes=this.tune(g)
 if(!Number.isInteger(i)||i<0||i>3)return false
 const n=s.note||0
 s.note=notes[n]===i?n+1:i===notes[0]?1:0
 if(s.note===notes.length){
    s.note=0;s.encores=(s.encores||0)+1;return true
 }
 return false
}
Lights05.opening=function(g,choice){
 const s=this.get(g)
 if(!['friends','city'].includes(choice)||s.ending||!this.checks(g).slice(0,-1).every(Boolean))return false
 s.ending=choice;s.openedDay=g.day
 g.rel=g.rel.map(n=>Math.min(100,n+(choice==='friends'?12:5)))
 g.reputation=Math.min(100,g.reputation+(choice==='city'?12:5))
 g.social=Math.min(100,g.social+40);g.mood=Math.min(100,g.mood+30)
 g.log.unshift('День '+g.day+' · Открытие «Огней Айсу» · '+(choice==='city'?'весь город':'вечер с друзьями'))
 g.log.length=Math.min(g.log.length,15)
 return true
}
Lights05.epilogue=function(g){
 return [
    this.get(g).ending==='city'?'Двери открыты для всего города. В книге гостей уже тесно от новых имён.':'За столом смеются Лейла, Тимур и Руслан. Ты первым произносишь тост.',
    g.archiveEnd==='public'?'В центре выставки — история последнего парома. На фото капитана узнал бывший матрос.':'Семья капитана прислала открытку. Альбом остался дома, как ты и обещал.',
    g.pub61?.lastCup==='donate'?'На восстановленной сцене Эмиль играет твою мелодию.':'Дина привезла кубок из паба. Теперь он стоит у входа.',
    'Когда ты приехал в Айсу, трудно было даже поздороваться. Сегодня люди пришли по твоему приглашению.'
 ].join('\n\n')
}
