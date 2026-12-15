"""Vendor exact Three r180 GLTF loader only for explicit user-selected local assets.
No reference photo or character data is sent to third party services.
"""
from pathlib import Path
import io,json,tarfile,urllib.request,hashlib,base64
version='0.180.0'
base=Path('release/assets/vendor/three');base.mkdir(parents=True,exist_ok=True)
with urllib.request.urlopen('https://registry.npmjs.org/three/'+version,timeout=30) as f:meta=json.load(f)
assert meta['version']==version and meta['dist']['tarball']=='https://registry.npmjs.org/three/-/three-'+version+'.tgz'
with urllib.request.urlopen(meta['dist']['tarball'],timeout=60) as f:raw=f.read()
algo,encoded=meta['dist']['integrity'].split('-',1)
assert algo=='sha512' and hashlib.sha512(raw).digest()==base64.b64decode(encoded)
with tarfile.open(fileobj=io.BytesIO(raw),mode='r:gz') as t:
 for item in t.getmembers():
  if not item.isfile():continue
  path=Path(item.name).relative_to('package')
  if str(path) not in ('LICENSE','build/three.module.js','build/three.core.js') and not str(path).startswith('examples/jsm/'):continue
  assert '..' not in path.parts and not path.is_absolute()
  dest=base/path;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(t.extractfile(item).read())
assert (base/'examples/jsm/loaders/GLTFLoader.js').is_file()
print('Vendored Three.js 0.180.0 GLTFLoader and MIT license')
