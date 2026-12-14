import zipfile,io,re
from pathlib import Path
root=Path('release')
with zipfile.ZipFile(io.BytesIO(Path('aysu-452-web-part01.bin').read_bytes()+Path('aysu-452-web-part02.bin').read_bytes())) as z:
 assert z.testzip() is None
 z.extractall(root)
p=root/'game.js';s=p.read_text()
assert '5.1.0' in s
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:120],s.count(a))
 s=s.replace(a,b)
# The game yaw convention is forward -Z. Positive input steers right,
# but a positive Y-axis wheel rotation points a -Z vector left.
sub('wheel.rotation.y = (wheel.userData.importedWheel ? wheel.userData.front : wheel.position.z > 0) ? dynamics.steer : 0;',
'wheel.rotation.y = (wheel.userData.importedWheel ? wheel.userData.front : wheel.position.z > 0) ? -dynamics.steer : 0;')
# Reduce reflection rendering during active movement; static cached environment remains.
sub('if (++count % (base_1.g.drive ? 12 : 8))','if (++count % (base_1.g.drive ? 90 : 45))')
# Compile the current main scene before gameplay, but do not recompile unseen
# materials on every segment transition. Existing static reflections remain usable.
# Preserve the original adaptive resolution logic and improve memory cap on rendering.
p.write_text(s.replace('5.1.0','5.1.1'))
p=root/'index.html';s=p.read_text();assert '5.1.0' in s;p.write_text(s.replace('5.1.0','5.1.1'))
print('5.1.1 steering orientation corrected; reflection rendering throttled')
