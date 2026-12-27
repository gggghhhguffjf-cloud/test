import math,json,sys
from pathlib import Path
from statistics import mean
def measure(path):
 d=json.loads(Path(path).read_text())
 frames=d['frames']
 t=sorted(r['rafMs'] for r in frames)
 n=len(t)
 assert n and min(t)>0
 def avg(key):
    vals=[r[key] for r in frames if isinstance(r.get(key),(int,float))]
    return round(mean(vals),3) if vals else None
 return dict(rev=d['revision'][:7],n=n,fps=round(1000/mean(t),3),
    low1=round(1000/mean(t[-math.ceil(.01*n):]),3) if n>=100 else None,
    p50=t[math.ceil(.5*n)-1],p95=t[math.ceil(.95*n)-1],p99=t[math.ceil(.99*n)-1],
    calls=avg('drawCalls'),tri=round(avg('triangles')),cpu=avg('cpuMs'),gpu=avg('gpuMs'))
if __name__=='__main__':
 for p in sys.argv[1:]:
    print(p,measure(p))
