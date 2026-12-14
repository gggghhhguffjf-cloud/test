import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Khronos Car Concept (CC BY 4.0). Convert the imported mesh into the
// existing vehicle rig; do not replace simulation, collision or saves.
let parts=null, loading=null;
const status={ready:false,created:0,live:0,triangles:0,error:null};
const wheels=['WheelFrontL','WheelFrontR','WheelRearL','WheelRearR'];
function build(source){
  source.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(source);
  const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
  if(!Number.isFinite(size.z)||size.z<=size.x||size.y<.5)throw Error('Unexpected vehicle dimensions '+size.toArray());
  const sx=1.90/size.x,sy=1.46/size.y,sz=4.60/size.z;
  const normalization=new T.Matrix4().makeScale(sx,sy,sz).multiply(new T.Matrix4().makeTranslation(-center.x,-bounds.min.y,-center.z));
  const pivots=new Map(), groupMap=new Map();
  for(const name of wheels){
    const node=source.getObjectByName(name);
    if(!node)throw Error('Missing wheel '+name);
    const p=node.getWorldPosition(new T.Vector3()).applyMatrix4(normalization);
    pivots.set(name,p);
  }
  source.traverse(o=>{
    if(!o.isMesh||!o.geometry?.attributes.position)return;
    if(/license plate|logo|badge/i.test(o.name))return;
    if(Array.isArray(o.material))throw Error('Multiple materials on single primitive');
    let owner='',p=o;
    while(p){if(wheels.includes(p.name)){owner=p.name;break;}p=p.parent;}
    const material=o.material;
    const key=owner+'|'+material.uuid;
    if(!groupMap.has(key))groupMap.set(key,{owner,material,geos:[]});
    // Build plain contiguous vertex arrays, preserving both texture UV sets.
    const sourceGeo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    const geo=new T.BufferGeometry();
    const n=sourceGeo.attributes.position.count;
    for(const [name,dim] of [['position',3],['normal',3],['uv',2],['uv1',2]]){
      const a=sourceGeo.getAttribute(name)|| (name==='uv1'?sourceGeo.getAttribute('uv'):null);
      if(!a&&name==='normal')throw Error('Missing normals');
      const arr=new Float32Array(n*dim);
      if(a)for(let i=0;i<n;i++){arr[i*dim]=a.getX(i);arr[i*dim+1]=a.getY(i);if(dim===3)arr[i*dim+2]=a.getZ(i);}
      geo.setAttribute(name,new T.BufferAttribute(arr,dim));
    }
    if(owner){
      // Align the authored wheel axle BEFORE nonuniform body normalization.
      const pivot=source.getObjectByName(owner).getWorldPosition(new T.Vector3());
      geo.applyMatrix4(o.matrixWorld);
      geo.translate(-pivot.x,-pivot.y,-pivot.z);
      if(owner.startsWith('WheelFront'))geo.rotateY(Math.PI/6);
      geo.scale(sx,sy,sy);
    }else geo.applyMatrix4(new T.Matrix4().multiplyMatrices(normalization,o.matrixWorld));
    sourceGeo.dispose();
    groupMap.get(key).geos.push(geo);status.triangles+=n/3;
  });
  if(status.triangles<10000)throw Error('Unexpected low-detail model');
  const meshes=[...groupMap.values()].map(({owner,material,geos})=>{
    const geo=mergeGeometries(geos);if(!geo)throw Error('Could not merge vehicle geometry');
    geos.forEach(g=>g.dispose());geo.computeBoundingSphere();
    return {owner,material,geo};
  });
  return {meshes,pivots};
}
async function prepare(){
  if(parts)return true;
  if(!loading)loading=new GLTFLoader().loadAsync('assets/models/car-concept.glb').then(gltf=>{
    parts=build(gltf.scene);status.ready=true;return true;
  }).catch(err=>{status.error=String(err);console.warn('Vehicle model fallback',err);return false;});
  return loading;
}
function make(color,env,kind,live){
  if(!parts||kind!=='sedan')return null;
  const root=new T.Group(),groups=new Map(),mats=new Map();
  let paint=null;const lights={front:[],rear:[],turn:[]};
  for(const [name,p] of parts.pivots){
    const group=new T.Group();group.name='wheel';group.position.copy(p);group.userData={restY:p.y,importedWheel:true,front:name.startsWith('WheelFront')};
    const axle=new T.Group();group.add(axle);groups.set(name,axle);root.add(group);
  }
  for(const item of parts.meshes){
    let mat=mats.get(item.material);
    if(!mat){
      mat=item.material.clone();
      const name=mat.name||'';
      if(/^Paint 1/i.test(name)){mat.color.set(color);mat.roughness=Math.max(.25,mat.roughness);mat.metalness=Math.min(.65,mat.metalness);paint=mat;}
      if(/^Paint 2/i.test(name)){mat.color.set(0x24282c);}
      // Keep the existing scene's reflected lighting for bodywork and glass.
      if(env&&mat.isMeshStandardMaterial){mat.envMap=env;mat.envMapIntensity=.48;}
      if(/^Glass$/i.test(name)){mat.transmission=0;mat.transparent=true;mat.opacity=.38;mat.depthWrite=false;mat.roughness=.18;mat.metalness=.04;mat.envMapIntensity=.22;mat.color.setHex(0x91a8b7);}
      if(/Headlight/i.test(name))lights.front.push(mat);
      if(/Brakelight/i.test(name))lights.rear.push(mat);
      if(/Signallight/i.test(name))lights.turn.push(mat);
      mats.set(item.material,mat);
    }
    const mesh=new T.Mesh(live&&!item.owner?item.geo.clone():item.geo,mat);
    mesh.userData.damageable=!item.owner&&/^Paint [12]/i.test(mat.name||'');
    mesh.castShadow=!mat.transparent;mesh.receiveShadow=true;
    (groups.get(item.owner)||root).add(mesh);
  }
  if(!paint){paint=new T.MeshStandardMaterial({color});}
  root.userData.paint=paint;
  root.userData.importedCar=true;
  root.userData.lights=(brake,dir,t,day)=>{
    const front=(root.userData.damageZones||[]).filter(v=>v.z>1).reduce((a,v)=>Math.max(a,v.power),0);
    const rear=(root.userData.damageZones||[]).filter(v=>v.z< -1).reduce((a,v)=>Math.max(a,v.power),0);
    for(const m of lights.front){m.emissive?.setHex(0xfff4d7);m.emissiveIntensity=(.45+1.8*(1-day))*(1-.85*front);}
    for(const m of lights.rear){m.emissive?.setHex(0xff2010);m.emissiveIntensity=(brake?3:0.65)*(1-.8*rear);}
    for(const m of lights.turn){m.emissive?.setHex(0xff9b10);m.emissiveIntensity=dir&&t%.81<.42?2:0;}
  };
  status.created++;if(live)status.live++;
  return root;
}
globalThis.__aysuCar48={prepare,make,status};
