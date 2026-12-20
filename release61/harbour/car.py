"""Rebuild the central-drive GT using Blender and the licensed Car Concept mesh."""
from pathlib import Path
import sys, math
sys.path.insert(0,str(Path(__file__).parent))
from cook import load, collect, Bundle, Matrix

paints={'Paint 1 Carmine':'body','Paint 2 Carmine':'carbon','Glass':'glass',
    'Interior 3 Carmine':'leather','Interior 2':'leather','Mirror':'mirror',
    'Hardware':'alloy','Rim1':'alloy','Rim2':'graphite','Disc':'graphite',
    'Tireside':'rubber','Tiretread':'rubber','Brake':'brake',
    'Brakelight':'stop','Headlight':'beam','Signallight':'indicator'}
def parts(o):
    parent=o.parent
    corner=''
    axis=None
    if parent and parent.name.startswith('Wheel'):
        corner=parent.name[5]+parent.name[-1]+':'
        if corner.startswith('F'):
            pivot=parent.matrix_world.translation
            axis=Matrix.Translation(pivot)@Matrix.Rotation(math.pi/6,4,'Z')@Matrix.Translation(-pivot)
    def material(obj,m):
        return corner+paints.get(m,'trim')
    ratio=.34 if o.name.startswith('Body') else .19
    if 'Wipers' in o.name:ratio=.035
    if corner:ratio=.155 if 'Rim' in o.name else .1 if 'Pad' in o.name else .75
    for group,(x,y,z,a,b,c,u,v) in collect(o,ratio,material,axis):
        lift=1.025 if corner or y<.55 else 1.38
        y=y*1.025 if lift==1.025 else .55*1.025+(y-.55)*lift
        if y>.95:
            y+=.19*(y-.95)
            lift*=1.19
        if group=='indicator':group+=('L' if x>0 else 'R')
        nx,ny,nz=a/.866,b/lift,c/1.025
        l=math.hypot(nx,ny,nz) or 1
        yield group,(x*.866,y,(z-.24)*1.025,nx/l,ny/l,nz/l,0,0)

bundle=Bundle()
bundle.mesh('gt',[parts(o) for o in load('concept.glb')
                  if o.name not in ('License Plate','InteriorSteeringEmblem')],{},origin=False)
names={m['material'] for m in bundle.models['gt']['parts']}
for k in ('FL','FR','RL','RR'):
    assert k+':rubber' in names,names
bundle.save('concept.bin')
