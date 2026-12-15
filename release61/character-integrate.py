from pathlib import Path
import re
p=Path('release/game.js');s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
sub('    scene.add(player.root, personal);','    scene.add(player.root, personal);\n    const character61=globalThis.__aysuCharacter61.create(T,player,base_2.g,base_2.state,base_2.toast,renderer,scene,cam);globalThis.__aysuCharacter61Active=character61;')
sub('        perf.renderStart(renderer);','        character61.tick(dt);\n        perf.renderStart(renderer);')
# File chooser remains attached to the live player rather than a separate model viewer.
p.write_text(s)
p=Path('release/index.html');s=p.read_text()
s,n=re.subn(r'(<script src="game\.js[^"]*"></script>)',r'<script src="assets/character61.js"></script>\1',s);assert n==1
assert '<head>' in s or '<head ' in s
s,n=re.subn(r'(<head[^>]*>)',r'\1<script type="importmap">{"imports":{"three":"./assets/vendor/three/build/three.module.js"}}</script>',s,count=1);assert n==1
p.write_text(s)
Path('release/assets/character61.js').write_bytes(Path('release61/character.js').read_bytes())
print('Local rigged character importer linked to the actual player and animation loop')
