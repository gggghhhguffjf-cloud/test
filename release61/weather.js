// Retain legacy weather indices 0..3 in existing settings.
const weatherNames61=['Ясно','После дождя','Дождь','Динамическая погода','Облачно','Морось','Ливень','Гроза','Туман','Снег','Сильный ветер']
function conditions61(mode,minute,fronts,temperature,cloud,wet,rain,snowfall,snow){
 let wind=.17+cloud*.36,fog=0,storm=false
 if(mode!==3){
    snow=0;snowfall=0;wet=0;rain=0;cloud=.03;wind=.13
    if(mode===1){cloud=.35;wet=1}
    if(mode===2||mode===6||mode===7){cloud=.94;rain=mode===2?.74:1;wet=1;wind=mode===7?.97:.59;storm=mode===7}
    if(mode===4){cloud=.84;wind=.38}
    if(mode===5){cloud=.69;rain=.29;wet=.48;wind=.23}
    if(mode===8){cloud=.74;fog=.94;wet=.32}
    if(mode===9){cloud=.9;snow=.76;snowfall=.96;wind=.41;temperature=Math.min(-1,temperature)}
    if(mode===10){cloud=.51;wind=1}
 }else{
    storm=temperature>12&&fronts>.83&&rain>.8
    const dawn=Math.max(0,1-Math.abs(minute-413)/108)
    fog=dawn*wet*(1-rain)*.86
    wind=storm?.94:Math.min(1,wind+.49*Math.max(0,Math.sin(minute*.014+fronts*6)))
 }
 const sky=rain>.22||snowfall>.22?2:wet>.30?1:0
 const name=mode!==3?weatherNames61[mode]:storm?'Гроза':fog>.32?'Туман':snowfall>.22?'Снег':rain>.89?'Ливень':rain>.43?'Дождь':rain>.12?'Морось':wind>.85?'Сильный ветер':cloud>.6?'Облачно':wet>.3?'После дождя':'Ясно'
 const veil=Math.min(.94,fog+.24*snowfall+rain*.15)
 return {wind,fog,storm,temperature,cloud,rain,snowfall,snow,wet,sky,veil,weather:name,grip:Math.max(.36,1-.22*wet-.42*snow)}
}
// Reuse the typed array. A uniform crosswind displaces both vertices
// together while fall speed and streak orientation depend on precipitation.
function rainField61(array){
 const seed=new Float32Array(array.length/2)
 for(let i=0;i<array.length;i+=6){
   seed[i/2]=Math.sin(i*917.2)*9;seed[i/2+1]=Math.cos(i*32.14)*9;seed[i/2+2]=(i*8.1647)%13
 }
 return (t,pos,w,snow)=>{
   const drift=w.wind*(.82+.18*Math.sin(t*1.7)),lean=(.025+.13*drift)*(snow?.32:1)
   for(let i=0;i<array.length;i+=6){
     const y=12-(t*(snow?1.9:11)+seed[i/2+2])%13
     const x=seed[i/2]+pos.x+(12-y)*drift*.24,z=seed[i/2+1]+pos.z
     array[i]=x;array[i+1]=y;array[i+2]=z;array[i+3]=x+lean
     array[i+4]=y-(snow?.025:.35);array[i+5]=z+(snow?.015:.022)
   }
 }
}
if(typeof module!=='undefined')module.exports={conditions61,rainField61,weatherNames61}
