import zipfile,io,re
from pathlib import Path
root=Path('release')
with zipfile.ZipFile(io.BytesIO(Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes())) as z:
 assert z.testzip() is None
 z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '4.9.2' in s
# preserve save keys and asset names; change displayed Russian name including inflection
for a,b in [('Дамира','Отабека'),('Дамиру','Отабеку'),('Дамиром','Отабеком'),('Дамире','Отабеке'),('Дамир','Отабек')]:
 s=s.replace(a,b)
# Add runtime integration at entry point, using original state and UI.
marker='brand();\nmenu();\nrequestAnimationFrame(frame);'
assert s.count(marker)==1
s=s.replace(marker,"globalThis.__aysuLife50?.attach({g:()=>base_1.g,state:base_1.state,opt:base_1.opt});\n"+marker)
# Hide the entire pedestrian rig while driving, independently of camera.
# Use actual world actor from the source via runtime traversal in the new module.
p.write_text(s.replace('4.9.2','5.0.0'))
p=root/'index.html';s=p.read_text();assert '4.9.2' in s
s=s.replace('4.9.2','5.0.0').replace('Дамира','Отабека').replace('Дамир','Отабек')
s,n=re.subn(r'<script src="game\.js[^"]*"></script>','<script src="assets/life50.js?v=5.0.0"></script><script src="game.js?v=5.0.0"></script>',s);assert n==1
p.write_text(s)
(root/'assets/life50.js').write_bytes(Path('release50/life.js').read_bytes())
