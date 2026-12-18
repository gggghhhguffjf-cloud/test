// One city-wide broadcast. TV and billboard materials share the same texture.
// Minute graphics are invalidated by the case, never by the frame counter.
const bulletin61=(()=>{
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=384
 const c=canvas.getContext('2d'),tex61=new T.CanvasTexture(canvas)
 tex61.colorSpace=T.SRGBColorSpace
 const material=new T.MeshBasicMaterial({map:tex61,side:T.DoubleSide,toneMapped:false})
 const portrait=tex.face?.image
 const titles={theft:'Угон автомобиля',pedestrian:'ДТП с пешеходом',patrol:'Угон патрульной машины',assault:'Нападение'}
 let lastTag,prior,spoken,voice,decay=0
 const write=(str,x,y,max,size,bold=true,col='#f4f8f7')=>{
   c.font=(bold?'bold ':'')+size+'px Arial'
   c.fillStyle=col;c.fillText(str,x,y,max)
 }
 function paint(event){
   const active=!!event
   const grad=c.createLinearGradient(0,0,768,384)
   grad.addColorStop(0,active?'#51151b':'#0c353d')
   grad.addColorStop(1,active?'#221e29':'#102635')
   c.fillStyle=grad;c.fillRect(0,0,768,384)
   c.fillStyle=active?'#ce423a':'#146968';c.fillRect(0,0,768,66)
   write('АЙСУ   /   НОВОСТИ',28,46,422,32)
   write(active?'ЭКСТРЕННО':'ГОРОД',544,45,196,27)
   if(active){
     c.fillStyle='#e5e0d5';c.fillRect(24,86,210,270)
     if(portrait?.width){
       const w=portrait.width,h=portrait.height
       c.drawImage(portrait,w*.15,h*.025,w*.7,h*.9,24,86,210,270)
     }
     write('РОЗЫСК',265,147,465,58,true,'#ffbd8b')
     write('Отабек, 23 года',265,210,465,48)
     write(titles[event]||'Обращение полиции',265,269,469,35)
     write('Полиция просит откликнуться',265,316,469,26,false)
     write('очевидцев происшествия',265,347,469,26,false)
   }else{
     write('АФИША  /  СЕВЕР',32,150,695,58)
     write('Дартс в пабе «Север»',34,215,702,46)
     write('Набери 60 очков за три броска.',34,277,702,36,false)
     write('Подробности у Дины и Эмиля',34,334,702,32,false,'#8fe7df')
   }
   tex61.needsUpdate=true
 }
 function stop(){
   if(voice&&window.speechSynthesis?.speaking)window.speechSynthesis.cancel()
   voice=null
 }
 function update(dt){
   const item=g.incident
   const event=item?.activeRemaining>0?(item.event||'report'):''
   if(event!==lastTag){
     lastTag=event
     paint(event)
   }
   if(!event||prior!==item){
     if(prior){stop();prior=null;spoken=null;decay=0}
     if(!event)return
     prior=item
   }
   if(!g.drive||opt.muted||!opt.music||document.hidden||!dt){stop();return}
   if(decay>0){decay-=dt;return}
   if(spoken===event)return
   spoken=event;decay=14
   const headline=titles[event]||'Обращение полиции'
   toast('Радио Айсу · '+headline+'\nРазыскивается Отабек, 23 года',4100)
   // Never transmit the character's name or the player's data to an online voice service.
   const synth=window.speechSynthesis
   const local=synth?.getVoices().find(v=>v.localService&&/^ru([_-]|$)/i.test(v.lang))
   if(!local||synth.speaking||synth.pending)return
   const line=new SpeechSynthesisUtterance('Радио Айсу. '+headline+'. Полиция разыскивает Отабека, двадцать три года. Просьба к очевидцам откликнуться.')
   line.lang=local.lang;line.voice=local;line.volume=Math.min(1,opt.music/100);line.rate=1.04
   line.onend=line.onerror=()=>{if(voice===line)voice=null}
   voice=line;synth.speak(line)
 }
 function display(node){
   const copy=document.createElement('canvas')
   copy.width=768;copy.height=384;copy.setAttribute('role','img')
   copy.className='bulletin61'
   copy.setAttribute('aria-label',lastTag?'Ориентировка полиции. Отабек, 23 года':'Афиша паба «Север»')
   copy.getContext('2d').drawImage(canvas,0,0)
   node.prepend(copy)
 }
 paint('');lastTag=''
 return {update,material,display,stop}
})()
const billMat=bulletin61.material,billboards=[]
tv.material=billMat
