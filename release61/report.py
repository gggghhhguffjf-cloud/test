"""Print actual rendered-frame statistics. Do not treat small samples as tail percentiles."""
import json,math,os,statistics,sys
from pathlib import Path
for name in sys.argv[1:]:
    report=json.loads(Path(name).read_text())
    if 'GITHUB_SHA' in os.environ:assert report.get('revision')==os.environ['GITHUB_SHA']
    rows=report['frames']
    assert len(rows)>2 and all(math.isfinite(r['rafMs']) and r['rafMs']>0 and r['drawCalls']>0 for r in rows)
    ms=sorted(r['rafMs'] for r in rows)
    def low(n):
        return round(1000/statistics.mean(ms[-math.ceil(len(ms)/n):]),3) if len(ms)>=n else None
    print(json.dumps(dict(file=name,revision=report.get('revision'),gpu=report['hardware']['renderer'],n=len(rows),
        fps=round(1000/statistics.mean(ms),3),low1=low(100),low01=low(1000),
        p95=round(ms[math.ceil(.95*len(ms))-1],2),p99=round(ms[math.ceil(.99*len(ms))-1],2),
        calls=round(statistics.mean(r['drawCalls'] for r in rows),2),peak=max(r['drawCalls'] for r in rows),
        lost=rows[-1].get('movement',{}).get('dropped')),ensure_ascii=False))
