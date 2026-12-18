"""Compare stationary RAF runs without substituting CPU time or omitting hangs."""
from pathlib import Path
import json, math, statistics, sys


def describe(xs):
    if not xs:
        return None
    seq=sorted(xs)
    def quantile(frac):
        return round(seq[math.ceil(len(seq)*frac)-1],3)
    return dict(samples=len(seq),mean=round(statistics.mean(seq),3),
                p50=quantile(.5),p95=quantile(.95),p99=quantile(.99),peak=round(seq[-1],3))


def load(path):
    log=json.loads(Path(path).read_text())
    frames=log['frames']
    if len(frames)<100 or any(r['rafMs']<=0 or not math.isfinite(r['rafMs']) or r['drawCalls']<=0 for r in frames):
        raise ValueError('Invalid intervals, too few samples or empty scene: '+path)
    if any(abs(r[k]-frames[0][k])>.02 for r in frames for k in ('x','z')):
        raise ValueError('Not a stationary run: '+path)
    hardware=log['hardware']
    signature=dict(samples=len(frames),x=frames[0]['x'],z=frames[0]['z'],
                   measurement=log.get('measurement'),
                   **{k:hardware[k] for k in ('api','renderer','width','height')})
    ms=sorted(r['rafMs'] for r in frames)
    fps=1000/statistics.mean(ms)
    low=1000/statistics.mean(ms[-math.ceil(len(ms)/100):])
    summary=dict(revision=log.get('sourceRevision') or log['revision'],
                 fps=round(fps,3),low1=round(low,3),over50=sum(x>50 for x in ms),
                 over100=sum(x>100 for x in ms),programGrowth=sum(r['shaderPrograms'] or 0 for r in frames),
                 queuePeak=max((r.get('loadQueue') or 0) for r in frames))
    for name in ('rafMs','cpuMs','gpuMs','triangles','drawCalls','heap','activeNPCs','trafficCount'):
        summary[name]=describe([r[name] for r in frames if r.get(name) is not None])
    summary['stages']={stage:describe([r['stages'][stage] for r in frames if stage in r.get('stages',{})])
                        for stage in sorted(set().union(*(r.get('stages',{}) for r in frames)))}
    summary['slowest']=[{k:r.get(k) for k in ('at','rafMs','cpuMs','gpuMs','drawCalls','triangles','shaderPrograms','loadQueue')}
                        for r in sorted(frames,key=lambda r:-r['rafMs'])[:5]]
    return signature,summary


if __name__=='__main__':
    if len(sys.argv)<3:
        raise SystemExit('Usage: compare-frames.py baseline.json candidate.json [other.json ...]')
    pairs=[load(name) for name in sys.argv[1:]]
    sig,baseline=pairs[0]
    if any(s!=sig for s,r in pairs):
        raise ValueError('Incompatible samples, capture protocol, coordinates, viewport or renderer')
    for _,r in pairs[1:]:
        r['delta']={key:round(r[key]-baseline[key],3) for key in ('fps','low1')}
        for metric,part in [('rafMs','p99'),('rafMs','p95'),('cpuMs','mean'),('gpuMs','mean'),('drawCalls','mean'),('triangles','mean')]:
            if r[metric] and baseline[metric]:
                r['delta'][metric+'.'+part]=round(r[metric][part]-baseline[metric][part],3)
    print(json.dumps(dict(protocol=sig,runs=[r for _,r in pairs]),indent=2,ensure_ascii=False))
