"""Validate the self-contained packed model stream before it enters a release."""
import json,math,struct,sys
from pathlib import Path
def validate(file):
    data=Path(file).read_bytes()
    h=struct.unpack_from('<I',data)[0]
    meta=json.loads(data[4:h+4])
    src=data[h+4:]
    def view(pair):
        i,n=pair
        assert i%4==0 and i>=0 and n>0 and i+n<=len(src)
        return src[i:i+n]
    for entry in meta['maps'].values():
        tex=view(entry)
        assert tex[:4]==b'RIFF' and tex[8:12]==b'WEBP'
    tris=0
    for name,m in meta['models'].items():
        assert all(math.isfinite(s) and s>0 for s in m['size'])
        for p in m['parts']:
            assert all(t in meta['maps'] for t in p['maps'])
            v=view(p['vertices'])
            indices=view(p['index'])
            assert len(v)%24==0 and len(indices)%6==0
            assert max(memoryview(indices).cast('H'))<len(v)//24
            for row in struct.iter_unpack('<fffhhhhee',v):
                assert all(math.isfinite(x) for x in row)
            tris+=len(indices)//6
    if 'gt' in meta['models']:
        gt=meta['models']['gt']
        assert 1.9<gt['size'][0]<2.15 and 1.42<gt['size'][1]<1.50 and 4.4<gt['size'][2]<4.55
        parts={p['material']:p for p in gt['parts']}
        assert {'body','glass','leather','beam','stop','indicatorL','indicatorR','trim','carbon'}<=parts.keys()
        for axle,z in [('F',1.276),('R',-1.593)]:
            for side,sign in [('L',1),('R',-1)]:
                wheel=parts[axle+side+':rubber']
                x,y,depth=zip(*(r[:3] for r in struct.iter_unpack('<fffhhhhee',view(wheel['vertices']))))
                assert abs((min(x)+max(x))/2-sign*.848)<.012
                assert abs(min(y))<.003 and abs(max(y)-.788)<.004
                assert abs((min(depth)+max(depth))/2-z)<.004
        assert tris<50000 and len(data)<1500000
    elif 'classic_laptop' in meta['models']:
        assert len(meta['models'])==26 and tris<50000 and len(data)<3300000
        assert all(any(part['maps'] for part in model['parts']) for model in meta['models'].values())
    else:
        assert len(meta['models'])==15 and tris<50000 and len(data)<3500000
        assert all(part['maps'] or part['material']=='CoffeeCart_01_mugs'
                   for model in meta['models'].values() for part in model['parts'])
    print(file,len(meta['models']),'meshes',tris,'triangles',len(data),'bytes')
    return meta
if __name__=='__main__':
    for file in sys.argv[1:]:validate(file)
