// A separate view of the actual rig while the world is paused. Reuse the
// WebGL renderer, textures and skeleton. Never persist camera or preview pose.
function inspectCharacter61(T,player,renderer,world,g,state){
 if(state.panel!=='pause'||g.drive||g.cruise||state.scope||state.fish||g.passenger61!=null)return
 if(document.getElementById('studio61'))return
 const root=player.root,mask=document.querySelector('#mask'),hud=document.querySelector('#hud')
 const prior={parent:root.parent,position:root.position.clone(),q:root.quaternion.clone(),visible:root.visible,
    hud:hud.hidden,target:renderer.getRenderTarget(),ratio:renderer.getPixelRatio(),size:renderer.getSize(new T.Vector2())}
 const s=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.035,20)
 s.background=new T.Color(0x17282d)
 s.environment=world.environment
 const sky=new T.HemisphereLight(0xfff5de,0x9cb6c6,1.22)
 s.add(sky)
 for(const [color,power,x,y,z] of [[0xffe4c6,2.2,-2.5,3.8,3],[0xd9f1ff,.82,4,2,2],[0xa1ddff,2.7,1,2,-3]]){
    const light=new T.DirectionalLight(color,power)
    light.position.set(x,y,z);s.add(light)
 }
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 const grad=ctx.createRadialGradient(128,128,6,128,128,125)
 grad.addColorStop(0,'#03080dd9');grad.addColorStop(1,'#03080d00')
 ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
 const map=new T.CanvasTexture(canvas)
 const contact=new T.Mesh(new T.PlaneGeometry(1.45,.78),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 contact.rotation.x=-Math.PI/2;contact.position.y=-.008;s.add(contact)
 const shell=document.createElement('section')
 shell.id='studio61';shell.setAttribute('aria-label','Осмотр персонажа')
 shell.innerHTML=`<div class="identity61"><span>АЙСУ　/　ПЕРСОНАЖ</span><b>Отабек</b><small>23 года　·　Уровень ${Number(g.level)||1}</small></div>
 <button class="done61" aria-label="Закрыть осмотр">×</button>
 <div class="tools61">
  <button title="Левее" aria-label="Повернуть влево">↶</button>
  <button aria-pressed="true">В полный рост</button><button aria-pressed="false">Лицо</button>
  <button aria-pressed="false">Авто</button><button title="Правее" aria-label="Повернуть вправо">↷</button>
 </div><output aria-label="Угол осмотра"></output>`
 const [done,left,full,face,spin,right]=shell.querySelectorAll('button'),output=shell.querySelector('output')
 let theta=.17,portrait=false,pitch=0,zoom=1,auto=false,alive=true,request=0,prev=0,start=null
 function draw(){
    if(!alive)return
    if(state.mode!=='play'||state.panel!=='pause'){finish();return}
    const portraitPhone=innerWidth<600
    const aspect=innerWidth/innerHeight
    camera.aspect=aspect
    camera.updateProjectionMatrix()
    const targetY=(portrait?1.573:.88)+(portrait?.045:.14)*pitch
    const dist=(portrait?1.17:4.62)*zoom*Math.max(1,(portrait?.53:.34)/aspect)
    root.rotation.set(0,-theta,0)
    camera.position.set(0,targetY+(portrait?.06:.55)+pitch*.12,dist)
    camera.lookAt(0,targetY,0)
    camera.setViewOffset(innerWidth,innerHeight,portraitPhone?0:-innerWidth*.056,portraitPhone?-innerHeight*.032:innerHeight*.025,innerWidth,innerHeight)
    output.textContent=String((Math.round(theta*180/Math.PI)%360+360)%360).padStart(3,'0')+'°'
    renderer.setRenderTarget(null)
    renderer.render(s,camera)
 }
 function resize(){
    const ratio=Math.min(1.5,devicePixelRatio,1900/Math.max(innerWidth,innerHeight))
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth,innerHeight,false)
    draw()
 }
 function finish(){
   if(!alive)return
   alive=false;cancelAnimationFrame(request)
   window.removeEventListener('keydown',key,true)
   window.removeEventListener('resize',resize)
   prior.parent.add(root);root.position.copy(prior.position);root.quaternion.copy(prior.q);root.visible=prior.visible
   root.updateMatrixWorld(true)
   renderer.setRenderTarget(prior.target)
   renderer.setPixelRatio(prior.ratio);renderer.setSize(prior.size.x,prior.size.y,false)
   state.world.apply()
   shell.remove();hud.hidden=prior.hud;mask.hidden=false
   contact.geometry.dispose();contact.material.dispose();map.dispose()
 }
 function frame(now){
   if(!auto||!alive)return
   theta+=Math.max(0,Math.min(70,now-prev))*.00058;prev=now;draw()
   request=requestAnimationFrame(frame)
 }
 function toggle(value){
   auto=value;spin.setAttribute('aria-pressed',String(auto))
   cancelAnimationFrame(request);prev=performance.now()
   if(auto)request=requestAnimationFrame(frame)
 }
 function turn(d){toggle(false);theta+=d;draw()}
 function mode(p){
    portrait=p;zoom=1;pitch=0
    full.setAttribute('aria-pressed',String(!p));face.setAttribute('aria-pressed',String(p));draw()
 }
 function key(e){
    if(['Escape','ArrowLeft','ArrowRight','Space','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();e.stopImmediatePropagation()
      if(e.code==='Escape')finish()
      else if(e.code==='Space')toggle(!auto)
      else if(e.code==='ArrowUp'||e.code==='ArrowDown')mode(e.code==='ArrowUp')
      else turn((e.code==='ArrowLeft'?-1:1)*Math.PI/12)
    }
 }
 done.onclick=finish;left.onclick=()=>turn(-Math.PI/4);right.onclick=()=>turn(Math.PI/4)
 spin.onclick=()=>toggle(!auto);full.onclick=()=>mode(false);face.onclick=()=>mode(true)
 shell.onpointerdown=e=>{
   if(e.target.closest('button'))return
   shell.setPointerCapture(e.pointerId);toggle(false)
   start={x:e.clientX,y:e.clientY,t:theta,p:pitch}
 }
 shell.onpointermove=e=>{
   if(!start)return
   theta=start.t+(e.clientX-start.x)*Math.PI*2/innerWidth
   pitch=Math.max(-1,Math.min(1,start.p+(e.clientY-start.y)/innerHeight*4));draw()
 }
 shell.onpointerup=shell.onpointercancel=shell.onlostpointercapture=()=>{start=null}
 shell.onwheel=e=>{e.preventDefault();zoom=Math.min(1.4,Math.max(.74,zoom+e.deltaY*.00075));draw()}
 mask.hidden=true;hud.hidden=true
 document.body.append(shell);s.add(root);root.position.set(0,0,0);root.visible=true
 window.addEventListener('keydown',key,true);window.addEventListener('resize',resize)
 try{resize()}catch(err){finish();throw err}
}
