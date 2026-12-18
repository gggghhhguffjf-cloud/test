// Unit circle in board space, noon = 20. Same dimensions for paint and scoring.
const orderDarts61=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
function dartScore61(x,y){
 const r=Math.hypot(x,y)
 if(!Number.isFinite(r)||r>1)return 0
 if(r<.045)return 50
 if(r<.105)return 25
 const i=(Math.floor(Math.atan2(x,y)*10/Math.PI+.5)+20)%20
 return orderDarts61[i]*(r>=.922?2:r>=.555&&r<=.632?3:1)
}
function dartBoard61(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 c.translate(512,512);c.scale(415,415)
 function dot(r,col){
   c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
 }
 dot(1.23,'#bd9456');dot(1.215,'#172524')
 for(let i=0;i<20;i++){
   const a=i*Math.PI/10-Math.PI/2
   c.lineWidth=.0045;c.strokeStyle='#c6b28e'
   for(const [inset,r,colored] of [[.105,.555,false],[.555,.632,true],[.632,.922,false],[.922,1,true]]){
     c.fillStyle=colored?(i%2?'#158064':'#cc4639'):i%2?'#f4e0bb':'#182427'
     c.beginPath();c.arc(0,0,r,a-Math.PI/20,a+Math.PI/20)
     c.arc(0,0,inset,a+Math.PI/20,a-Math.PI/20,true)
     c.closePath();c.fill();c.stroke()
   }
   c.font='bold .125px Arial';c.fillStyle='#fff5d8';c.textAlign='center';c.textBaseline='middle'
   c.fillText(orderDarts61[i],Math.cos(a)*1.108,Math.sin(a)*1.108)
 }
 dot(.105,'#e2c893');dot(.098,'#0f805e');dot(.047,'#e2c893');dot(.042,'#db4936')
 return canvas
}
function darts61(T,pub,g,mesh,cyl,prop,save,toast,sign,solid){
 const board={x:6.12,y:1.72,z:5.49},radius=.442
 const texture=new T.CanvasTexture(dartBoard61());texture.colorSpace=T.SRGBColorSpace
 const face=mesh(pub.group,new T.MeshBasicMaterial({map:texture,alphaTest:.35}),board.x,board.y,board.z,1.09,1.09,1,new T.PlaneGeometry(1,1))
 face.rotation.y=Math.PI
 pub.put('wood',board.x,1.57,5.68,2.52,3.12,.18)
 pub.put('trim',board.x,1.61,5.56,1.47,1.81,.04)
 pub.put('light',board.x,2.85,5.34,1.12,.075,.16)
 pub.put('red',board.x,.067,2.14,2.23,.02,.08)
 solid(pub,board.x,5.66,2.52,.2,3.12)
 sign(pub.group,'ТРИ БРОСКА',board.x,2.58,5.49,1.39,.29).rotation.y=Math.PI
 const arrows=[0,1,2].map(i=>{
    const a=new T.Group()
    const shaft=mesh(a,'steel',0,0,-.084,.005,.164,.005,cyl)
    shaft.rotation.x=Math.PI/2
    for(const theta of [0,Math.PI/2]){
       mesh(a,'red',0,0,-.154,.052,.004,.051).rotation.z=theta
    }
    a.visible=false;a.name='dart-'+i;pub.group.add(a)
    return a
 })
 const limit=n=>Math.max(-1.17,Math.min(1.17,n))
 let active=false,layer=null,aimX=0,aimY=0,score=0,n=0,phase=0,flight=null,last=0,pressed=new Set()
 const hide=()=>{for(const a of arrows)a.visible=false}
 function finish(){
   active=false;pressed.clear();flight=null;layer?.remove();layer=null
   document.body.classList.remove('atDarts61')
 }
 function reset(){finish();hide()}
 function ready(){
   aimX=[-.69,.62,-.48][n]
   aimY=[.19,-.27,-.52][n]
   last={x:aimX,y:aimY}
 }
 function launch(){
   if(!active||flight)return
   if(n===3){finish();return}
   flight={x:last.x,y:last.y,t:0}
   arrows[n].visible=true
 }
 function hit(){
   const value=dartScore61(flight.x,flight.y)
   score+=value;n++
   if(Math.hypot(flight.x,flight.y)>1.22)arrows[n-1].visible=false
   const text=layer.querySelector('strong')
   text.textContent=n+' / 3   ·   '+score+' очк.   ·   '+(value?'+'+value:'Промах')
   flight=null
   if(n<3)ready()
   if(n===3){
      const record=g.pub61??={rounds:0,best:0}
      const xp=score>0?(score>=60?18:6):0
      record.rounds++;record.best=Math.max(record.best,score);record.last=score
      const win=globalThis.__aysuLife50.cup61(g,g.day,'score')
      layer.querySelector('i').hidden=true
      layer.querySelector('small').textContent=win?'Кубок · приз у Эмиля':record.chit&&!record.chit.won?'Нужно '+record.chit.target+' · повтори партию':'Рекорд '+record.best+' · +'+xp+' опыта'
      layer.querySelector('footer button').textContent='К стойке'
      if(xp)globalThis.__aysuLife50.xp(xp)
      save()
   }
 }
 function start(){
   if(g.incident){toast('Сначала уйди от погони');return}
   if(active||g.drive||document.getElementById('life50'))return
   reset();active=true;score=n=phase=0;ready()
   document.body.classList.add('atDarts61')
   const ui=layer=document.createElement('section')
   ui.id='darts61'
   ui.innerHTML='<header><span>СЕВЕР　/　ДАРТС</span><strong>0 / 3　·　0 очк.</strong><button aria-label="Выйти из дартса">✕</button></header><i></i><footer><small>Целься пальцем, мышью или стрелками</small><button>Бросить　␣</button></footer>'
   if(g.pub61?.chit&&!g.pub61.chit.won)ui.querySelector('small').textContent='Кубок «Севера» · цель '+g.pub61.chit.target+' очк.'
   document.body.append(ui)
   if(document.pointerLockElement)document.exitPointerLock()
   ui.querySelector('header button').onclick=finish
   ui.querySelector('footer button').onclick=launch
   function point(e){
     if(e.target.closest('header,footer')||!active||flight||n===3)return
     const size=Math.min(innerWidth,innerHeight)*.277
     aimX=limit((e.clientX-innerWidth/2)/size)
     aimY=limit((innerHeight/2-e.clientY)/size)
   }
   ui.onpointerdown=point;ui.onpointermove=point
 }
 function key(e){
   if(!active)return
   if(e.code==='Escape'){e.stopImmediatePropagation();e.preventDefault();finish();return}
   if(e.type==='keyup'){pressed.delete(e.code);return}
   e.stopImmediatePropagation();e.preventDefault()
   if(e.repeat)return
   pressed.add(e.code)
   if(e.code==='Space'||e.code==='KeyE')launch()
 }
 window.addEventListener('keydown',key,true)
 window.addEventListener('keyup',key,true)
 function camera(cam,player,dt){
   if(!active)return
   if(g.incident||g.drive||!globalThis.__aysuPlaces60Active.canUse('pub-darts')||document.getElementById('life50')){finish();return}
   player.root.visible=false
   const w=pub.x+board.x,z=pub.z+board.z
   const distance=radius/(.554*Math.min(1,cam.aspect)*Math.tan(cam.fov*Math.PI/360))
   cam.position.set(w,board.y,z-distance);cam.lookAt(w,board.y,z)
   phase+=dt
   const speed=Math.min(.11,dt)*.78
   aimX=limit(aimX+speed*(pressed.has('ArrowRight')-pressed.has('ArrowLeft')))
   aimY=limit(aimY+speed*(pressed.has('ArrowUp')-pressed.has('ArrowDown')))
   const sway=.047*(1-.46*globalThis.__aysuGrid61.training(g,'composure'))+(g.life60?.intox||0)*.0021
   const x=aimX+Math.sin(phase*2.9)*sway,y=aimY+Math.sin(phase*3.7+.6)*sway
   const r=Math.min(innerWidth,innerHeight)*.277
   last={x,y}
   layer.querySelector('i').style.transform='translate('+r*x+'px,'+(-r*y)+'px)'
   if(!flight)return
   const a=arrows[n],f=flight
   f.t=Math.min(1,f.t+dt/.42)
   const u=f.t
   a.position.set(board.x-radius*f.x*u-.075*(1-u),board.y+radius*f.y*u+u*(1-u)*.5,board.z-distance*.77*(1-u)-.007)
   a.rotation.x=.3*(u-.5)
   if(u===1)hit()
 }
 prop(pub,'pub-darts','Дартс · три броска',board.x,2.15,start,1.38)
 return {get active(){return active},reset,finish,camera}
}
if(typeof module!=='undefined'&&typeof window==='undefined')module.exports={dartScore61,orderDarts61}
