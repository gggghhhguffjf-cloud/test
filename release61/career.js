// Optional work contract: the original walk-in shift remains available.
function careerModule({data,menu,game,opinion,xp,persist,near,notify,lines}){
 const policies=['Гибкая смена','График с 09:00','График с 14:00']
 function record(){
   const d=data()
   d.career61??={schedule:0,next:0,since:0,leave:0,worked:0,paid:-1,history:[],reviews:0,stage:0}
   const c=d.career61,g=game()
   if(c.since&&g.day>=c.since){c.schedule=c.next;c.since=0}
   return c
 }
 function entry(title,amount){
   const c=record()
   c.history.unshift({day:game().day,title,amount})
   if(c.history.length>15)c.history.length=15
 }
 function act(at,fn){
   return ()=>{if(near(at)){fn();persist()}else notify('Вернись к рабочему месту')}
 }
 const atBoard=fn=>act('office-calendar',fn)
 function calendar(){
   if(!near('office-calendar'))return
   const c=record(),d=data(),g=game(),tomorrow=g.day+1
   const plan=c.since?'Завтра · '+policies[c.next]:'График остаётся в силе'
   const subtitle=['Сегодня · '+(g.day===c.leave?'Оплачиваемый отпуск':policies[c.schedule]),
     c.leave===tomorrow?'Завтра оплачиваемый отпуск':plan,
     'За приход в первые 30 минут смены +35 ₽. При опоздании удерживается до 30 ₽. После трёх смен доступен один день отпуска.',
     'Смен до отпуска · '+Math.max(0,3-c.worked),...c.history.slice(0,3).map(e=>'День '+e.day+' · '+e.title+' '+(e.amount>0?'+':'')+e.amount+' ₽')].join('\n')
   const choices=policies.map((p,i)=>[p+' со следующего дня',atBoard(()=>{c.next=i;c.since=tomorrow;calendar()})])
   choices.push(['Оплачиваемый отпуск завтра',atBoard(()=>{
     if(c.worked<3||c.leave===tomorrow)return
     c.leave=tomorrow;c.worked-=3
     // Vacation pay is issued on booking and never again on opening the calendar.
     g.money+=120;entry('Отпускные за день '+tomorrow,120);calendar()
   }),c.worked<3||c.leave===tomorrow])
   choices.push(['Закрыть',()=>{}])
   menu('График отдела',subtitle,choices)
 }
 function canStart(){
   const g=game(),d=data(),c=record(),start=[0,540,840][c.schedule]
   if(c.leave===g.day){notify('У тебя отпуск. Отпусти и таблицы на один день.');return false}
   if(start&&g.time<start&&d.work?.day!==g.day){
     notify('Начало смены · '+(start===540?'09:00':'14:00'))
     return false
   }
   return true
 }
 function clockIn(){
   const c=record(),g=game()
   if(c.arrivalDay!==g.day){
     c.arrivalDay=g.day
     const t=[0,540,840][c.schedule]
     c.late=t?Math.max(0,Math.floor(g.time)-t-30):0
   }
 }
 function payroll(pay,score){
   const g=game(),c=record(),d=data()
   if(c.paid===g.day)return 0
   const bonus=c.schedule?(c.late?-Math.min(30,5*Math.ceil(c.late/15)):35):0
   const performance=score===3&&c.schedule?20:0
   c.worked++;c.paid=g.day
   if(c.late)d.workRep=Math.max(-100,d.workRep-1)
   const total=Math.max(0,pay+bonus+performance)
   entry('Смена'+(bonus<0?' · опоздание '+c.late+' мин':bonus>0?' · премия':'')+(performance?' · без ошибок':''),total)
   return total
 }
 function summary(){
   const c=record()
   return c.history[0]?.title||'Смена'
 }
 function boss(){
   if(!near('office-boss')){notify('Махмуд у себя в кабинете.');return}
   const c=record(),d=data(),g=game()
   opinion('Махмуд',{irritation:2,respect:d.skills.eloquence>=7?1:0},'просил прибавку')
   const r=d.relations.Махмуд||{}
   const line=lines[c.reviews++%lines.length],at=fn=>act('office-boss',fn)
   const close=['Закрыть',()=>{}]
   if(c.stage===0){
     menu('Махмуд',line+'\nХочешь прибавку? Разберись с возвратом «Севера». Клиентка ждёт у окна, рядом с входом.',[
       ['Взять дело «Чужая накладная»',at(()=>{c.stage=1;entry('Начато дело о возврате',0);notify('Поговори с Зариной у окна.')})],close])
   }else if(c.stage===1||c.stage===2){
     menu('Махмуд',c.stage===1?'Зарина ждёт. Сначала выслушай её.':'Копии лежат у принтера. Принеси сверку.',[close])
   }else if(c.stage===3){
     function argue(kind){
       if(c.stage!==3)return
       const score=d.workRep+d.skills.eloquence+d.skills.cunning+(r.trust||0)+(c.fair?4:-4)+(c.proof?5:-5)
       const payout=kind==='evidence'&&score>=22&&c.proof?110:kind==='team'&&c.fair?60:0
       const impact=payout?2:-2
       g.money+=payout;c.stage=4;c.outcome=kind;c.score=score
       d.workRep=Math.max(-100,Math.min(100,d.workRep+impact))
       opinion('Махмуд',{respect:impact,trust:c.proof?2:-2},'разбор возврата')
       opinion('Зарина',{trust:c.fair&&c.proof?4:-2},'решение по накладной')
       entry('Закрыт возврат · разовая премия',payout);xp(payout?55:25)
       menu('Махмуд',payout?'Оклад не трогаем. Бухгалтерия проведёт разовую премию '+payout+' ₽. И забери ещё один отчёт.':'Дело закрыто. Ты не убедил меня менять оклад. Попробуй сначала поднять репутацию отдела.',[close])
     }
     menu('Махмуд','Нашёл, откуда взялись две лишние коробки?\nРабочая репутация '+d.workRep+' · Хитрость '+d.skills.cunning+' · Красноречие '+d.skills.eloquence,[
        ['Показать сверку и потребовать премию',at(()=>argue('evidence'))],
        ['Попросить поощрить всю смену',at(()=>argue('team'))],
        ['Снять претензию',at(()=>argue('drop'))],close])
   }else menu('Махмуд',line+'\nВозврат «Севера» закрыт. Повторно оплачивать его не буду.',[close])
   persist()
 }
 function client(){
   if(!near('office-client'))return
   const c=record()
   function answer(value){
      if(c.stage!==1)return
      c.fair=value;c.stage=2
      opinion('Зарина',{trust:value?3:-2},'возврат')
      notify('Сверь копии у принтера рядом с документами.')
   }
   const at=fn=>act('office-client',fn)
   const text=c.stage===0?'Я жду решения Махмуда по моей заявке.':c.stage===1?'В счёте 48 коробок, но приехало 46. С меня требуют оплату за все 48.':c.stage===4?'Махмуд передал решение. Спасибо, что выслушал.':'Посмотри вторую копию накладной у принтера.'
   menu('Зарина · кафе «Север»',text,[...(c.stage===1?[
     ['Приостановить оплату до сверки',at(()=>answer(true))],
     ['Сначала оплатите весь счёт',at(()=>answer(false))]]:[]),['Закрыть',()=>{}]])
 }
 function printer(){
   if(!near('office-printer'))return
   const c=record()
   function compare(value){
     if(c.stage!==2)return
     c.stage=3;c.proof=value
     notify('С результатом сверки подойди к Махмуду.')
   }
   const at=fn=>act('office-printer',fn)
   menu('Архив отгрузки',c.stage===2?'Ведомость №41 · 30 коробок. №42 · 16. Две коробки из №43 ушли по другому адресу.':'В очереди нет документов.',[...(c.stage===2?[
     ['Выделить №43 и исправить счёт на 46',at(()=>compare(true))],
     ['Оставить в счёте все 48',at(()=>compare(false))]]:[]),['Закрыть',()=>{}]])
 }
 return {record,calendar,canStart,clockIn,payroll,summary,boss,client,printer}
}
