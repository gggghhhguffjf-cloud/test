(()=>{'use strict';
const defs={
 cunning:['Хитрость',10,'Дополнительные варианты переговоров и обмана'],
 strength:['Сила',1,'Физическая нагрузка и перенос груза'],
 charm:['Обаяние',3,'Симпатия и знакомства'],
 intelligence:['Интеллект',7,'Рабочие задачи и документы'],
 endurance:['Выносливость',4,'Работа и расход энергии'],
 agility:['Ловкость',5,'Управление телом'],
 driving:['Вождение',6,'Контроль автомобиля'],
 luck:['Удача',2,'Вероятность удачного исхода'],
 eloquence:['Красноречие',4,'Переговоры и урегулирование споров'],
 composure:['Самоконтроль',3,'Реакция на провокации'],
 resilience:['Стрессоустойчивость',2,'Потеря настроения при конфликтах'],
 enterprise:['Предприимчивость',5,'Премии и заработок']};
const dimensions=['trust','respect','liking','irritation','attachment','hurt'];
const dimensionLabels=['Доверие','Уважение','Симпатия','Раздражение','Привязанность','Обиженность'];
const people=['Мила','Махмуд','Руслан','Мадина'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let api, nextCall=0, lastTick=0, activeCall=false, diag=false, frames=[], prevFrame=0, diagAt=0, overlay=null;
const defaults=()=>Object.fromEntries(Object.entries(defs).map(([k,v])=>[k,v[1]]));
function data(){const g=api.g();if(g.life60?.schema===1)return g.life60;
 const old=g.life50||{},skills=defaults();
 for(const k of Object.keys(defs))if(Number.isFinite(old.skills?.[k]))skills[k]=clamp(Math.max(defs[k][1],old.skills[k]),1,49);
 const points=Math.max(0,Math.floor((old.level||g.level||1)-1));
 const score=Math.max(0,((old.level||1)-1)*100+(old.xp||0),((g.level||1)-1)*100+(g.xp||0));
 const relations={};for(const name of people){const n=clamp(Number(old.relations?.[name])||0,-100,100);relations[name]={trust:n,respect:n,liking:n,irritation:Math.max(0,-n),attachment:0,hurt:Math.max(0,-n),memory:[]}}
 g.life60={schema:1,skills,points,level:1+Math.floor(score/100),xp:score%100,relations,shifts:old.shifts||0,shiftDay:old.shiftDay||0,workRep:0,beers:old.beers||0,completed:old.conflict?{'guitar':true}:{},phone:true,callLog:[],discovered:{},events:0,intox:0,work:null};
 sync(g.life60);return g.life60;
}
function sync(d){const g=api.g();g.level=d.level;g.xp=d.xp;}
function persist(){api.save?.()}
function xp(n){if(!Number.isFinite(n)||n<=0)return;const d=data();d.xp+=Math.floor(n);while(d.xp>=100){d.xp-=100;d.level++;d.points+=2;}sync(d);persist()}
function allocate(k){const d=data();if(!(k in defs)||d.points<1||d.skills[k]>=49)return false;d.skills[k]++;d.points--;persist();return true}
function opinion(name,changes,reason){const d=data();const r=d.relations[name]??={trust:0,respect:0,liking:0,irritation:0,attachment:0,hurt:0,memory:[]};for(const k of dimensions)r[k]=clamp(r[k]+(changes[k]||0),-100,100);r.memory.push({day:api.g().day,reason});r.memory=r.memory.slice(-25);return r}
function menu(title,subtitle,choices){document.getElementById('life50')?.remove();const e=document.createElement('section');e.id='life50';e.setAttribute('role','dialog');e.setAttribute('aria-label',title);e.style.cssText='position:fixed;z-index:9999;right:18px;top:10%;width:min(410px,90vw);max-height:80vh;overflow:auto;padding:20px;background:#121c24f5;color:white;border:1px solid #60717c;border-radius:10px;font:15px Arial;box-shadow:0 12px 36px #0008';const h=document.createElement('h3');h.textContent=title;e.append(h);if(subtitle){const p=document.createElement('p');p.textContent=subtitle;p.style.whiteSpace='pre-line';e.append(p)}
 for(const [label,fn,disabled] of choices){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.style.cssText='display:block;width:100%;margin:8px 0;padding:10px;text-align:left;background:#293944;color:white;border:0;border-radius:4px';b.onclick=()=>{e.remove();fn();persist()};e.append(b)}
 document.body.append(e);
}
function profile(){const d=data();menu('Отабек · уровень '+d.level,'Опыт '+d.xp+'/100 · свободные очки: '+d.points,[...Object.entries(defs).map(([k,[label,,desc]])=>[label+' '+d.skills[k]+'/49 — '+desc+(d.points?' (+1)':''),()=>{allocate(k);profile()},!d.points||d.skills[k]>=49]),['Отношения',relations],['Закрыть',()=>{}]])}
function relations(){const d=data();menu('Отношения','Репутация города: '+api.g().reputation+' · рабочая: '+d.workRep,[...Object.keys(d.relations).map(name=>[name,()=>{const r=d.relations[name];menu(name,dimensions.map((k,i)=>dimensionLabels[i]+': '+r[k]).join('\n')+'\nПоследнее: '+(r.memory.at(-1)?.reason||'Пока ничего'),[['Назад',relations]])}]),['Назад',profile]])}
const dialogues=[
 'Ты почему мне уже три часа не отвечаешь?','У тебя на всё время есть, кроме меня!','Я прекрасно слышу, что ты не дома. Где ты?','Ты опять купил ерунду вместо того, чтобы накопить?','Мне всё равно, что ты занят. Мы должны поговорить.','Я звонила вчера. Ты вообще помнишь, что обещал?','Кто там смеётся на заднем плане?','У тебя машина опять сломалась? Конечно, я не удивлена.','Ты опять у Махмуда на работе? Он тебе хоть платит?','Как насчёт того, чтобы самому мне позвонить хотя бы раз?'];
function call(){const d=data(),g=api.g();if(!d.phone||activeCall)return false;activeCall=true;
 const idx=d.callLog.length%dialogues.length, previous=d.callLog.at(-1);const context=g.incident?'Погоня':g.drive?'За рулём':d.work?'Работа':'Свободное время';
 const finish=(action,changes,bonus=0)=>{activeCall=false;opinion('Мила',changes,action);d.callLog.push({day:g.day,context,action});d.callLog=d.callLog.slice(-30);if(bonus)xp(bonus);persist()};
 menu('Мила · Россия',context+'\n'+(previous?.action==='перезвоню'?'Ты обещал перезвонить! ':'')+dialogues[idx],[
 ['Объяснить, что занят',()=>finish('объяснил',{trust:2,irritation:-2},10)],
 ['Успокоить Милу',()=>finish('успокоил',{liking:3+d.skills.charm/10,attachment:2,irritation:-3},8)],
 ['Пошутить',()=>finish('пошутил',{liking:d.skills.eloquence>=5?4:-2,irritation:1},5)],
 ['Соврать',()=>finish('соврал',{trust:-4,irritation:2},5),d.skills.cunning<10],
 ['Пообещать перезвонить',()=>finish('перезвоню',{attachment:1})],
 ['Сбросить / игнорировать',()=>finish('сбросил',{hurt:3,irritation:4,trust:-2})],
 ['Выключить телефон',()=>{d.phone=false;finish('выключил телефон',{hurt:2,irritation:3})}]
 ]);return true}
const events=[
 ['guitar','Руслан','Мадина','Руслан потратил деньги на новую гитару.','Продать старую гитару и оставить деньги на продукты','Поддержать Руслана','Поддержать Мадину'],
 ['rent','Саид','Лейла','Соседи спорят о плате за общую воду.','Разделить счёт по расходу','Поддержать Саида','Поддержать Лейлу'],
 ['dog','Антон','Ирина','Собака пробежала по клумбе.','Предложить восстановить цветы','Поддержать хозяина','Поддержать садовницу'],
 ['parcel','Курьер','Покупатель','Посылку оставили у чужой двери.','Найти номер квартиры и вернуть посылку','Поддержать курьера','Поддержать покупателя'],
 ['queue','Надя','Олег','Кто-то занял очередь за друга.','Предложить живую очередь','Поддержать Надю','Поддержать Олега'],
 ['parking','Тимур','Сарик','Машина заняла два места.','Попросить переставить машину','Поддержать Тимура','Поддержать Сарика'],
 ['flowers','Зоя','Вика','Покупательнице не нравится цена букета.','Подобрать бюджетный букет','Поддержать продавца','Поддержать покупателя'],
 ['noise','Дима','Ангелина','Музыка ночью мешает соседям.','Договориться о тихих часах','Поддержать Диму','Поддержать Ангелину'],
 ['phone','Никита','Фарход','Одолженный телефон вернули с трещиной.','Договориться о ремонте','Поддержать Никиту','Поддержать Фархода'],
 ['bike','Ильмира','Саша','Велосипед оставили у входа в дом.','Найти парковку рядом','Поддержать Ильмиру','Поддержать Сашу'],
 ['bus','Пассажир','Водитель','Автобус приехал раньше расписания.','Предложить уточнить график','Поддержать пассажира','Поддержать водителя'],
 ['coffee','Бариста','Клиент','В заказе перепутали напитки.','Заменить напиток без скандала','Поддержать бариста','Поддержать клиента'],
 ['bench','Пенсионер','Студент','На скамейке разложили пакеты.','Освободить половину скамейки','Поддержать пенсионера','Поддержать студента'],
 ['market','Торговец','Покупатель','Вес товара вызывает сомнения.','Проверить вес на других весах','Поддержать торговца','Поддержать покупателя'],
 ['window','Сосед','Дворник','Вода с балкона попала на дорожку.','Предложить переставить горшок','Поддержать соседа','Поддержать дворника'],
 ['ball','Тренер','Житель','Мяч постоянно летит во двор.','Перенести игру на площадку','Поддержать тренера','Поддержать жителя'],
 ['taxi','Таксист','Турист','Не сошлись на цене поездки.','Проверить заранее согласованный тариф','Поддержать таксиста','Поддержать туриста'],
 ['repair','Механик','Владелец','Ремонт закончился позже срока.','Уточнить сроки и смету','Поддержать механика','Поддержать владельца'],
 ['umbrella','Мадина','Ирина','Зонт случайно унесли из кафе.','Найти владельца и обменять зонты','Поддержать Мадину','Поддержать Ирину'],
 ['grocery','Олег','Зоя','Кто-то забыл оплатить пакет.','Спокойно проверить чек','Поддержать Олега','Поддержать Зою'],
 ['shift','Махмуд','Фарход','Коллеге неожиданно добавили смену.','Предложить обмен сменами','Поддержать начальника','Поддержать коллегу'],
 ['pigeon','Садовник','Пенсионерка','Голубей кормят возле клумбы.','Найти подходящую площадку','Поддержать садовника','Поддержать пенсионерку'],
 ['photo','Турист','Музыкант','Турист снял выступление без спроса.','Уточнить разрешение на публикацию','Поддержать туриста','Поддержать музыканта'],
 ['tools','Рабочий','Сарик','Одолженный инструмент не вернули.','Договориться о сроке возврата','Поддержать рабочего','Поддержать Сарика'],
 ['delivery','Курьер','Махмуд','Поставка опоздала на склад.','Проверить накладную и причину','Поддержать курьера','Поддержать Махмуда'],
 ['cat','Лейла','Вика','Кот забрался в общий подвал.','Вместе выпустить кота','Поддержать Лейлу','Поддержать Вику'],
 ['laundry','Ирина','Надя','Чужое бельё заняло сушилку.','Согласовать время сушки','Поддержать Ирину','Поддержать Надю'],
 ['chess','Саид','Антон','Спор о правилах шахмат.','Проверить правило и продолжить','Поддержать Саида','Поддержать Антона'],
 ['ticket','Дима','Руслан','На концерт купили два одинаковых билета.','Обратиться к организатору','Поддержать Диму','Поддержать Руслана'],
 ['gift','Мадина','Руслан','Подарок оказался совершенно не тем.','Обсудить обмен без обид','Поддержать Мадину','Поддержать Руслана']
];
const hubs=[[22,67],[28,268],[28,412],[28,556],[28,700],[28,844],[28,988]];
function nearbyEvent(){const d=data(),g=api.g();const hub=hubs.findIndex(([x,z])=>Math.hypot(g.x-x,g.z-z)<12);if(hub<0||g.drive)return null;return events.find((e,i)=>i%hubs.length===hub&&!d.completed[e[0]])||null}
function resolveEvent(id,choice){const d=data(),g=api.g(),e=events.find(x=>x[0]===id);if(!e||d.completed[id]||nearbyEvent()?.[0]!==id||!globalThis.__aysuPlaces60Active?.canTalkEvent())return false;
 if(choice==='leave')return true;
 const [,a,b]=e;d.completed[id]=true;d.events++;
 if(choice==='mediate'){opinion(a,{trust:3,respect:4},id);opinion(b,{trust:4,liking:3},id);g.reputation=clamp((g.reputation||0)+1,-100,100);xp(50+d.skills.eloquence)}
 else {const first=choice==='first';opinion(first?a:b,{liking:5,trust:2},id);opinion(first?b:a,{hurt:5,irritation:4,trust:-3},id);xp(30)}
 persist();return true}
function conflict(){const e=nearbyEvent();if(!e||!globalThis.__aysuPlaces60Active?.canTalkEvent()){menu('Бытовые события','Подойди к Руслану или к площади одного из северных районов. События не навязываются.',[['Закрыть',()=>{}]]);return}
 menu(e[1]+' и '+e[2],e[3],[[e[4],()=>resolveEvent(e[0],'mediate')],[e[5],()=>resolveEvent(e[0],'first')],[e[6],()=>resolveEvent(e[0],'second')],['Уйти',()=>resolveEvent(e[0],'leave')]])}
const bosses=['Повышение уже было. Цены в столовой повысились.','Я тебе не зарплату повышаю, а уровень ответственности.','Ты сначала докажи, что достоин зарплаты, которую уже получаешь.','Компания переживает сложный период. Как и последние семь лет.','Главное — коллектив. Поэтому я купил себе новую машину.'];
const jobs=[['Заказ клиента','Клиент заказал 12 коробок, на складе 9. Что делать?','Согласовать частичную поставку и срок остатка','Подтвердить все 12 без проверки'],['Накладная','В документе 48 единиц, фактически 46.','Зафиксировать расхождение и проверить поставку','Провести накладную как есть'],['Совещание','Два заказа конфликтуют по срокам.','Уточнить приоритеты и ресурсы','Пообещать обоим немедленную отгрузку']];
function work(){const g=api.g(),d=data();const stage=d.work?.day===g.day?d.work.index:0;const station=['office-order','office-docs','office-meeting'][stage];if(!globalThis.__aysuPlaces60Active?.canUse(station)){menu('Мой Склад','Офис (−28, 700). Зайди в здание и подойди к '+['компьютеру','стеллажу документов','переговорному столу'][stage]+'. Нажми E.',[['Закрыть',()=>{}]]);return}
 if(d.shiftDay===g.day){menu('Махмуд','На сегодня хватит. Зарплату не обсуждаем.',[['Попросить повышение',raise],['Уйти',()=>{}]]);return}
 const i=d.work?.day===g.day?d.work.index:0;d.work={day:g.day,index:i,correct:d.work?.day===g.day?d.work.correct:0};
 const j=jobs[i];menu('Мой Склад · '+j[0],j[1],[[j[2],()=>completeJob(true)],[j[3],()=>completeJob(false)],['Перерыв',()=>{}]])}
function completeJob(correct){const d=data(),g=api.g();if(!d.work||d.work.day!==g.day||!globalThis.__aysuPlaces60Active?.canUse(['office-order','office-docs','office-meeting'][d.work.index]))return;d.work.index++;if(correct)d.work.correct++;
 if(d.work.index<jobs.length){api.toast?.(['','Следующее задание: документы у стеллажа.','Следующее задание: переговорный стол.'][d.work.index]);persist();return}
 const score=d.work.correct;d.shiftDay=g.day;d.shifts++;d.work=null;const pay=120+score*15+Math.floor(d.skills.enterprise/2);g.money=(g.money||0)+pay;g.energy=clamp(g.energy-Math.max(5,20-d.skills.endurance),0,100);d.workRep=clamp(d.workRep+score-1,-100,100);opinion('Махмуд',{respect:score-1,trust:score-1},'рабочая смена');xp(45+score*10);menu('Мой Склад','Смена завершена. Зарплата '+pay+'. Начальник находится у своего стола.',[['Закрыть',()=>{}]])}
function raise(){if(!globalThis.__aysuPlaces60Active?.canUse('office-boss')){api.toast?.('Подойди к Махмуду в офисе.');return;}const d=data();opinion('Махмуд',{irritation:2,respect:d.skills.eloquence>=7?1:0},'просил прибавку');menu('Махмуд',bosses[(d.relations.Махмуд.memory.length-1)%bosses.length],[['Закрыть',()=>{}]])}
function bar(){const g=api.g(),d=data();if(g.drive||(Math.hypot(g.x+18,g.z-34.45)>3.2&&!globalThis.__aysuPlaces60Active?.canUse('pub-bar'))){menu('Бар «У озера»','Подойди к существующей стойке кафе (−18,34.45).',[['Закрыть',()=>{}]]);return}
 menu('Бар','Опьянение: '+Math.round(d.intox)+'%',[['Пиво — 20',()=>{if(g.money>=20){g.money-=20;d.beers++;d.intox=clamp(d.intox+22,0,100);g.energy=clamp(g.energy+30,0,100);g.mood=clamp(g.mood+15,0,100);g.social=clamp(g.social+12,0,100);if(d.beers%3===0)g.food=g.energy=g.mood=g.social=100;}bar()}],['Чай и закуска — 12',()=>{if(g.money>=12){g.money-=12;g.food=clamp(g.food+25,0,100);g.energy=clamp(g.energy+12,0,100)}bar()}],['Уйти',()=>{}]])}
function weather(){menu('Погода Айсу','Выбор существующего погодного режима.',[['Автоматическая смена',()=>api.opt.rain=3],['Ясно',()=>api.opt.rain=0],['Облачно',()=>api.opt.rain=1],['Дождь',()=>api.opt.rain=2],['Закрыть',()=>{}]])}
function homeNews(){const g=api.g(),c=g.incident;const now=Date.now();menu('Новости Айсу',c&&c.expiresAt>now?'Срочно: объявлен розыск Отабека. Осталось '+Math.ceil((c.expiresAt-now)/1000)+' сек.':'Розыск не ведётся. Последние события:\n'+(g.log||[]).slice(0,4).map(x=>typeof x==='string'?x:(x.text||x.msg||'Городское событие')).join('\n'),[['Закрыть',()=>{}]])}
function fridge(){const g=api.g();if(!globalThis.__aysuPlaces60Active?.canUse('home-fridge'))return;menu('Холодильник','Продукты из рюкзака.',[['Съесть яблоко',()=>{if(g.bag?.apple>0){g.bag.apple--;g.food=clamp(g.food+20,0,100);g.mood=clamp(g.mood+3,0,100)}},!(g.bag?.apple>0)],['Выпить воду',()=>{if(g.bag?.water>0){g.bag.water--;g.energy=clamp(g.energy+8,0,100)}},!(g.bag?.water>0)],['Закрыть',()=>{}]])}
function activities(){const d=data();menu('Будни Отабека','Выбирай действие самостоятельно.',[['Мой Склад',work],['Бытовые конфликты',conflict],['Бар «У озера»',bar],['Погода',weather],['Телефон: '+(d.phone?'включён':'выключен'),()=>{d.phone=!d.phone;activities()}],['Характеристики',profile],['Закрыть',()=>{}]])}
function telemetry(){const sorted=frames.slice().sort((a,b)=>a-b),n=sorted.length,avg=n?sorted.reduce((a,b)=>a+b,0)/n:0,worst=sorted.slice(Math.max(0,n-Math.max(1,Math.ceil(n*.01))));const avgWorst=worst.length?worst.reduce((a,b)=>a+b,0)/worst.length:0;return {fps:avg?1000/avg:0,low1:avgWorst?1000/avgWorst:0,p95:sorted[Math.max(0,Math.ceil(n*.95)-1)]||0,max:sorted.at(-1)||0,stutters:sorted.filter(x=>x>50).length,frames:n,...api.state.world?.renderStats?.(),npcs:api.state.citizens?.length||0,traffic:api.state.traffic?.length||0,jsHeapMB:performance.memory?performance.memory.usedJSHeapSize/1048576:null}}
function diagnostics(){diag=!diag;frames=[];prevFrame=0;if(!diag){overlay?.remove();overlay=null;return}overlay=document.createElement('pre');overlay.style.cssText='position:fixed;z-index:9000;left:12px;top:75px;margin:0;padding:10px;color:#e9f8f2;background:#071216df;border:1px solid #496b60;font:12px monospace;pointer-events:none';document.body.append(overlay)}
function tick(t){requestAnimationFrame(tick);if(!api||api.state.mode!=='play'||document.hidden){prevFrame=0;return}if(prevFrame&&diag){frames.push(t-prevFrame);if(frames.length>300)frames.shift()}prevFrame=t;
 if(diag&&t-diagAt>500){diagAt=t;const m=telemetry();overlay.textContent='FPS '+m.fps.toFixed(1)+' | 1% low '+m.low1.toFixed(1)+'\nP95 '+m.p95.toFixed(1)+' ms | >50 ms: '+m.stutters+'\nDraw '+(m.drawCalls??'?')+' | triangles '+(m.triangles??'?')+'\nNPC '+m.npcs+' | traffic '+m.traffic+'\nGeometries '+(m.geometries??'?')+' | textures '+(m.textures??'?')+'\nJS heap '+(m.jsHeapMB===null?'n/a':m.jsHeapMB.toFixed(1)+' MB')+'\nF3: выключить'}
 if(t-lastTick<1000||api.state.panel)return;lastTick=t;const d=data(),g=api.g();d.intox=Math.max(0,d.intox-.4);
 for(const [i,[x,z]] of hubs.entries())if(!d.discovered[i]&&Math.hypot(g.x-x,g.z-z)<10){d.discovered[i]=true;xp(20)}
 if(!nextCall)nextCall=t+90000;if(t>nextCall&&d.phone&&!activeCall&&(g.drive||g.incident||d.work)&&!document.getElementById('life50')){nextCall=t+180000+Math.random()*150000;call()}}
function attach(a){api=a;document.addEventListener('keydown',e=>{if(e.repeat||api.state.mode!=='play'||api.state.panel)return;if(activeCall&&e.code!=='Escape'&&e.code!=='F3')return;if(e.code==='KeyU'){e.preventDefault();profile()}else if(e.code==='KeyL'){e.preventDefault();activities()}else if(e.code==='F3'){e.preventDefault();diagnostics()}else if(e.code==='Escape'&&document.getElementById('life50')){document.getElementById('life50').remove();activeCall=false;persist()}});requestAnimationFrame(tick)}
function drivingFactor(){const d=data();return clamp(1+(d.skills.driving-6)*.004-d.intox*.002,.8,1.18)}
globalThis.__aysuLife50={attach,data,xp,allocate,profile,call,activities,work,raise,conflict,bar,weather,homeNews,fridge,relations,nearbyEvent,resolveEvent,events,telemetry,drivingFactor,diagnostics};
})();