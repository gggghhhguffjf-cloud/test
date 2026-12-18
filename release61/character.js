/* Optional character replacement: only local, licensed, rigged GLB assets.
   Original actor stays active until import and clip validation succeed. */
(()=>{
const required=['idle','walk','run','jump','drive'],optional=['sprint','fall','crouch','punch','kick','aim','fire','enter','exit','phone','eat','drink','sit','talk','hurt','balance'];
const MAX_BYTES=80*1024*1024;
function inspect(bytes){
 if(!(bytes instanceof ArrayBuffer)||bytes.byteLength<20||bytes.byteLength>MAX_BYTES)throw Error('GLB: размер файла недопустим');
 const view=new DataView(bytes);if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength)throw Error('Требуется GLB 2.0');
 const n=view.getUint32(12,true);if(view.getUint32(16,true)!==0x4e4f534a||n+20>bytes.byteLength)throw Error('Некорректный GLB JSON');
 const data=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,n)).trim());
 if((data.buffers||[]).some(b=>b.uri)||(data.images||[]).some(b=>b.uri&&!b.uri.startsWith('data:')))throw Error('Текстуры и буферы должны быть встроены в GLB');
 if(!(data.skins||[]).some(s=>Array.isArray(s.joints)&&s.joints.length>=15))throw Error('Нет полноценного анимационного скелета (минимум 15 костей)');
 if(!(data.meshes||[]).some(m=>m.primitives.some(p=>p.attributes?.JOINTS_0!==undefined&&p.attributes?.WEIGHTS_0!==undefined)))throw Error('Нет skinned mesh');
 const names=(data.animations||[]).map(a=>String(a.name||'').toLowerCase());
 const missing=required.filter(n=>!names.includes(n));if(missing.length)throw Error('Отсутствуют обязательные клипы: '+missing.join(', '));
 const triangles=(data.meshes||[]).reduce((n,m)=>n+m.primitives.reduce((a,p)=>a+(p.indices!==undefined?(data.accessors[p.indices]?.count||0):(data.accessors[p.attributes.POSITION]?.count||0))/3,0),0);
 if(triangles>180000)throw Error('Модель превышает бюджет 180 000 треугольников');
 return {data,triangles,names,missingOptional:optional.filter(n=>!names.includes(n))};
}
function create(T,player,g,state,toast,renderer,scene,cam){
 const oldChildren=player.root.children.slice(),originalVisible=oldChildren.map(o=>o.visible),originalAnimate=player.animate;
 let current=null,walk=0,air=false,loading=false;
 player.animate=function(dt,t,w,fish,action,walkState){walk=Number(w)||0;air=!!walkState&&walkState.height>.08;return originalAnimate.call(this,dt,t,w,fish,action,walkState)};
 function dispose(root){const seen=new Set();root.traverse(o=>{for(const m of [o.geometry,...(Array.isArray(o.material)?o.material:[o.material])])if(m&&!seen.has(m)){seen.add(m);if(m.isMaterial)for(const v of Object.values(m))if(v?.isTexture&&!seen.has(v)){seen.add(v);v.dispose()}m.dispose?.()}})}
 function restore(){if(current){current.mixer.stopAllAction();current.mixer.uncacheRoot(current.model);player.root.remove(current.model);dispose(current.model);current=null}oldChildren.forEach((o,i)=>o.visible=originalVisible[i])}
 async function load(bytes){
  if(loading)throw Error('Импорт уже выполняется');loading=true;let model=null;
  try{
   const info=inspect(bytes),{GLTFLoader}=await import('./vendor/three/examples/jsm/loaders/GLTFLoader.js'),vendor=await import('./vendor/three/build/three.module.js');
   const loader=new GLTFLoader();const gltf=await loader.parseAsync(bytes,'');model=gltf.scene;
   let skins=0,bones=0;model.traverse(o=>{if(o.isSkinnedMesh){const j=o.geometry?.getAttribute('skinIndex'),w=o.geometry?.getAttribute('skinWeight');if(!j||!w||!o.skeleton?.bones?.length)throw Error('Некорректный skinning');skins++;bones=Math.max(bones,o.skeleton.bones.length)}if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
   if(!skins||bones<15)throw Error('Загруженный GLB не содержит работающего скелета из 15 костей');
   const bounds=new vendor.Box3().setFromObject(model,true),size=bounds.getSize(new vendor.Vector3());
   if(!Number.isFinite(size.y)||size.y<.2||size.y>10)throw Error('Неверный масштаб модели');
   const scale=1.78/size.y;model.scale.multiplyScalar(scale);model.position.y=-bounds.min.y*scale;model.position.x=-(bounds.min.x+bounds.max.x)*scale/2;model.position.z=-(bounds.min.z+bounds.max.z)*scale/2;
   const mixer=new vendor.AnimationMixer(model),actions=new Map();
   for(const clip of gltf.animations){if(clip.tracks.length&&Number.isFinite(clip.duration)&&clip.duration>0)actions.set(clip.name.toLowerCase(),mixer.clipAction(clip))}
   const absent=required.filter(name=>!actions.has(name));if(absent.length)throw Error('Пустые или отсутствующие анимации: '+absent.join(', '));
   // Validate actual animation binding and precompile the asset before swapping.
   actions.get('idle').play();mixer.update(.01);
   player.root.add(model);model.updateMatrixWorld(true);
   try{if(renderer.compileAsync)await renderer.compileAsync(scene,cam);else renderer.compile(scene,cam)}catch(e){player.root.remove(model);throw e}
   restore();for(const o of oldChildren)o.visible=false;current={model,mixer,actions,action:actions.get('idle'),info,bones,skins};model.visible=true;
   return {triangles:info.triangles,clips:[...actions.keys()],missingOptional:optional.filter(n=>!actions.has(n)),bones,skins};
  }catch(e){if(model){player.root.remove(model);dispose(model)}throw e}finally{loading=false}
 }
 function tick(dt){if(!current)return;const {actions,mixer}=current;
  const name=g.drive?'drive':actions.has(state.pose61)?state.pose61:air?'jump':Math.abs(walk)>2?'run':Math.abs(walk)>.05?'walk':'idle';
  const next=actions.get(name);if(next&&next!==current.action){next.reset().play();current.action.crossFadeTo(next,.18,true);current.action=next}
  mixer.update(Math.min(dt,.1));
 }
 const choose=()=>{const input=document.createElement('input');input.type='file';input.accept='.glb';input.onchange=async()=>{const f=input.files?.[0];if(!f)return;try{const r=await load(await f.arrayBuffer());toast('GLB загружен · '+r.triangles+' треугольников')}catch(e){toast('Импорт отклонён: '+e.message,6500)}};input.click()};
 function key(e){if(state.mode!=='play'||e.repeat||state.panel)return;if(e.code==='F7'){e.preventDefault();choose()}if(e.code==='F8'&&current){e.preventDefault();restore();toast('Восстановлена исходная модель')}}
 window.addEventListener('keydown',key);
 return {tick,load,restore,dispose(){window.removeEventListener('keydown',key);restore();player.animate=originalAnimate},status:()=>current?{active:true,triangles:current.info.triangles,clips:[...current.actions.keys()],missingOptional:optional.filter(n=>!current.actions.has(n)),bones:current.bones,skins:current.skins,action:current.action.getClip().name,animationTime:current.action.time}:{active:false}};
}
const api={inspect,create,required,optional};globalThis.__aysuCharacter61=api;if(typeof module!=='undefined')module.exports=api;
})();