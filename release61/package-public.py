"""Write static files only to the two existing Render inputs in an isolated
deployment worktree. No commit, push, network access or environment values."""
import hashlib, io, json, re, sys, zipfile
from pathlib import Path

def digest(buf):
    return hashlib.sha256(buf).hexdigest()

if len(sys.argv)!=3:
    raise SystemExit('Usage: python release61/package-public.py FULL_SHA /path/to/isolated-main-worktree')
sha,dest=sys.argv[1],Path(sys.argv[2]).resolve()
root=Path('release')
assert dest!=Path('.').resolve() and (dest/'.git').is_file()
assert re.fullmatch('[a-f0-9]{40}',sha) and (root/'build-revision.txt').read_text().strip()==sha
manifest=json.loads((root/'checksums.json').read_text())
assert {'build-revision.txt','game.js','index.html','assets/cover.webp','assets/life50.js','assets/grid61.js'}<=manifest.keys()
names=sorted([*manifest,'checksums.json'])
assert not any(p.is_symlink() for p in root.rglob('*'))
assert set(names)=={p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file()}
base={'build-revision.txt','checksums.json','game.js','index.html','style.css','licenses.txt','compare/index.html'}
base.update("compare/"+period+"-"+place+".webp" for period in ("before","after") for place in ("street","portrait","alley","garage","crossing","night","lake"))
parts=[dest/('aysu-452-web-part0'+str(i)+'.bin') for i in (1,2)]
assert all(p.is_file() and not p.is_symlink() for p in parts)
buf=io.BytesIO()
with zipfile.ZipFile(buf,'w') as out:
    for name in names:
        assert name in base or name.startswith('assets/')
        assert not any(x.startswith('.') for x in Path(name).parts)
        data=(root/name).read_bytes()
        assert name=='checksums.json' or digest(data)==manifest[name],name
        info=zipfile.ZipInfo(name,(2026,1,1,0,0,0))
        info.external_attr=0o100644<<16
        out.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
raw=buf.getvalue()
mid=len(raw)//2
assert mid+1<100*1024**2
for path,chunk in zip(parts,[raw[:mid],raw[mid:]]):
    tmp=path.with_suffix('.bin.new')
    with tmp.open('xb') as stream:
        stream.write(chunk)
    tmp.replace(path)
joined=b''.join(p.read_bytes() for p in parts)
assert joined==raw
with zipfile.ZipFile(io.BytesIO(joined)) as packed:
    assert packed.namelist()==names
    for name in names:
        assert packed.read(name)==(root/name).read_bytes(),name
print(json.dumps(dict(revision=sha,files=len(names),zip=digest(raw),bytes=len(raw),
                      parts={p.name:digest(p.read_bytes()) for p in parts}),indent=2))
