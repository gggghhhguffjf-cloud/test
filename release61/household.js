// Character-owned property is kept separate from the portable inventory.
(()=>{
 const names={apple:'Яблоко',water:'Вода',coffee:'Кофе',bread:'Хлеб',cheese:'Сыр',sandwich:'Сэндвич',dinner:'Ужин',camera:'Фотоаппарат',keys:'Ключи',parcel:'Посылка',float:'Поплавок',buns:'Лепёшки',fish:'Улов'}
 const protectedItems=new Set(['keys','buns','parcel','camera'])
 function count(g,id,home){
   if(!Object.hasOwn(names,id))return 0
   const n=home?g.vault61?.[id]:id==='fish'?g.fish:g.bag?.[id]
   return Number.isSafeInteger(n)&&n>0?n:0
 }
 function set(g,id,n,home){
   if(!home&&id==='fish')g.fish=n
   else{
     const target=home?(g.vault61??={}):(g.bag??={})
     if(n===0)delete target[id]
     else target[id]=n
   }
 }
 function breadTarget(g){
   if(g.delivered)return 'lena'
   if(count(g,'buns',false))return 'rus'
   return count(g,'buns',true)?'home':'lena'
 }
 function updateBread(g){
   if(g.quest?.[0]===1&&!g.delivered&&['home','lena','rus'].includes(g.target))g.target=breadTarget(g)
 }
 // There is only one active delivery. Cancelling it also retires
 // a parcel deposited at home so the same cargo cannot be reused.
 function cancelPackage(g){
   if(!g.task)return false
   const fish=g.task.i===5&&g.task.pick&&!!(count(g,'parcel',false)||count(g,'parcel',true))
   if(g.vault61)delete g.vault61.parcel
   delete g.bag.parcel
   return !!fish
 }
 function recoverPackage(g,from){
   if(!g.task?.pick||count(g,'parcel',false))return
   if(count(g,'parcel',true))return g.target='home'
   g.task.pick=false
   return g.target=from
 }
 function transfer(g,id,fromHome){
   const stock=count(g,id,fromHome),to=count(g,id,!fromHome)
   if(!stock||to>=Number.MAX_SAFE_INTEGER)return false
   set(g,id,stock-1,fromHome);set(g,id,to+1,!fromHome)
   if(id==='buns')updateBread(g)
   return true
 }
 function arrest(g){
   const receipt={day:g.day,forfeit:{},returned:{}}
   for(const id of Object.keys(names)){
     const n=count(g,id,false)
     if(!n)continue
     if(protectedItems.has(id)){
       set(g,id,count(g,id,true)+n,true)
       receipt.returned[id]=n
     }else receipt.forfeit[id]=n
     set(g,id,0,false)
   }
   delete g.passenger61;delete g.stopRequest61
   updateBread(g)
   g.lastArrest61=receipt
   g.arrests61=(g.arrests61||0)+1
   return receipt
 }
 function vault(g,menu,near){
   if(!near())return
   const choices=[]
   for(const id of Object.keys(names))for(const atHome of [false,true]){
     const n=count(g,id,atHome)
     if(n)choices.push([(atHome?'Взять':'Оставить')+' · '+names[id]+' × '+n,()=>{
       if(!near())return
       transfer(g,id,atHome);vault(g,menu,near)
     }])
   }
   choices.push(['Закрыть',()=>{}])
   menu('Домашний сейф','За одно нажатие перемещается один предмет. Здесь же можно забрать вещи для поручений после ареста.',choices)
 }
 const fittings={lamp:['Настольная лампа',95],shelf:['Полка с книгами',180],espresso:['Кофемашина',265]}
 function furnish(g,key,near){
   if(!near('home-pc')||!Object.hasOwn(fittings,key)||g.fittings61?.[key])return false
   const price=fittings[key][1]
   if(!Number.isFinite(g.money)||g.money<price)return false
   g.money-=price
   g.fittings61??={}
   g.fittings61[key]=true
   if(key==='lamp')g.fittings61.on=true
   return true
 }
 function desktop(g,menu,near,news,notify,save,refresh){
   if(!near('home-pc'))return
   const rows=[['Городские новости',news]]
   for(const [key,[label,price]] of Object.entries(fittings)){
      const paid=!!g.fittings61?.[key]
      rows.push([label+(paid?' · установлено':' · '+price+' ₽'),()=>{
         if(!furnish(g,key,near))return
         save();refresh()
         notify(label+' · доставлено домой')
         desktop(g,menu,near,news,notify,save,refresh)
      },paid||g.money<price])
   }
   rows.push(['Сохранить игру',()=>{if(near('home-pc')){save();notify('Игра сохранена')}}],['Закрыть',()=>{}])
   menu('Домашний компьютер','На счёте '+g.money+' ₽. Лампа ставится на стол, полка в спальне, кофемашина на кухне.',rows)
 }
 function use(g,id,near,notify,xp){
   if(!near('home-'+id))return false
   const f=g.fittings61??={}
   if(id!=='wash'&&!(Object.hasOwn(fittings,id)&&f[id]))return false
   if(id==='lamp'){
     f.on=!f.on
     notify(f.on?'Лампа включена':'Лампа выключена')
     return true
   }
   if(f[id+'Day']===g.day){notify('На сегодня хватит. Возвращайся завтра.');return false}
   f[id+'Day']=g.day
   if(id==='wash'){
     g.mood=Math.min(100,g.mood+6);g.energy=Math.min(100,g.energy+4)
     notify('Умылся прохладной водой. Настроение +6, силы +4')
   }else if(id==='espresso'){
     g.energy=Math.min(100,g.energy+18)
     notify('Свежий эспрессо. Силы +18')
   }else if(id==='shelf'){
     g.mood=Math.min(100,g.mood+8)
     const pages=['Раньше причал уходил далеко в озеро. В отлив до сих пор видны старые сваи.',
      'Из воспоминаний диспетчера. Последний рейс всегда ждал смену с завода.',
      'На полях чьей-то рукой приписано «Летом обязательно вернись на северный берег».']
     notify(pages[(g.day-1)%pages.length]+' · +12 опыта',6500)
     xp(12)
   }
   return true
 }
 const chilled=['water','apple','bread','cheese','sandwich','dinner']
 function supplies(g,k,stored=false){
   if(!chilled.includes(k))return 0
   const v=stored?g.fridge61?.[k]:g.bag?.[k]
   return Number.isSafeInteger(v)&&v>0?v:0
 }
 function filled(g){return chilled.reduce((n,k)=>n+supplies(g,k,true),0)}
 function chill(g,k,take,near){
   if(!near()||!supplies(g,k,take)||(!take&&filled(g)>=12)||supplies(g,k,!take)>=Number.MAX_SAFE_INTEGER)return false
   const bag=g.bag??={},fridge=g.fridge61??={}
   if(take){fridge[k]--;bag[k]=supplies(g,k)+1}
   else{bag[k]--;fridge[k]=supplies(g,k,true)+1}
   return true
 }
 const recipes=[
   ['Съесть яблоко',['apple'],20,0,3],
   ['Выпить воду',['water'],0,8,0],
   ['Яблочный фреш · яблоко и вода',['apple','water'],22,18,8],
   ['Сэндвич с сыром · хлеб и сыр',['bread','cheese'],0,0,0,'sandwich'],
   ['Сытный ужин · рыба на гриле и хлеб',['dinner','bread'],86,20,16]
 ]
 function cook(g,i,near,apply){
   const recipe=recipes[i]
   if(!Number.isInteger(i)||!recipe||!near())return false
   const [,items,food,energy,mood,pack]=recipe
   if(items.some(k=>!supplies(g,k)&&!supplies(g,k,true))||pack&&supplies(g,pack)>=Number.MAX_SAFE_INTEGER)return false
   if(!apply)return true
   for(const k of items)(supplies(g,k,true)?g.fridge61:g.bag)[k]--
   if(pack){g.bag??={};g.bag[pack]=supplies(g,pack)+1}
   else for(const [key,add] of [['food',food],['energy',energy],['mood',mood]])g[key]=Math.min(100,(g[key]||0)+add)
   g.prepared61=(g.prepared61||0)+1
   return true
 }
 function kitchen(g,menu,near,notify){
   if(!near())return
   const status=()=> 'В холодильнике · '+filled(g)+'/12'
   function stock(){
     if(!near())return
     const buttons=[]
     for(const k of chilled){
       if(supplies(g,k))buttons.push(['Положить · '+names[k]+' × '+supplies(g,k),()=>{if(chill(g,k,false,near))stock()},filled(g)>=12])
       if(supplies(g,k,true))buttons.push(['Забрать · '+names[k]+' × '+supplies(g,k,true),()=>{if(chill(g,k,true,near))stock()}])
     }
     menu('Запасы',status(),[...buttons,['К рецептам',()=>kitchen(g,menu,near,notify)],['Закрыть',()=>{}]])
   }
   menu('Холодильник',status()+'\nСначала используются запасы из холодильника, затем из рюкзака.',[
     ['Переложить продукты',stock],
     ...recipes.map(([label,,food,energy,mood,pack],i)=>[label,()=>{
        if(cook(g,i,near,true))notify(pack?'Сэндвич в рюкзаке':label.split(' · ')[0]+' · Сытость '+Math.round(g.food)+' · Энергия '+Math.round(g.energy))
     },!cook(g,i,near,false)]),
     ['Закрыть',()=>{}]])
 }
 // The renderer retains a reference to g across starts and retries. Replacing
 // only the values in initial() would retain optional fields of another slot.
 function replaceSlot(g,fresh,slot){
   const snapshot={...fresh,...slot}
   for(const key of Object.keys(g))if(!Object.hasOwn(snapshot,key))delete g[key]
   for(const key of Object.keys(snapshot))
     if(key!=='__proto__'&&key!=='constructor'&&key!=='prototype')g[key]=snapshot[key]
   return g
 }
 function restoreBread(g){
   if(g.quest?.[0]!==1||g.delivered)return
   if(!count(g,'buns',true)&&!count(g,'buns',false))g.bag.buns=1
   updateBread(g)
 }
 const api={replaceSlot,restoreBread,chill,cook,filled,kitchen,names,count,cancelPackage,recoverPackage,breadTarget,transfer,arrest,vault,furnish,desktop,use}
 globalThis.__aysuHome61=api
 if(typeof module!=='undefined')module.exports=api
})();
