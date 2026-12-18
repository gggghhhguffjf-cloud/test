function routeLabel61(g,to) {
  if(!to)return 'Коснитесь карты, чтобы поставить метку'
  if(to.trail61)return Math.round(Math.hypot(g.x-to.x,g.z-to.z))+' м'
  const route=__aysuGrid61.cachedRoute(g,to)
  if(!route)return 'Нет пути по дорогам'
  const m=route.length+route.accessOffset
  const seconds=route.length/(g.drive?Math.max(3,Math.min(25,(g.activeModel===4?50:85)/3.6)):1.6)+route.accessOffset/1.6
  return (m>=1000?(m/1000).toFixed(1)+' км':Math.round(m)+' м')+' · ≈ '+(seconds<60?Math.ceil(seconds)+' с':Math.ceil(seconds/60)+' мин')
}
function mapKind61(p){
  if(p.id.startsWith('region-61-venue-')||['Coffee','Store','ShoppingBag','ShoppingBasket','Bed','Shirt','Beer'].includes(p.sym))return 'shop'
  if(p.id.startsWith('region-61-'))return 'area'
  if(p.id==='car'||p.id.includes('stop-')||['Car','Bus','Fuel','TramFront'].includes(p.sym))return 'travel'
  return 'story'
}
function mapControls61(c){
  const g=base_2.g,all=Math.min(c.width/6200,c.height/9200),close=Math.min(c.width/236,c.height/282)
  const tools=document.createElement('div')
  tools.className='mapbar61'
  tools.innerHTML='<button type="button" aria-label="Уменьшить">−</button><button type="button" aria-label="Увеличить">+</button><button type="button">Весь мир</button><button type="button">Ко мне</button><select aria-label="Фильтр карты"><option value="">Все места</option><option value="area">Районы</option><option value="shop">Заведения</option><option value="travel">Транспорт</option><option value="story">Герои и дела</option></select>'
  c.before(tools)
  const filter=tools.querySelector('select'),buttons=tools.querySelectorAll('button')
  const redraw=()=>{c.regionOverview=c.view.k<.20;draw(c,false)}
  const locate=()=>{c.view={a:g.x,b:g.z,k:close};redraw()}
  const overview=()=>{c.view={a:0,b:2610,k:all};redraw()}
  const coords=e=>{
    const r=c.getBoundingClientRect()
    return [(e.clientX-r.left)*c.width/r.width-c.width/2,(e.clientY-r.top)*c.height/r.height-c.height/2]
  }
  function zoom(f,x=0,z=0){
    const v=c.view,k=Math.max(all,Math.min(6,v.k*f))
    v.a+=x*(1/v.k-1/k);v.b+=z*(1/v.k-1/k);v.k=k
    if(k<=all)overview();else redraw()
  }
  buttons[0].onclick=()=>zoom(.5)
  buttons[1].onclick=()=>zoom(2)
  buttons[2].onclick=overview
  buttons[3].onclick=locate
  filter.onchange=()=>{
    c.filter=filter.value
    const nodes=c.closest('.mapbody').querySelectorAll('.spots .spot')
    nodes.forEach((n,i)=>n.style.display=!c.filter||mapKind61(base_2.poi[i])===c.filter?'':'none')
    redraw()
  }
  c.style.touchAction='none'
  c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.4:1/1.4,...coords(e))}
  let anchor=null,drag=false
  c.onpointerdown=e=>{if(e.button!==0)return;drag=false;anchor=coords(e);c.setPointerCapture(e.pointerId)}
  c.onpointermove=e=>{
    if(!anchor)return
    const next=coords(e),dx=next[0]-anchor[0],dz=next[1]-anchor[1]
    if(!drag&&Math.hypot(dx,dz)<6)return
    drag=true;anchor=next
    const v=c.view
    v.a=Math.max(-3000,Math.min(3000,v.a-dx/v.k))
    v.b=Math.max(-1890,Math.min(7110,v.b-dz/v.k));redraw()
  }
  c.onpointerup=c.onpointercancel=()=>{anchor=null}
  c.onclick=e=>{
    if(drag)return
    const [x,z]=coords(e),{a,b,k}=c.view,p={x:a+x/k,z:b+z/k}
    let closest=null,r=18/k
    for(const pin of c.pins){const d=Math.hypot(p.x-pin.x,p.z-pin.z);if(d<r){r=d;closest=pin}}
    if(!closest){
      if(Math.abs(p.x)>3000||p.z<-1890||p.z>7110)return
      g.pin61=closest={...p,id:'pin61',name:'Моя метка'}
    }
    g.follow=null;g.clue='';g.target=closest.id
    base_2.close()
    base_2.toast(closest.name+' · '+routeLabel61(g,base_2.point(g.target)))
  }
  c.nextElementSibling.textContent='Перетащите карту или коснитесь свободного места для своей метки'
  locate()
}
