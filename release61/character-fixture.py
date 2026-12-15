"""Generate a tiny valid skinned GLB only for importer integration tests.
Never include this fixture in the published game or use it as Otabek's model.
"""
import json,struct
from pathlib import Path
buf=bytearray();views=[];accessors=[]
def accessor(vals,fmt,component,kind,count,lo=None,hi=None):
 while len(buf)%4:buf.append(0)
 start=len(buf);buf.extend(struct.pack('<'+fmt*len(vals),*vals))
 vi=len(views);views.append({'buffer':0,'byteOffset':start,'byteLength':len(buf)-start})
 a={'bufferView':vi,'componentType':component,'count':count,'type':kind}
 if lo is not None:a.update(min=lo,max=hi)
 accessors.append(a);return len(accessors)-1
pos=accessor([-.2,0,0,.2,0,0,0,1.78,0],'f',5126,'VEC3',3,[-.2,0,0],[.2,1.78,0])
joints=accessor([0,0,0,0]*3,'B',5121,'VEC4',3)
weights=accessor([1.,0,0,0]*3,'f',5126,'VEC4',3)
index=accessor([0,1,2],'H',5123,'SCALAR',3)
inv=accessor([1.,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]*15,'f',5126,'MAT4',15)
time=accessor([0.,1.],'f',5126,'SCALAR',2,[0],[1])
rot=accessor([0.,0,0,1,0,.01,0,.99995],'f',5126,'VEC4',2)
nodes=[{'name':'FixtureRoot','children':[1,2]},{'name':'FixtureMesh','mesh':0,'skin':0}]+[{'name':'TestBone'+str(i),'children':[i+3]} if i<14 else {'name':'TestBone14'} for i in range(15)]
doc={'asset':{'version':'2.0','generator':'Aysu private rig test fixture'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'buffers':[{'byteLength':len(buf)}],'bufferViews':views,'accessors':accessors,'materials':[{'pbrMetallicRoughness':{'baseColorFactor':[.6,.5,.4,1],'metallicFactor':0,'roughnessFactor':.8}}],'meshes':[{'primitives':[{'attributes':{'POSITION':pos,'JOINTS_0':joints,'WEIGHTS_0':weights},'indices':index,'material':0}]}],'skins':[{'joints':list(range(2,17)),'inverseBindMatrices':inv,'skeleton':2}],'animations':[{'name':n,'samplers':[{'input':time,'output':rot,'interpolation':'LINEAR'}],'channels':[{'sampler':0,'target':{'node':2,'path':'rotation'}}]} for n in ['idle','walk','run','jump','drive']]}
raw=json.dumps(doc,separators=(',',':')).encode();raw+=b' '*((-len(raw))%4);buf+=bytes((-len(buf))%4)
glb=struct.pack('<III',0x46546c67,2,12+8+len(raw)+8+len(buf))+struct.pack('<II',len(raw),0x4e4f534a)+raw+struct.pack('<II',len(buf),0x004e4942)+buf
Path('fixture61.glb').write_bytes(glb)
