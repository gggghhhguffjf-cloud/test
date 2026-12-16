// Calls don't claim movement controls or pause simulation. Replaceable toast
// with just two visible actions until the player chooses to open the conversation.
let ringing61=null
function context61(g,d){
 const room=globalThis.__aysuPlaces60Active?.roomAt(g.x,g.z)
 if(g.incident)return ['Погоня','Что за сирены? Отабек, что ты опять натворил?']
 if(api.state.race)return ['Гонка','Ты обещал просто посмотреть. Почему у тебя мотор ревёт?']
 if(g.drive&&g.activeModel===4&&g.vehicles?.[4]?.check)return ['Поломка','Опять загорелся чек? А вчера говорил, что всё починили!']
 if(d.work||room==='region-office60')return ['Мой Склад','Махмуд опять оставил тебя после смены? Ты хоть про зарплату спросил?']
 if(room==='region-pub60')return ['В пабе','У тебя на фоне опять музыка и звон бокалов. Ты с кем там?']
 if(Math.abs(g.x-16)<7&&Math.abs(g.z-34)<6)return ['Дома','Ты дома и даже минуты не нашёл, чтобы набрать меня?']
 if(g.task||g.crewMission)return ['Поручение','Ещё одна срочная доставка? А договорённость со мной не срочная?']
 if(g.follow===0||g.target==='lena'&&Math.hypot(g.x+7,g.z-18)<4)return ['Встреча','Чей голос я слышу? Ты же сказал, что один.']
 if(g.drive)return ['За рулём','Ты второй час куда-то едешь. Я сегодня дождусь звонка?']
 return ['Свободное время',dialogues[(d.calls61??d.callLog.length)%dialogues.length]]
}
function call(){
 const d=data(),g=api.g()
 if(!d.phone||activeCall||document.getElementById('life50'))return false
 const [context,line]=context61(g,d),previous=d.callLog.at(-1)
 activeCall=true
 const finish=(action,changes,bonus=0)=>{
   if(!activeCall)return
   ringing61=null;activeCall=false
   opinion('Мила',changes,action)
   d.calls61=(d.calls61??d.callLog.length)+1
   d.callLog.push({day:g.day,context,action})
   d.callLog=d.callLog.slice(-30)
   if(bonus)xp(bonus)
   persist()
 }
 const choices=[
  ['Объяснить, что занят',()=>finish('объяснил',{trust:2,irritation:-2},10)],
  ['Успокоить Милу',()=>finish('успокоил',{liking:3+d.skills.charm/10,attachment:2,irritation:-3},8)],
  ['Пошутить',()=>finish('пошутил',{liking:d.skills.eloquence>=5?4:-2,irritation:1},5)],
  ['Поспорить',()=>finish('поспорил',{respect:1,irritation:4,trust:-1})],
  ['Соврать',()=>finish('соврал',{trust:-4,irritation:2},5),d.skills.cunning<10],
  ['Пообещать перезвонить',()=>finish('перезвоню',{attachment:1})],
  ['Сбросить / игнорировать',()=>finish('сбросил',{hurt:3,irritation:4,trust:-2})],
  ['Выключить телефон',()=>{d.phone=false;finish('выключил телефон',{hurt:2,irritation:3})}]
 ]
 function open(full){
   const prompt=(previous?.action==='перезвоню'?'Ты обещал перезвонить! ':previous?.action==='сбросил'?'Не сбрасывай опять. ':'')+line
   menu('Мила · Россия',full?context+'\n'+prompt:prompt,[...(full?choices:[['Ответить',()=>open(true)],choices[6]])])
   const e=document.getElementById('life50')
   e.style.cssText+=';width:min(330px,78vw);border-radius:17px;max-height:51vh;right:12px;top:13%;padding:12px;font:14px system-ui;background:#122429ed'
   e.querySelector('h3').style.margin='0 0 5px'
   if(!full)for(const b of e.querySelectorAll('button')){
      b.style.cssText+=';display:inline-block;width:auto;margin:0 6px 0 0;padding:9px;background:'+(b.textContent==='Ответить'?'#25765b':'#753e3c')
   }
   ringing61={e,until:performance.now()+(full?40000:16000),finish}
 }
 open(false)
 return true
}
function phoneTick61(t){
 if(ringing61&&(!ringing61.e.isConnected||t>=ringing61.until)){
   const r=ringing61
   ringing61=null
   r.e.remove()
   r.finish('пропустил',{hurt:1,irritation:1})
 }
}
