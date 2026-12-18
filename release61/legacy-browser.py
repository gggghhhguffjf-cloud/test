"""Start the original published ZIP, then switch only the static files in one
isolated browser context. The production origin is fully intercepted offline."""
import io, json, mimetypes, os, zipfile
from pathlib import Path
from urllib.parse import urlsplit, unquote
from playwright.sync_api import sync_playwright

host='tihiy-bereg-aysu.onrender.com'
site='https://'+host+'/'
root=Path(os.environ.get('GAME_ROOT','release')).resolve()
out=Path(os.environ.get('RESULTS_DIR','world61-results'))
out.mkdir(exist_ok=True)
archive=zipfile.ZipFile(io.BytesIO(b''.join(p.read_bytes() for p in sorted(Path('.').glob('aysu-452-web-part*.bin')))))
upgraded=False
errors=[]
def route(r):
    url=urlsplit(r.request.url)
    if url.hostname!=host:
        r.abort()
        return
    name=unquote(url.path.lstrip('/')) or 'index.html'
    if '..' in name or not (root/name).resolve().is_relative_to(root):
        r.abort()
        return
    try:
        buf=(root/name).read_bytes() if upgraded else archive.read(name)
    except (FileNotFoundError,KeyError):
        r.fulfill(status=404,body='missing')
        return
    r.fulfill(status=200,body=buf,content_type=mimetypes.guess_type(name)[0] or 'application/octet-stream')

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    try:
        ctx=b.new_context(viewport={'width':840,'height':520},service_workers='block')
        ctx.route('**/*',route)
        p=ctx.new_page()
        p.on('pageerror',lambda e:errors.append(str(e)))
        def click(action):
            p.locator('[data-do="'+action+'"]').first.click(timeout=30000)
        def gameplay():
            p.wait_for_function("()=>!document.querySelector('#hud').hidden||!!document.querySelector('#startupError')",timeout=270000)
            assert not p.locator('#startupError').count(),p.locator('#startupError').inner_text()
        p.add_init_script("""if(!localStorage.getItem('aysu2:settings'))
            localStorage.setItem('aysu2:settings',JSON.stringify({muted:true,trees:1,res:60,shadows:0,water:0,effects:0,aa:false,traffic:1,crowd:1,rain:0}))""")
        p.goto(site,timeout=120000)
        assert not p.evaluate('window.__aysuRevision')
        click('new')
        gameplay()
        p.keyboard.down('w')
        p.wait_for_timeout(2300)
        p.keyboard.up('w')
        p.keyboard.press('Escape')
        click('menu')
        raw=p.evaluate("localStorage.getItem('aysu2:save')")
        legacy=json.loads(raw)
        print('Legacy game saved',flush=True)
        upgraded=True
        p.goto(site,timeout=120000)
        revision=(root/'build-revision.txt').read_text().strip()
        assert p.evaluate('window.__aysuRevision')==revision
        click('continue')
        gameplay()
        now=p.evaluate('JSON.parse(localStorage.getItem("aysu2:save"))')
        for field in ['day','money','quest','bag','x','z']:
            assert now[field]==legacy[field],field
        assert p.evaluate("localStorage.getItem('aysu2:save:before61')")==raw
        assert not p.evaluate("localStorage.getItem('aysu61-test:save')")
        p.keyboard.press('Escape')
        click('menu')
        click('new')
        click('reset')
        gameplay()
        fresh=p.evaluate('JSON.parse(localStorage.getItem("aysu2:save"))')
        assert fresh['x']==2 and fresh['z']==9 and fresh['day']==1 and fresh['money']==920
        assert p.evaluate("localStorage.getItem('aysu2:save:before61')")==raw
        assert not errors,errors
        result=dict(revision=revision,continued=True,legacyBackup=True,reset=True,isolated=True,errors=errors)
        (out/'legacy.json').write_text(json.dumps(result,indent=2))
        print(result)
    finally:
        b.close()
