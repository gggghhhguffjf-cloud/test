"""One reproducible browser candidate for CI, integration and Render staging."""
import hashlib, json, os, re, subprocess, sys
from pathlib import Path


def run(*args):
    subprocess.run(args,check=True)

def revision():
    manifest=Path('release61/deploy-manifest.json')
    if manifest.is_file():
        plan=json.loads(manifest.read_text())
        sha=os.environ.get('AYSU_WORLD61_RELEASE_SHA','')
        if not re.fullmatch('[a-f0-9]{40}',sha) or plan['source']!=sha:
            raise ValueError('Render revision differs from deployment manifest')
        for name,digest in plan['files'].items():
            if hashlib.sha256(Path(name).read_bytes()).hexdigest()!=digest:
                raise ValueError('Wrong build input '+name)
        return sha
    sha=subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip()
    if os.getenv('GITHUB_SHA',sha)!=sha:
        raise ValueError('Checkout does not match triggering commit')
    return sha

def finish(sha):
    for part in ('release61/integrate','release61/character-integrate','release61/vendor_character','performance/instrument'):
        run(sys.executable,part+'.py')
    out=Path('release')
    index=out/'index.html'
    html=re.sub(r'(<script src="[^"?]+)(?:\?[^"]*)?"',lambda m:m[1]+'?v='+sha+'"',index.read_text())
    index.write_text(html.replace('window.publicGame=true','window.publicGame=true;window.__aysuRevision="'+sha+'"'))
    (out/'build-revision.txt').write_text(sha+'\n')
    hashes={str(p.relative_to(out)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(out.rglob('*')) if p.is_file() and p.name!='checksums.json'}
    (out/'checksums.json').write_text(json.dumps(hashes,sort_keys=True))
    print('6.1 candidate',sha,len(hashes),'files',hashes['game.js'])

if __name__=='__main__':
    # In Render's existing command the first four build steps have already run.
    if '--finish' not in sys.argv:
        if Path('release').exists():
            raise SystemExit('Build requires a clean output directory. Move the existing release aside first.')
        for part in ('release60p2/performance','release60p2/integrate','performance/warmup','performance/runtime'):
            run(sys.executable,part+'.py')
    finish(revision())
