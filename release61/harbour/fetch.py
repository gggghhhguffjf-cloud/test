"""Get the pinned upstream models into an external scratch folder. Not needed at game build time."""
from pathlib import Path
import json,hashlib,sys,subprocess
from concurrent.futures import ThreadPoolExecutor
target=Path(sys.argv[1])
manifest=json.loads((Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).with_name('sources.json')).read_text())
def fetch(entry):
    path,(url,sha)=entry
    assert not Path(path).is_absolute() and '..' not in Path(path).parts
    assert url.startswith(('https://dl.polyhaven.org/','https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/'))
    file=target/path
    if not file.is_file():
        file.parent.mkdir(parents=True,exist_ok=True)
        part=file.with_suffix(file.suffix+'.part')
        subprocess.run(['curl','-fsSL','--max-time','90','--retry','2',url,'-o',str(part)],check=True)
        assert hashlib.sha256(part.read_bytes()).hexdigest()==sha,path
        part.rename(file)
    assert hashlib.sha256(file.read_bytes()).hexdigest()==sha,path
with ThreadPoolExecutor(4) as pool:list(pool.map(fetch,manifest.items()))
print('Verified',len(manifest),'source files')
