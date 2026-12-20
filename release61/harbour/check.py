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
    print(file,len(meta['models']),'meshes',tris,'triangles',len(data),'bytes')
    return meta
if __name__=='__main__':
    for file in sys.argv[1:]:validate(file)
