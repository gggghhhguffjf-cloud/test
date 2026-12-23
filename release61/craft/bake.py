"""Run in Blender 4.3 after ../harbour/fetch.py ../models06 sources.json."""
from pathlib import Path
import sys,struct,json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'harbour'))
import cook
from cook import load,collect,Bundle,root
cook.out=Path(__file__).resolve().parent
# Maximum triangles per prop. Repeated props use one GPU buffer per group.
targets=dict(sofa_02=2700,ArmChair_01=2000,painted_wooden_chair_01=900,wall_clock=1600,
 bar_chair_round_01=1600,WoodenTable_01=1100,GreenChair_01=1300,classic_laptop=2600,
 binder_notebook=900,cardboard_box_01=810,book_encyclopedia_set_01=3500,wine_bottles_01=2300,
 potted_plant_02=4100,desk_lamp_arm_01=2500,CashRegister_01=2300,croissant=1200,bananas=1200,
 wooden_bowl_01=810,Ukulele_01=2600,utility_box_01=1250,exterior_aircon_unit=1000,
 trashbag=600,russian_food_cans_01=1500,WetFloorSign_01=300,Avocado=700,Lantern=2200)

def source(name):
    if name not in ('Avocado','Lantern'):
        path=Path(name,'model.gltf')
        return path,json.loads((root/path).read_text())
    path=Path(name+'.glb')
    raw=(root/path).read_bytes()
    size=struct.unpack_from('<I',raw,12)[0]
    graph=json.loads(raw[20:20+size])
    data=memoryview(raw)[28+size:]
    for k,im in enumerate(graph['images']):
        view=graph['bufferViews'][im['bufferView']]
        start=view.get('byteOffset',0)
        im['uri']=name+str(k)+'.png'
        (root/im['uri']).write_bytes(data[start:start+view['byteLength']])
    return path,graph
b=Bundle()
for name,limit in targets.items():
    path,graph=source(name)
    def use(o):
        if name=='bananas':return o.name.startswith('bananas_bunch')
        if name=='wine_bottles_01':return 'bordeaux' in o.name
        if name=='exterior_aircon_unit':return 'rusted' not in o.name
        return True
    objects=[o for o in load(path) if use(o)]
    def profile(o,tag):return tag.removesuffix('.001') if tag.endswith('.001') and not any(m['name']==tag for m in graph['materials']) else tag
    required={profile(o,s.material.name) for o in objects for s in o.material_slots}
    materials={}
    for m in graph['materials']:
        tag=m['name']
        if tag not in required:continue
        pbr=m.get('pbrMetallicRoughness',{})
        maps=materials[tag]=[]
        for i,t in enumerate((pbr.get('baseColorTexture'),m.get('normalTexture'),pbr.get('metallicRoughnessTexture'))):
            if not t:break
            uri=graph['images'][graph['textures'][t['index']]['source']]['uri']
            res=640 if name in ('sofa_02','ArmChair_01','WoodenTable_01') else 448
            maps.append(b.texture(root/path.parent/uri,[res,256,192][i]))
    ratio=min(1,limit/sum(len(o.data.polygons) for o in objects))
    b.mesh(name,[collect(o,ratio,profile) for o in objects],materials)
    for part in b.models[name]['parts']:
        m=next(x for x in graph['materials'] if x['name']==part['material'])
        part['alpha']=m.get('alphaMode','OPAQUE')
        part['color']=m['pbrMetallicRoughness'].get('baseColorFactor',[1,1,1,1])
    assert any(p['maps'] for p in b.models[name]['parts']), name
b.save('craft.bin')
