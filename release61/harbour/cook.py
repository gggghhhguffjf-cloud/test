"""Blender 4.3 offline mesh cooker. No Blender dependency at runtime.
Run from repo: blender -b -t 2 -P release61/harbour/cook.py -- ../models04
"""
import sys,json,struct,subprocess,bpy
from pathlib import Path
from collections import defaultdict
from mathutils import Matrix

root=Path(sys.argv[sys.argv.index('--')+1]).resolve()
out=Path(__file__).parent
def load(path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(root/path))
    return [o for o in bpy.context.scene.objects if o.type=='MESH']

def simplify(o,ratio):
    if ratio>=1:return o.data
    dec=o.modifiers.new('Screen budget','DECIMATE')
    dec.ratio=max(12/max(12,len(o.data.polygons)),ratio)
    dec.use_collapse_triangulate=True
    return o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()

def collect(o,ratio,profile,extra=None):
    mat=(extra if extra is not None else Matrix.Identity(4))@o.matrix_world
    geom=simplify(o,ratio)
    geom.calc_loop_triangles()
    normal=mat.to_3x3().inverted().transposed()
    uv=geom.uv_layers.active
    faces=[profile(o,s.material.name) for s in o.material_slots]
    for face in geom.loop_triangles:
        batch=faces[face.material_index]
        if not batch:continue
        for i in face.loops:
            v=geom.loops[i]
            p=mat@geom.vertices[v.vertex_index].co
            q=(normal@geom.corner_normals[i].vector).normalized()
            u,w=uv.data[i].uv if uv else (0,0)
            yield batch,(p.x,p.z,-p.y,q.x,q.z,-q.y,u,1-w)

class Bundle:
    def __init__(self):
        self.data=bytearray()
        self.models={}
        self.maps={}
    def append(self,b):
        while len(self.data)%4:self.data.append(0)
        start=len(self.data)
        self.data.extend(b)
        return [start,len(b)]
    def texture(self,src,size):
        key=src.stem
        if key not in self.maps:
            b=subprocess.check_output(['convert',str(src),'-resize',str(size)+'x'+str(size)+'>','-strip','-quality','85','webp:-'])
            assert b[:4]==b'RIFF'
            self.maps[key]=self.append(b)
        return key
    def mesh(self,key,streams,materials,origin=True):
        parts=defaultdict(list)
        for stream in streams:
            for name,row in stream:parts[name].append(row)
        bounds=[[op(v[i] for arr in parts.values() for v in arr) for i in range(3)] for op in (min,max)]
        size=[b-a for a,b in zip(*bounds)]
        off=[(a+b)/2 for a,b in zip(*bounds)] if origin else [0,0,0]
        if origin:off[1]=bounds[0][1]
        meta=self.models[key]=dict(size=size,parts=[])
        for name,points in parts.items():
            verts={}
            idx=[]
            for x,y,z,nx,ny,nz,u,v in points:
                vertex=struct.pack('<fffhhhhee',x-off[0],y-off[1],z-off[2],round(nx*32767),round(ny*32767),round(nz*32767),0,u,v)
                idx.append(verts.setdefault(vertex,len(verts)))
            assert 0<len(verts)<65536
            meta['parts'].append(dict(material=name,maps=materials.get(name,[]),
                vertices=self.append(b''.join(verts)),index=self.append(struct.pack('<%dH'%len(idx),*idx))))
        print('Packed',key,sum(p['index'][1]//6 for p in meta['parts']),[round(v,2) for v in size],flush=True)
    def save(self,file):
        h=json.dumps(dict(models=self.models,maps=self.maps),separators=(',',':')).encode()
        h+=b' '*(-len(h)%4)
        (out/file).write_bytes(struct.pack('<I',len(h))+h+self.data)

def harbour():
    b=Bundle()
    # ratios are applied per object to keep handles, chains and lamp housings
    items={'painted_wooden_bench':1,'street_lamp_01':.078,'fire_hydrant':.064,
        'horse_statue_01':.4,'bronze_whale_statue':1,'bronze_ray_statue':1,'concrete_cat_statue':.43,
        'CoffeeCart_01':.36,'planter_box_01':.19,'wooden_crate_01':.24,'barrel_03':.62,
        'flower_gazania':.19,'outdoor_table_chair_set_01':.39,'metal_trash_can':.24,'rock_09':.14}
    for name,ratio in items.items():
        src=Path(name,'model.gltf')
        graph=json.loads((root/src).read_text())
        objects=load(src)
        def enabled(o):
            if '_aged' in o.name or '_rust' in o.name:return False
            return name!='flower_gazania' or 'gazania_h' in o.name
        materials={}
        for m in graph['materials']:
            tag=m['name']
            if '_aged' in tag or '_rust' in tag:continue
            pbr=m.get('pbrMetallicRoughness',{})
            maps=materials[tag]=[]
            for i,t in enumerate((pbr.get('baseColorTexture'),m.get('normalTexture'),pbr.get('metallicRoughnessTexture'))):
                if not t:break
                uri=graph['images'][graph['textures'][t['index']]['source']]['uri']
                maps.append(b.texture(root/name/uri,[768,512,384][i]))
        def profile(o,tag):return tag.replace('.001','')
        b.mesh(name,[collect(o,ratio,profile) for o in objects if enabled(o)],materials)
    b.save('harbour.bin')

if __name__=='__main__':harbour()
