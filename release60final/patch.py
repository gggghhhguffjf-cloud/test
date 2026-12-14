from pathlib import Path
root=Path('release');p=root/'game.js';s=p.read_text()
def sub(a,b):
 global s
 assert s.count(a)==1,(a[:150],s.count(a))
 s=s.replace(a,b)
# Witness information is required for dispatch; an unseen incident is not a reported crime.
sub("    const caller = witness?.name || driver?.name || local?.name || 'Очевидец';",
"    if(!witness && !driver && !local)return;\n    const caller = witness?.name || driver?.name || local?.name || 'Очевидец';")
sub('    c.expiresAt=Date.now()+180000;','    globalThis.__aysuWantedFinal.start(c);')
# Existing police.update sees the compatible derived expiresAt field.
a=s.index('function frame(t) {')
assert s.count('function frame(t) {')==1
s=s[:a]+"""const wantedClockFinal=globalThis.__aysuWantedFinal.clock();
document.addEventListener('visibilitychange',()=>wantedClockFinal.suspend());
"""+s[a:]
a=s.index('function frame(t) {')
b=s.index('gamepadInput();',a)+len('gamepadInput();')
s=s[:b]+"""
    wantedClockFinal.step(base_1.g.incident,base_1.state.mode==='play'&&!base_1.state.panel&&!document.hidden);
"""+s[b:]
p.write_text(s)
# Execute placement repair before any regional geometry is created, preserve all building locations.
r=root/'assets/region49.js'
r.write_text(r.read_text()+'\n'+Path('release60final/layout-audit.js').read_text()+"""
globalThis.__aysuPlacementFinal=globalThis.__aysuLayoutAudit(globalThis.__aysuRegion,true);
if(globalThis.__aysuPlacementFinal.errors.length)throw new Error('Regional layout audit failed');
""")
(root/'assets/wanted-final.js').write_bytes(Path('release60final/wanted-clock.js').read_bytes())
p=root/'index.html';s=p.read_text();import re
s,n=re.subn(r'(<script src="game\.js[^"]*"></script>)',r'<script src="assets/wanted-final.js"></script>\1',s);assert n==1
p.write_text(s)
print('Final candidate: witness gate, active real-time wanted clock, regional placement repair')
