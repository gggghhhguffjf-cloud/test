from pathlib import Path
p=Path('release/game.js')
s=p.read_text()
# Instrument real WebGL calls and CPU stages, not inferred GPU time.
marker='brand();\nmenu();\nrequestAnimationFrame(frame);'
assert s.count(marker)==1
s=s.replace(marker,'window.__qa={g:base_1.g,state:base_1.state,opt:base_1.opt,presets:base_1.presets,keys:base_1.keys};\n'+marker)
p.write_text(s)
