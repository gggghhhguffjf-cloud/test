import zipfile,io,re
from pathlib import Path
from PIL import Image,ImageFilter
root=Path('release')
with zipfile.ZipFile(io.BytesIO(Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes())) as z:
    assert z.testzip() is None
    z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '4.9.1' in s and '__aysuRegion' in s
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a))
    s=s.replace(a,b)
sub('wheel.rotation.y = wheel.position.z > 0 ? dynamics.steer : 0;', 'wheel.rotation.y = (wheel.userData.importedWheel ? wheel.userData.front : wheel.position.z > 0) ? dynamics.steer : 0;')
# Keep the original facial proportions and UV atlas. Avoid filtering the face as a repeated terrain map.
pattern=r'(t\.anisotropy\s*=\s*Math\.max\(1,\s*Math\.min\(renderer\.capabilities\.getMaxAnisotropy\(\),\s*(?:base_2\.)?opt\.anisotropy\s*\|\|\s*1\)\);)'
s,n=re.subn(pattern,r'\1\n        if(f==="face.webp"){t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.userData.faceDetail=true;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.needsUpdate=true;}',s);assert n==1,n
# Prevent the global preset updater from undoing the face-specific filter.
pattern=r'(if\s*\(m\[k\]\.anisotropy\s*!==\s*n\)\s*\{)'
s,n=re.subn(pattern,r'if (!m[k].userData.faceDetail && m[k].anisotropy !== n) {',s);assert n==1,n
# Correct overly reflective / noisy facial bump; do not invent new facial features.
pattern=r'(map:\s*face,\s*roughness:\s*0\.71,\s*side:\s*T\.DoubleSide,\s*bumpMap:\s*face,\s*bumpScale:\s*)0\.065'
s,n=re.subn(pattern,r'\g<1>0.025',s);assert n==1,n
p.write_text(s.replace('4.9.1','4.9.2'))
p=root/'index.html';s=p.read_text();assert '4.9.1' in s;p.write_text(s.replace('4.9.1','4.9.2'))
p=root/'assets/face.webp'
im=Image.open(p).convert('RGB');size=im.size
im.filter(ImageFilter.UnsharpMask(radius=1.05,percent=85,threshold=3)).save(p,format='WEBP',lossless=True)
assert Image.open(p).size==size
print('Face atlas: original resolution preserved',size)
